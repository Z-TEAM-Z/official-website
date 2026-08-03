<script lang="ts">
import { defineComponent, onBeforeUnmount, onMounted, ref } from 'vue';
import { GalleryApp } from '@/libs/team-circular-gallery/gallery-app';
import type { GalleryItem } from '@/libs/team-circular-gallery/types';
import type { PropType } from 'vue';

export default defineComponent({
  name: 'TeamCircularGallery',
  props: {
    bend: {
      default: 1.65,
      type: Number,
    },
    items: {
      default: () => [],
      type: Array as PropType<GalleryItem[]>,
    },
    scrollEase: {
      default: 0.075,
      type: Number,
    },
    scrollSpeed: {
      default: 2.2,
      type: Number,
    },
  },
  setup(props) {
    const containerRef = ref<HTMLElement | null>(null);
    let app: GalleryApp | null = null;
    let isInViewport = true;
    let visibilityObserver: IntersectionObserver | null = null;

    const destroyApp = () => {
      app?.destroy();
      app = null;
    };

    const createApp = () => {
      destroyApp();

      if (!containerRef.value) {
        return;
      }

      containerRef.value.replaceChildren();
      app = new GalleryApp(containerRef.value, {
        bend: props.bend,
        items: props.items,
        scrollEase: props.scrollEase,
        scrollSpeed: props.scrollSpeed,
      });
    };

    const syncRendering = () => {
      app?.setRenderingActive(isInViewport && !document.hidden);
    };

    const observeVisibility = () => {
      if (!containerRef.value) {
        return;
      }

      visibilityObserver = new IntersectionObserver(
        ([entry]) => {
          isInViewport = entry.isIntersecting;
          syncRendering();
        },
        { threshold: 0.01 },
      );
      visibilityObserver.observe(containerRef.value);
    };

    onMounted(() => {
      createApp();
      observeVisibility();
      document.addEventListener('visibilitychange', syncRendering);
    });
    onBeforeUnmount(() => {
      visibilityObserver?.disconnect();
      document.removeEventListener('visibilitychange', syncRendering);
      destroyApp();
    });

    return {
      containerRef,
    };
  },
});
</script>

<template>
  <section
    ref="containerRef"
    class="circular-gallery-shell"
    data-circular-gallery
    aria-label="无限循环团队画廊"
  ></section>
</template>
