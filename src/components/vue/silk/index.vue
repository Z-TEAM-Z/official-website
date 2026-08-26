<template>
  <div ref="containerRef" :class="className" :style="style"></div>
</template>

<script setup lang="ts">
import { Camera, Mesh, Plane, Program, Renderer } from 'ogl';
import {
  onMounted,
  onUnmounted,
  useTemplateRef,
  watch,
  type CSSProperties,
} from 'vue';

interface SilkProps {
  speed?: number;
  scale?: number;
  color?: string;
  noiseIntensity?: number;
  rotation?: number;
  className?: string;
  style?: CSSProperties;
}

// oxlint-disable-next-line no-undef
const props = withDefaults(defineProps<SilkProps>(), {
  speed: 5,
  scale: 1,
  color: '#7b7481',
  noiseIntensity: 1.5,
  rotation: 0,
  className: '',
  style: () => ({}),
});

const containerRef = useTemplateRef<HTMLDivElement>('containerRef');

const vertexShader = `
attribute vec2 uv;
attribute vec3 position;

uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;

varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const fragmentShader = `
precision highp float;

varying vec2 vUv;

uniform float uTime;
uniform vec3 uColor;
uniform float uSpeed;
uniform float uScale;
uniform float uRotation;
uniform float uNoiseIntensity;

const float e = 2.71828182845904523536;

float noise(vec2 texCoord) {
  float G = e;
  vec2 r = G * sin(G * texCoord);
  return fract(r.x * r.y * (1.0 + texCoord.x));
}

vec2 rotateUvs(vec2 uv, float angle) {
  float c = cos(angle);
  float s = sin(angle);
  mat2 rotation = mat2(c, -s, s, c);
  return rotation * uv;
}

