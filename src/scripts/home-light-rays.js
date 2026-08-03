import { Mesh, Program, Renderer, Triangle } from 'ogl';

const MAX_DPR = 1.35;
const desktopViewport = globalThis.matchMedia('(min-width: 821px)');
const reducedMotion = globalThis.matchMedia('(prefers-reduced-motion: reduce)');

const vertexShader = `
  attribute vec2 uv;
  attribute vec2 position;

  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const fragmentShader = `
  precision highp float;

  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec2 uResolution;

  varying vec2 vUv;

  float ray(vec2 uv, vec2 source, float angle, float spread, float reach) {
    vec2 direction = vec2(cos(angle), sin(angle));
    vec2 normal = vec2(-direction.y, direction.x);
    vec2 offset = uv - source;
    float forward = dot(offset, direction);
    float lateral = abs(dot(offset, normal));
    float opening = spread * mix(0.34, 1.0, smoothstep(0.0, reach * 0.72, forward));
    float band = 1.0 - smoothstep(opening * 0.38, opening, lateral);
    float sourceFade = smoothstep(-0.05, 0.12, forward);
    float distanceFade = 1.0 - smoothstep(reach * 0.5, reach, forward);

    return band * sourceFade * distanceFade;
  }

  void main() {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 uv = vec2(vUv.x * aspect, vUv.y);
    vec2 origin = vec2(
      (1.0 + (uMouse.x - 0.5) * 0.48) * aspect,
      1.03 + (uMouse.y - 0.5) * 0.22
    );
    float drift = sin(uTime * 0.12) * 0.018;
    float steering = (uMouse.x - 0.5) * 0.46 + (uMouse.y - 0.5) * 0.16;
    float broad = ray(uv, origin, 3.72 + steering + drift, 0.52, 2.42);
    float primary = ray(uv, origin, 3.86 + steering - drift * 0.5, 0.27, 2.24);
    float secondary = ray(uv, origin, 3.54 + steering + drift * 0.35, 0.2, 2.04);
    float filament = ray(uv, origin, 4.02 + steering - drift, 0.115, 1.78);
    float ambient = ray(uv, origin, 3.7 + steering, 0.88, 2.58);
    float glow = broad * 0.54 + primary * 1.08 + secondary * 0.72 + filament * 0.7;
    float shimmer = 0.93 + 0.07 * sin(uv.x * 15.0 + uv.y * 9.0 - uTime * 0.32);
    vec3 paperBase = mix(vec3(0.965, 0.93, 0.875), vec3(0.984, 0.965, 0.93), smoothstep(0.0, 1.0, vUv.y));
    vec3 sectionStart = vec3(0.984, 0.961, 0.918);
    paperBase = mix(sectionStart, paperBase, smoothstep(0.0, 0.22, vUv.y));
    vec3 warmWhite = vec3(1.0, 0.987, 0.94);
    vec3 sunlitIvory = vec3(1.0, 0.89, 0.7);
    float illumination = clamp((ambient * 0.18 + glow * 0.58) * shimmer, 0.0, 0.72);
    vec3 litPaper = mix(paperBase, warmWhite, illumination);
    vec3 color = mix(litPaper, sunlitIvory, clamp(primary * 0.17 + secondary * 0.1, 0.0, 0.22));

    gl_FragColor = vec4(color, 1.0);
  }
