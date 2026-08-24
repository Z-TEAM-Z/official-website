<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';

const props = withDefaults(
  defineProps<{
    COLOR?: string;
    RAINBOW_MODE?: boolean;
  }>(),
  {
    COLOR: '#35799e',
    RAINBOW_MODE: false,
  },
);

const canvas = ref<HTMLCanvasElement>();
let animationFrame = 0;
let context: CanvasRenderingContext2D | null = null;
let width = 1;
let height = 1;
let pixelRatio = 1;
let pointerX = 0;
let pointerY = 0;
let renderedX = 0;
let renderedY = 0;
let visible = false;
let hue = 202;

const resize = () => {
  if (!canvas.value || !context) {
    return;
  }

  width = Math.max(globalThis.innerWidth, 1);
  height = Math.max(globalThis.innerHeight, 1);
  pixelRatio = Math.min(globalThis.devicePixelRatio || 1, 1.5);
  canvas.value.width = Math.floor(width * pixelRatio);
  canvas.value.height = Math.floor(height * pixelRatio);
  canvas.value.style.width = `${width}px`;
  canvas.value.style.height = `${height}px`;
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
};

const paint = () => {
  if (!context) {
    return;
  }

  renderedX += (pointerX - renderedX) * 0.16;
  renderedY += (pointerY - renderedY) * 0.16;
  context.clearRect(0, 0, width, height);

  if (visible) {
    hue = props.RAINBOW_MODE ? (hue + 0.45) % 360 : hue;
    const color = props.RAINBOW_MODE ? `hsl(${hue} 70% 58%)` : props.COLOR;
    const glow = context.createRadialGradient(renderedX, renderedY, 0, renderedX, renderedY, 150);
    glow.addColorStop(0, color);
    glow.addColorStop(0.16, `${color}88`);
    glow.addColorStop(0.48, `${color}22`);
    glow.addColorStop(1, `${color}00`);
    context.globalCompositeOperation = 'screen';
    context.fillStyle = glow;
    context.fillRect(renderedX - 150, renderedY - 150, 300, 300);
    context.globalCompositeOperation = 'source-over';
  }

  animationFrame = globalThis.requestAnimationFrame(paint);
};

const handlePointerMove = (event: PointerEvent) => {
  pointerX = event.clientX;
  pointerY = event.clientY;
  visible = true;
};

const handlePointerLeave = () => {
  visible = false;
};

onMounted(() => {
  if (!canvas.value) {
    return;
  }

  context = canvas.value.getContext('2d');
  if (!context) {
    return;
  }

  resize();
  globalThis.addEventListener('resize', resize, { passive: true });
  globalThis.addEventListener('pointermove', handlePointerMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', handlePointerLeave, { passive: true });
  animationFrame = globalThis.requestAnimationFrame(paint);
});

onBeforeUnmount(() => {
  globalThis.cancelAnimationFrame(animationFrame);
  globalThis.removeEventListener('resize', resize);
  globalThis.removeEventListener('pointermove', handlePointerMove);
  document.documentElement.removeEventListener('pointerleave', handlePointerLeave);
});
</script>

<template>
  <canvas ref="canvas" class="splash-cursor" aria-hidden="true"></canvas>
</template>

<style scoped>
.splash-cursor {
  position: fixed;
  z-index: 0;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
</style>
