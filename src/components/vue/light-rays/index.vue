<script lang="ts">
/* eslint-disable max-lines -- WebGL shader and lifecycle stay together so the hero background is self-contained. */
import { defineComponent, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { Mesh as OglMesh, Program as OglProgram, Renderer as OglRenderer } from 'ogl';

type RayOrigin =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'right'
  | 'bottom-right'
  | 'bottom-center'
  | 'bottom-left'
  | 'left';

interface RayPreset {
  direction: [number, number];
  anchor: [number, number];
}

const MAX_DPR = 1.75;
const RAY_SOURCE_OFFSET = 0.2;

const vertexShader = `
  attribute vec2 position;

  void main() {
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const fragmentShader = `
  precision highp float;

  uniform float iTime;
  uniform vec2 iResolution;
  uniform vec2 rayPos;
  uniform vec2 rayDir;
  uniform vec3 raysColor;
  uniform float raysSpeed;
  uniform float lightSpread;
  uniform float rayLength;
  uniform float pulsating;
  uniform float fadeDistance;
  uniform float saturation;
  uniform vec2 mousePos;
  uniform float mouseInfluence;
  uniform float noiseAmount;
  uniform float distortion;

  float noise(vec2 point) {
    return fract(sin(dot(point, vec2(12.9898, 78.233))) * 43758.5453123);
  }

  float rayStrength(vec2 raySource, vec2 rayReferenceDirection, vec2 coord,
                    float seedA, float seedB, float speed) {
    vec2 sourceToCoord = coord - raySource;
    vec2 directionToCoord = normalize(sourceToCoord);
    float cosAngle = dot(directionToCoord, rayReferenceDirection);

    float waveOffset = distortion * sin(iTime * 1.5 + length(sourceToCoord) * 0.005);
    float distortedAngle = cosAngle + waveOffset;
    float spreadFactor = pow(max(distortedAngle, 0.0), 1.0 / max(lightSpread, 0.001));
    float distance = length(sourceToCoord);
    float maxDistance = max(iResolution.x, iResolution.y) * rayLength;
    float lengthFalloff = clamp((maxDistance - distance) / maxDistance, 0.0, 1.0);
    float fadeFactor = fadeDistance * max(iResolution.x, iResolution.y);
    float fadeFalloff = clamp((fadeFactor - distance) / fadeFactor, 0.0, 1.0);
    float pulse = pulsating > 0.5 ? (0.85 + 0.15 * sin(iTime * speed * 4.0)) : 1.0;

    float baseStrength = clamp(
      (0.5 + 0.2 * sin(distortedAngle * seedA + iTime * speed)) +
      (0.3 + 0.2 * cos(-distortedAngle * seedB + iTime * speed * 0.8)),
      0.0, 1.0
    );

    return baseStrength * lengthFalloff * fadeFalloff * spreadFactor * pulse;
  }

  void main() {
    vec2 coord = gl_FragCoord.xy;
    vec2 finalRayDirection = normalize(rayDir);

    if (mouseInfluence > 0.0) {
      vec2 mouseScreenPosition = mousePos * iResolution.xy;
      vec2 mouseDirection = normalize(mouseScreenPosition - rayPos);
      finalRayDirection = normalize(mix(finalRayDirection, mouseDirection, mouseInfluence));
    }

    float rayOne = rayStrength(rayPos, finalRayDirection, coord, 45.2, 31.4, 0.8 * raysSpeed);
    float rayTwo = rayStrength(rayPos, finalRayDirection, coord, 28.5, 19.8, 1.2 * raysSpeed);
    float rayThree = rayStrength(rayPos, finalRayDirection, coord, 12.1, 56.2, 0.5 * raysSpeed);
    float combined = rayOne * 0.4 + rayTwo * 0.4 + rayThree * 0.2;
    combined = pow(combined, 0.7) * 1.5;

    vec3 finalColor = raysColor * combined;
    if (noiseAmount > 0.0) {
      float grain = noise(coord * 0.01 + iTime * 0.05);
      finalColor *= 1.0 - noiseAmount + noiseAmount * grain;
    }

    if (saturation != 1.0) {
      float gray = dot(finalColor, vec3(0.299, 0.587, 0.114));
      finalColor = mix(vec3(gray), finalColor, saturation);
    }

    gl_FragColor = vec4(finalColor, combined);
  }
`;

const rayPresets: Record<RayOrigin, RayPreset> = {
  'bottom-center': { direction: [0, 1], anchor: [0.5, -RAY_SOURCE_OFFSET] },
  'bottom-left': { direction: [0.7, 0.7], anchor: [0, -RAY_SOURCE_OFFSET] },
  'bottom-right': { direction: [-0.7, 0.7], anchor: [1, -RAY_SOURCE_OFFSET] },
  left: { direction: [1, 0], anchor: [-RAY_SOURCE_OFFSET, 0.5] },
  right: { direction: [-1, 0], anchor: [1 + RAY_SOURCE_OFFSET, 0.5] },
  'top-center': { direction: [0, -1], anchor: [0.5, 1 + RAY_SOURCE_OFFSET] },
  'top-left': { direction: [0.7, -0.7], anchor: [0, 1 + RAY_SOURCE_OFFSET] },
  'top-right': { direction: [-0.7, -0.7], anchor: [1, 1 + RAY_SOURCE_OFFSET] },
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const hexToRgb = (value: string): [number, number, number] => {
  const normalized = value.replace('#', '').trim();
  const hex =
    normalized.length === 3
      ? normalized
          .split('')
          .map((character) => `${character}${character}`)
          .join('')
      : normalized.padEnd(6, 'f').slice(0, 6);
  const numericValue = Number.parseInt(hex, 16);

  if (Number.isNaN(numericValue)) {
    return [1, 1, 1];
  }

  return [((numericValue >> 16) & 255) / 255, ((numericValue >> 8) & 255) / 255, (numericValue & 255) / 255];
};

export default defineComponent({
  name: 'LightRays',
  props: {
    distortion: {
      default: 0,
      type: Number,
    },
    fadeDistance: {
      default: 1.4,
      type: Number,
    },
    lightSpread: {
      default: 1.3,
      type: Number,
    },
    mouseInfluence: {
      default: 0.1,
      type: Number,
    },
    noiseAmount: {
      default: 0,
      type: Number,
    },
    pulsating: {
      default: false,
      type: Boolean,
    },
    rayLength: {
      default: 3,
      type: Number,
    },
    raysColor: {
      default: '#ffffff',
      type: String,
    },
    raysOrigin: {
      default: 'top-right',
      type: String,
      validator: (value: string) => Object.hasOwn(rayPresets, value),
    },
    raysSpeed: {
      default: 1.3,
      type: Number,
    },
    saturation: {
      default: 1.7,
      type: Number,
    },
  },
  setup(props) {
    const containerRef = ref<HTMLElement | null>(null);
    const isReady = ref(false);
    let animationFrame = 0;
    let isRendering = false;
    let isInViewport = true;
    let pendingCreate = false;
    let renderer: OglRenderer | null = null;
    let program: OglProgram | null = null;
    let mesh: OglMesh | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let visibilityObserver: IntersectionObserver | null = null;
    let desktopViewport: MediaQueryList | null = null;
    let reducedMotion: MediaQueryList | null = null;
    let pointerRoot: HTMLElement | null = null;
    let lastFrameTime = 0;
    const mouse = {
      currentX: 0.5,
      currentY: 0.5,
      targetX: 0.5,
      targetY: 0.5,
    };

    const shouldRenderCanvas = () => (desktopViewport?.matches ?? false) && !(reducedMotion?.matches ?? true);

    const syncPlacement = () => {
      if (!containerRef.value || !renderer || !program) {
        return;
      }

      const width = Math.max(containerRef.value.clientWidth, 1);
      const height = Math.max(containerRef.value.clientHeight, 1);
      const pixelWidth = width * renderer.dpr;
      const pixelHeight = height * renderer.dpr;
      const preset = rayPresets[props.raysOrigin as RayOrigin] ?? rayPresets['top-right'];

      renderer.setSize(width, height);
      program.uniforms.iResolution.value = [pixelWidth, pixelHeight];
      program.uniforms.rayPos.value = [preset.anchor[0] * pixelWidth, preset.anchor[1] * pixelHeight];
      program.uniforms.rayDir.value = preset.direction;
    };

    const syncUniforms = () => {
      if (!program) {
        return;
      }

      const [red, green, blue] = hexToRgb(props.raysColor);

      program.uniforms.raysColor.value = [red, green, blue];
      program.uniforms.raysSpeed.value = clamp(props.raysSpeed, 0, 4);
      program.uniforms.lightSpread.value = clamp(props.lightSpread, 0.1, 4);
      program.uniforms.rayLength.value = clamp(props.rayLength, 0.4, 5);
      program.uniforms.fadeDistance.value = clamp(props.fadeDistance, 0.4, 4);
      program.uniforms.saturation.value = clamp(props.saturation, 0, 3);
      program.uniforms.mouseInfluence.value = clamp(props.mouseInfluence, 0, 1);
      program.uniforms.noiseAmount.value = clamp(props.noiseAmount, 0, 1);
      program.uniforms.distortion.value = clamp(props.distortion, 0, 1);
      program.uniforms.pulsating.value = props.pulsating ? 1 : 0;
      syncPlacement();
    };

    const resize = () => {
      syncPlacement();
    };

    const render = (time: number) => {
      if (!renderer || !mesh || !program || !isRendering) {
        return;
      }

      lastFrameTime = time;
      mouse.currentX += (mouse.targetX - mouse.currentX) * 0.08;
      mouse.currentY += (mouse.targetY - mouse.currentY) * 0.08;
      program.uniforms.iTime.value = time * 0.001;
      program.uniforms.mousePos.value = [mouse.currentX, mouse.currentY];
      renderer.render({ scene: mesh });
      animationFrame = globalThis.requestAnimationFrame(render);
    };

    const setRendering = (active: boolean) => {
      const shouldRender = active && isInViewport && !globalThis.document.hidden && shouldRenderCanvas();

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

    const handlePointerMove = (event: PointerEvent) => {
      if (!pointerRoot) {
        return;
      }

      const bounds = pointerRoot.getBoundingClientRect();
      const width = Math.max(bounds.width, 1);
      const height = Math.max(bounds.height, 1);
      mouse.targetX = clamp((event.clientX - bounds.left) / width, 0, 1);
      mouse.targetY = 1 - clamp((event.clientY - bounds.top) / height, 0, 1);
    };

    const handlePointerLeave = () => {
      mouse.targetX = 0.5;
      mouse.targetY = 0.5;
    };

    const destroyRenderer = () => {
      setRendering(false);
      resizeObserver?.disconnect();
      resizeObserver = null;
      visibilityObserver?.disconnect();
      visibilityObserver = null;
      pointerRoot?.removeEventListener('pointermove', handlePointerMove);
      pointerRoot?.removeEventListener('pointerleave', handlePointerLeave);
      pointerRoot = null;
      containerRef.value?.replaceChildren();
      renderer = null;
      program = null;
      mesh = null;
      isReady.value = false;
    };

    const createRenderer = async () => {
      if (!containerRef.value || renderer || pendingCreate || !shouldRenderCanvas()) {
        return;
      }

      pendingCreate = true;

      try {
        const { Mesh, Program, Renderer, Triangle } = await import('ogl');

        if (!containerRef.value || renderer || !shouldRenderCanvas()) {
          return;
        }

        renderer = new Renderer({
          alpha: true,
          antialias: false,
          dpr: Math.min(globalThis.devicePixelRatio || 1, MAX_DPR),
          premultipliedAlpha: false,
        });

        const { gl } = renderer;
        gl.clearColor(0, 0, 0, 0);
        gl.canvas.setAttribute('aria-hidden', 'true');
        program = new Program(gl, {
          cullFace: false,
          depthTest: false,
          depthWrite: false,
          fragment: fragmentShader,
          transparent: true,
          uniforms: {
            distortion: { value: 0 },
            fadeDistance: { value: 1 },
            iResolution: { value: [1, 1] },
            iTime: { value: 0 },
            lightSpread: { value: 1 },
            mouseInfluence: { value: 0 },
            mousePos: { value: [0.5, 0.5] },
            noiseAmount: { value: 0 },
            pulsating: { value: 0 },
            rayDir: { value: [-0.7, 0.7] },
            rayLength: { value: 3 },
            rayPos: { value: [1, -0.2] },
            raysColor: { value: [1, 1, 1] },
            raysSpeed: { value: 1 },
            saturation: { value: 1 },
          },
          vertex: vertexShader,
        });
        mesh = new Mesh(gl, { geometry: new Triangle(gl), program });
        containerRef.value.append(gl.canvas);
        resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(containerRef.value);
        visibilityObserver = new IntersectionObserver(
          ([entry]) => {
            isInViewport = entry.isIntersecting;
            setRendering(true);
          },
          { threshold: 0.01 },
        );
        visibilityObserver.observe(containerRef.value);
        pointerRoot = containerRef.value.closest('.hero') as HTMLElement | null;

        const canFollowPointer = globalThis.matchMedia('(hover: hover) and (pointer: fine)');
        if (pointerRoot && canFollowPointer.matches) {
          pointerRoot.addEventListener('pointermove', handlePointerMove, { passive: true });
          pointerRoot.addEventListener('pointerleave', handlePointerLeave);
        }

        syncUniforms();
        resize();
        renderer.render({ scene: mesh });
        isReady.value = true;
        setRendering(true);
      } catch {
        destroyRenderer();
      } finally {
        pendingCreate = false;
      }
    };

    const syncRenderer = () => {
      if (shouldRenderCanvas()) {
        void createRenderer();
        return;
      }

      destroyRenderer();
    };

    const handleVisibilityChange = () => setRendering(!globalThis.document.hidden);

    onMounted(() => {
      desktopViewport = globalThis.matchMedia('(min-width: 821px)');
      reducedMotion = globalThis.matchMedia('(prefers-reduced-motion: reduce)');
      desktopViewport.addEventListener('change', syncRenderer);
      reducedMotion.addEventListener('change', syncRenderer);
      globalThis.document.addEventListener('visibilitychange', handleVisibilityChange);
      syncRenderer();
    });

    onBeforeUnmount(() => {
      desktopViewport?.removeEventListener('change', syncRenderer);
      reducedMotion?.removeEventListener('change', syncRenderer);
      globalThis.document.removeEventListener('visibilitychange', handleVisibilityChange);
      destroyRenderer();
    });

    watch(
      () => [
        props.distortion,
        props.fadeDistance,
        props.lightSpread,
        props.mouseInfluence,
        props.noiseAmount,
        props.pulsating,
        props.rayLength,
        props.raysColor,
        props.raysOrigin,
        props.raysSpeed,
        props.saturation,
      ],
      syncUniforms,
    );

    return {
      containerRef,
      isReady,
    };
  },
});
</script>

<template>
  <div ref="containerRef" class="light-rays" :class="{ 'is-ready': isReady }"></div>
</template>
