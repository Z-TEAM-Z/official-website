<script lang="ts">
import { computed, defineComponent, onBeforeUnmount, onMounted, ref } from 'vue';
import type { CSSProperties, PropType } from 'vue';

interface TeamMember {
  id: string;
  name: string;
  role: string;
  focus: string;
  note: string;
  initials: string;
  tone: string;
  capability: string;
  lane: string;
  metrics: string[];
  left: number;
  top: number;
  depth: number;
  rotateY: number;
  rotateZ: number;
}

interface ShapePoint {
  x: number;
  y: number;
  phase: number;
  size: number;
}

const fallbackMember: TeamMember = {
  id: '00',
  name: 'Team Member',
  role: 'Team Role',
  focus: 'Capability focus',
  note: 'A focused role in the team system.',
  initials: 'T',
  tone: 'gold',
  capability: 'Team Capability',
  lane: 'A clear working lane',
  metrics: ['Direction', 'Craft', 'Delivery'],
  left: 50,
  top: 50,
  depth: 0,
  rotateY: 0,
  rotateZ: 0,
};

export default defineComponent({
  name: 'TeamDepthStage',
  props: {
    members: {
      type: Array as PropType<TeamMember[]>,
      default: () => [],
    },
  },
  setup(props) {
    const activeIndex = ref(0);
    const stageRef = ref<HTMLElement | null>(null);
    const canvasRef = ref<HTMLCanvasElement | null>(null);
    const pointerX = ref(0);
    const pointerY = ref(0);

    const safeMembers = computed(() => (props.members.length > 0 ? props.members : [fallbackMember]));
    const activeMember = computed(() => safeMembers.value[activeIndex.value] ?? safeMembers.value[0] ?? fallbackMember);

    let animationFrame = 0;
    let resizeObserver: ResizeObserver | undefined;
    let intersectionObserver: IntersectionObserver | undefined;
    let isVisible = true;
    let startedAt = 0;
    let points: ShapePoint[] = [];

    const clampIndex = (index: number) => Math.min(Math.max(index, 0), safeMembers.value.length - 1);

    const setActive = (index: number) => {
      activeIndex.value = clampIndex(index);
    };

    const getCardStyle = (member: TeamMember): CSSProperties =>
      ({
        '--card-left': `${member.left}%`,
        '--card-top': `${member.top}%`,
        '--card-z': `${member.depth}px`,
        '--card-ry': `${member.rotateY}deg`,
        '--card-rz': `${member.rotateZ}deg`,
      }) as CSSProperties;

    const updatePointer = (event: PointerEvent) => {
      if (!stageRef.value) {
        return;
      }

      const rect = stageRef.value.getBoundingClientRect();
      const nextX = (event.clientX - rect.left) / rect.width - 0.5;
      const nextY = (event.clientY - rect.top) / rect.height - 0.5;
      pointerX.value = nextX;
      pointerY.value = nextY;
      stageRef.value.style.setProperty('--pointer-x', `${nextX * 22}px`);
      stageRef.value.style.setProperty('--pointer-y', `${nextY * 18}px`);
    };

    const resetPointer = () => {
      pointerX.value = 0;
      pointerY.value = 0;
      stageRef.value?.style.setProperty('--pointer-x', '0px');
      stageRef.value?.style.setProperty('--pointer-y', '0px');
    };

    const buildPoints = (width: number, height: number) => {
      const spacing = Math.max(54, Math.min(width, height) / 9);
      const columns = Math.ceil(width / spacing) + 2;
      const rows = Math.ceil(height / spacing) + 2;
      const nextPoints: ShapePoint[] = [];

      for (let row = 0; row < rows; row += 1) {
        for (let column = 0; column < columns; column += 1) {
          nextPoints.push({
            x: column * spacing - spacing * 0.5,
            y: row * spacing - spacing * 0.5,
            phase: (row * 0.57 + column * 0.41) % Math.PI,
            size: 1.8 + ((row + column) % 4) * 0.46,
          });
        }
      }

      points = nextPoints;
    };

    const resizeCanvas = () => {
      const canvas = canvasRef.value;
      const stage = stageRef.value;

      if (!canvas || !stage) {
        return;
      }

      const rect = stage.getBoundingClientRect();
      const ratio = Math.min(globalThis.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * ratio));
      canvas.height = Math.max(1, Math.floor(rect.height * ratio));
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      const context = canvas.getContext('2d');
      context?.setTransform(ratio, 0, 0, ratio, 0, 0);
      buildPoints(rect.width, rect.height);
    };

    const drawShapeField = (time: number) => {
      const canvas = canvasRef.value;
      const stage = stageRef.value;

      if (!canvas || !stage) {
        return;
      }

      const context = canvas.getContext('2d');

      if (!context) {
        return;
      }

      const rect = stage.getBoundingClientRect();
      context.clearRect(0, 0, rect.width, rect.height);
      const centerX = rect.width * (0.5 + pointerX.value * 0.08);
      const centerY = rect.height * (0.5 + pointerY.value * 0.08);
      const seconds = (time - startedAt) / 1000;

      for (const point of points) {
        const pulse = Math.sin(seconds * 0.42 + point.phase) * 0.5 + 0.5;
        const dx = point.x - centerX;
        const dy = point.y - centerY;
        const distance = Math.hypot(dx, dy);
        const pull = Math.max(0, 1 - distance / Math.max(rect.width, rect.height));
        const x = point.x + pointerX.value * pull * 34;
        const y = point.y + pointerY.value * pull * 28;
        const alpha = 0.12 + pull * 0.22 + pulse * 0.08;

        context.save();
        context.translate(x, y);
        context.rotate(point.phase + seconds * 0.06);
        context.globalAlpha = alpha;
        context.fillStyle = 'rgba(74, 128, 137, 0.62)';
        context.fillRect(-point.size, -point.size, point.size * 2, point.size * 2);
        context.restore();

        if (distance < 230) {
          context.beginPath();
          context.moveTo(x, y);
          context.lineTo(centerX, centerY);
          context.globalAlpha = 0.06 + pull * 0.08;
          context.strokeStyle = 'rgba(222, 188, 112, 0.68)';
          context.lineWidth = 1;
          context.stroke();
        }
      }
    };

    const render = (time: number) => {
      if (isVisible) {
        drawShapeField(time);
      }

      animationFrame = globalThis.requestAnimationFrame(render);
    };

    const handleDepthFocus = (event: Event) => {
      const nextIndex = (event as CustomEvent<{ index?: number }>).detail?.index;

      if (typeof nextIndex === 'number') {
        setActive(nextIndex);
      }
    };

    onMounted(() => {
      const reduceMotion = globalThis.matchMedia('(prefers-reduced-motion: reduce)');

      stageRef.value?.addEventListener('team-depth-focus', handleDepthFocus);

      if (reduceMotion.matches) {
        resizeCanvas();
        drawShapeField(performance.now());
        return;
      }

      startedAt = performance.now();
      resizeObserver = new ResizeObserver(resizeCanvas);

      if (stageRef.value) {
        resizeObserver.observe(stageRef.value);
        intersectionObserver = new IntersectionObserver(([entry]) => {
          isVisible = Boolean(entry?.isIntersecting);
        });
        intersectionObserver.observe(stageRef.value);
      }

      resizeCanvas();
      animationFrame = globalThis.requestAnimationFrame(render);
    });

    onBeforeUnmount(() => {
      stageRef.value?.removeEventListener('team-depth-focus', handleDepthFocus);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();

      if (animationFrame) {
        globalThis.cancelAnimationFrame(animationFrame);
      }
    });

    return {
      activeIndex,
      activeMember,
      canvasRef,
      getCardStyle,
      safeMembers,
      setActive,
      stageRef,
      resetPointer,
      updatePointer,
    };
  },
});
</script>