void main() {
  float randomValue = noise(gl_FragCoord.xy);
  vec2 uv = rotateUvs(vUv * uScale, uRotation);
  vec2 texturePosition = uv * uScale;
  float timeOffset = uSpeed * uTime;

  texturePosition.y += 0.03 * sin(8.0 * texturePosition.x - timeOffset);

  float pattern = 0.6 +
                  0.4 * sin(5.0 * (texturePosition.x + texturePosition.y +
                                   cos(3.0 * texturePosition.x + 5.0 * texturePosition.y) +
                                   0.02 * timeOffset) +
                           sin(20.0 * (texturePosition.x + texturePosition.y - 0.1 * timeOffset)));

  vec4 color = vec4(uColor, 1.0) * vec4(pattern) - randomValue / 15.0 * uNoiseIntensity;
  color.a = 1.0;
  gl_FragColor = color;
}
`;

const hexToNormalizedRgb = (hex: string): [number, number, number] => {
  const clean = hex.replace('#', '');
  return [
    Number.parseInt(clean.slice(0, 2), 16) / 255,
    Number.parseInt(clean.slice(2, 4), 16) / 255,
    Number.parseInt(clean.slice(4, 6), 16) / 255,
  ];
};

let renderer: Renderer | null = null;
let program: Program | null = null;
let mesh: Mesh | null = null;
let camera: Camera | null = null;
let animationFrame = 0;
let resizeObserver: ResizeObserver | null = null;
let intersectionObserver: IntersectionObserver | null = null;
let isVisible = true;
let reduceMotion = false;
let lastTime = 0;
let hasRendered = false;
let silkHost: HTMLElement | null = null;

const markReady = () => {
  if (hasRendered) {
    return;
  }

  hasRendered = true;
  containerRef.value?.setAttribute('data-silk-ready', 'true');
  silkHost?.setAttribute('data-silk-ready', 'true');
};

const renderFrame = (time: number) => {
  if (!renderer || !program || !mesh || !camera) {
    return;
  }

  const deltaTime = lastTime === 0 ? 0 : (time - lastTime) / 1000;
  lastTime = time;
  program.uniforms.uTime.value += 0.1 * deltaTime;
  program.uniforms.uSpeed.value = props.speed;
  program.uniforms.uScale.value = props.scale;
  program.uniforms.uNoiseIntensity.value = props.noiseIntensity;
  program.uniforms.uColor.value = hexToNormalizedRgb(props.color);
  program.uniforms.uRotation.value = props.rotation;
  renderer.render({ scene: mesh, camera });
  markReady();
};

const stopAnimation = () => {
  if (animationFrame) {
    cancelAnimationFrame(animationFrame);
    animationFrame = 0;
  }
};

const animate = (time: number) => {
  renderFrame(time);
  animationFrame = requestAnimationFrame(animate);
};

const syncAnimation = () => {
  const shouldAnimate = isVisible && !document.hidden && !reduceMotion;

  if (shouldAnimate && !animationFrame) {
    lastTime = performance.now();
    animationFrame = requestAnimationFrame(animate);
    return;
  }

  if (!shouldAnimate) {
    stopAnimation();
    renderFrame(performance.now());
  }
};

const resize = () => {
  const container = containerRef.value;
  if (!container || !renderer || !camera) {
    return;
  }

  const width = Math.max(container.clientWidth, 1);
  const height = Math.max(container.clientHeight, 1);
  renderer.setSize(width, height);
  camera.perspective({ aspect: width / height });

  if (mesh) {
    const fieldOfView = camera.fov * (Math.PI / 180);
    const visibleHeight = 2 * Math.tan(fieldOfView / 2) * camera.position.z;
    const visibleWidth = visibleHeight * (width / height);
    mesh.scale.set(visibleWidth, visibleHeight, 1);
  }

  renderFrame(performance.now());
};

const handleVisibilityChange = () => {
  syncAnimation();
};

const cleanup = () => {
  stopAnimation();
  document.removeEventListener('visibilitychange', handleVisibilityChange);
  resizeObserver?.disconnect();
  intersectionObserver?.disconnect();

  if (renderer) {
    const { canvas } = renderer.gl;
    canvas.parentNode?.removeChild(canvas);
    renderer.gl.getExtension('WEBGL_lose_context')?.loseContext();
  }

  renderer = null;
  program = null;
  mesh = null;
  camera = null;
  resizeObserver = null;
  intersectionObserver = null;
  silkHost = null;
};

onMounted(() => {
  const container = containerRef.value;
  if (!container) {
    return;
  }

  silkHost = container.closest<HTMLElement>('[data-silk-host]');
  reduceMotion = globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer = new Renderer({
    alpha: true,
    antialias: true,
    dpr: Math.min(globalThis.devicePixelRatio || 1, 1.5),
  });

  const { gl } = renderer;
  gl.clearColor(0, 0, 0, 0);
  camera = new Camera(gl, { fov: 75 });
  camera.position.z = 1;

  program = new Program(gl, {
    vertex: vertexShader,
    fragment: fragmentShader,
    uniforms: {
      uSpeed: { value: props.speed },
      uScale: { value: props.scale },
      uNoiseIntensity: { value: props.noiseIntensity },
      uColor: { value: hexToNormalizedRgb(props.color) },
      uRotation: { value: props.rotation },
      uTime: { value: 0 },
    },
  });

  mesh = new Mesh(gl, { geometry: new Plane(gl), program });
  gl.canvas.setAttribute('aria-hidden', 'true');
  container.appendChild(gl.canvas);

  resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  intersectionObserver = new IntersectionObserver(([entry]) => {
    isVisible = entry?.isIntersecting ?? false;
    syncAnimation();
  });
  intersectionObserver.observe(container);
  document.addEventListener('visibilitychange', handleVisibilityChange);

  resize();
  syncAnimation();
});

onUnmounted(cleanup);

watch(
  () => [props.speed, props.scale, props.color, props.noiseIntensity, props.rotation],
  () => renderFrame(performance.now()),
);
</script>

<style scoped>
div,
:deep(canvas) {
  display: block;
  width: 100%;
  height: 100%;
}

div {
  position: relative;
  overflow: hidden;
}

:deep(canvas) {
  position: absolute;
  inset: 0;
  object-fit: cover;
}
</style>