`;

const createLightRays = (host) => {
  let renderer;

  try {
    renderer = new Renderer({
      alpha: false,
      antialias: false,
      dpr: Math.min(globalThis.devicePixelRatio || 1, MAX_DPR),
      premultipliedAlpha: false,
    });
  } catch {
    return null;
  }

  const { gl } = renderer;
  const { canvas } = gl;
  const program = new Program(gl, {
    vertex: vertexShader,
    fragment: fragmentShader,
    transparent: false,
    depthTest: false,
    depthWrite: false,
    cullFace: false,
    uniforms: {
      uTime: { value: 0 },
      uMouse: { value: [0.5, 0.5] },
      uResolution: { value: [1, 1] },
    },
  });
  const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });
  let animationFrame = 0;
  let lastFrameTime = globalThis.performance.now();
  let isRendering = false;
  let isInView = true;
  const pointerRoot = host.closest('.hero') || host;
  const canFollowPointer = globalThis.matchMedia('(hover: hover) and (pointer: fine)');
  const mouse = {
    currentX: 0.5,
    currentY: 0.5,
    targetX: 0.5,
    targetY: 0.5,
  };

  gl.clearColor(0.984, 0.965, 0.93, 1);
  canvas.setAttribute('aria-hidden', 'true');
  host.append(canvas);

  const resize = () => {
    const width = Math.max(host.clientWidth, 1);
    const height = Math.max(host.clientHeight, 1);

    renderer.setSize(width, height);
    program.uniforms.uResolution.value[0] = width;
    program.uniforms.uResolution.value[1] = height;
  };

  const render = (time) => {
    if (!isRendering) {
      return;
    }

    const elapsed = Math.min((time - lastFrameTime) / 1000, 0.05);
    lastFrameTime = time;
    program.uniforms.uTime.value += elapsed;
    mouse.currentX += (mouse.targetX - mouse.currentX) * 0.08;
    mouse.currentY += (mouse.targetY - mouse.currentY) * 0.08;
    program.uniforms.uMouse.value[0] = mouse.currentX;
    program.uniforms.uMouse.value[1] = mouse.currentY;
    renderer.render({ scene: mesh });
    animationFrame = globalThis.requestAnimationFrame(render);
  };

  const setRendering = (active) => {
    const shouldRender = active && !document.hidden;

    if (shouldRender === isRendering) {
      return;
    }

    isRendering = shouldRender;

    if (isRendering) {
      lastFrameTime = globalThis.performance.now();
      animationFrame = globalThis.requestAnimationFrame(render);
      return;
    }

    globalThis.cancelAnimationFrame(animationFrame);
  };

  const visibilityObserver = new IntersectionObserver(
    ([entry]) => {
      isInView = entry.isIntersecting;
      setRendering(isInView);
    },
    { threshold: 0.01 },
  );
  const resizeObserver = new ResizeObserver(resize);
  const handleVisibilityChange = () => setRendering(isInView);
  const handlePointerMove = (event) => {
    const bounds = pointerRoot.getBoundingClientRect();
    mouse.targetX = Math.min(Math.max((event.clientX - bounds.left) / bounds.width, 0), 1);
    mouse.targetY = 1 - Math.min(Math.max((event.clientY - bounds.top) / bounds.height, 0), 1);
  };
  const handlePointerLeave = () => {
    mouse.targetX = 0.5;
    mouse.targetY = 0.5;
  };

  resize();
  renderer.render({ scene: mesh });
  host.classList.add('is-ready');
  visibilityObserver.observe(host);
  resizeObserver.observe(host);
  document.addEventListener('visibilitychange', handleVisibilityChange);
  if (canFollowPointer.matches) {
    pointerRoot.addEventListener('pointermove', handlePointerMove, { passive: true });
    pointerRoot.addEventListener('pointerleave', handlePointerLeave);
  }
  setRendering(true);

  return () => {
    setRendering(false);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    pointerRoot.removeEventListener('pointermove', handlePointerMove);
    pointerRoot.removeEventListener('pointerleave', handlePointerLeave);
    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    canvas.remove();
    host.classList.remove('is-ready');
  };
};

export const initHeroLightRays = () => {
  const host = document.querySelector('[data-hero-light-rays]');

  if (!(host instanceof HTMLElement)) {
    return;
  }

  let destroyLightRays;

  const syncLightRays = () => {
    const shouldUseCanvas = desktopViewport.matches && !reducedMotion.matches;

    if (shouldUseCanvas && !destroyLightRays) {
      destroyLightRays = createLightRays(host) || undefined;
      return;
    }

    if (!shouldUseCanvas && destroyLightRays) {
      destroyLightRays();
      destroyLightRays = undefined;
    }
  };

  desktopViewport.addEventListener('change', syncLightRays);
  reducedMotion.addEventListener('change', syncLightRays);
  syncLightRays();
};