<template>
  <figure
    ref="stageRef"
    class="depth-stage-shell"
    data-depth-stage
    aria-label="Immersive team observatory"
    @pointermove="updatePointer"
    @pointerleave="resetPointer"
  >
    <canvas ref="canvasRef" class="depth-shape-canvas" aria-hidden="true"></canvas>
    <div class="depth-ambient depth-ambient--warm" aria-hidden="true"></div>
    <div class="depth-ambient depth-ambient--cool" aria-hidden="true"></div>
    <div class="depth-glass-plane depth-glass-plane--back" aria-hidden="true"></div>
    <div class="depth-glass-plane depth-glass-plane--mid" aria-hidden="true"></div>
    <div class="depth-glass-plane depth-glass-plane--front" aria-hidden="true"></div>

    <section class="depth-active-panel" aria-live="polite">
      <p>Focused role</p>
      <span>{{ activeMember.id }}</span>
      <h3>{{ activeMember.role }}</h3>
      <strong>{{ activeMember.capability }}</strong>
      <small>{{ activeMember.lane }}</small>
      <p>{{ activeMember.note }}</p>
    </section>

    <div class="depth-card-field" aria-label="Team member depth cards">
      <article
        v-for="(member, index) in safeMembers"
        :key="member.id"
        class="depth-member-card"
        :class="[`depth-member-card--${member.tone}`, { 'is-active': index === activeIndex }]"
        :style="getCardStyle(member)"
        data-depth-card
      >
        <button
          class="depth-member-button"
          type="button"
          :aria-pressed="index === activeIndex"
          :aria-label="`Focus ${member.role}`"
          @click="setActive(index)"
          @focusin="setActive(index)"
          @pointerenter="setActive(index)"
        >
          <span class="depth-member-id">{{ member.id }}</span>
          <span class="depth-member-initials">{{ member.initials }}</span>
          <span class="depth-member-role">{{ member.role }}</span>
          <span class="depth-member-focus">{{ member.focus }}</span>
          <span class="depth-member-lane">{{ member.lane }}</span>
        </button>
      </article>
    </div>

    <nav class="depth-member-rail" aria-label="Choose a team role">
      <button
        v-for="(member, index) in safeMembers"
        :key="`${member.id}-rail`"
        type="button"
        :class="{ 'is-active': index === activeIndex }"
        :aria-pressed="index === activeIndex"
        @click="setActive(index)"
      >
        <span>{{ member.id }}</span>
        {{ member.role }}
      </button>
    </nav>

    <ul class="depth-metric-strip" aria-label="Current role signals">
      <li v-for="metric in activeMember.metrics" :key="metric">{{ metric }}</li>
    </ul>
  </figure>
</template>
