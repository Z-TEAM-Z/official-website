import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const panels = new Map(gsap.utils.toArray('[data-shot-panel]').map((panel) => [panel.dataset.shotPanel, panel]));
const progressItems = new Map(gsap.utils.toArray('[data-shot-progress]').map((item) => [item.dataset.shotProgress, item]));
const steps = gsap.utils.toArray('[data-shot-step]');

const warmHalo = document.querySelector('[data-shot-halo="warm"]');
const coolHalo = document.querySelector('[data-shot-halo="cool"]');
const whiteHalo = document.querySelector('[data-shot-halo="white"]');
const artifact = document.querySelector('[data-shot-artifact]');
const artifactCore = document.querySelector('[data-artifact-core]');
const artifactTop = document.querySelector('[data-artifact-top]');
const artifactBottom = document.querySelector('[data-artifact-bottom]');
const artifactTag = document.querySelector('[data-artifact-tag]');

const states = {
  '01': {
    accent: '#dd9c74',
    tag: 'Human',
    artifact: { rotate: -8, scale: 1.02, y: -16 },
    core: { rotate: -6, borderRadius: '52px', scale: 1, background: 'linear-gradient(155deg, rgba(255, 251, 243, 0.94), rgba(245, 225, 199, 0.88))' },
    top: { x: 12, y: -10, scale: 1.08 },
    bottom: { x: -10, y: 6, scale: 0.94 },
    warm: { x: -22, y: -14, opacity: 0.58 },
    cool: { x: 10, y: -6, opacity: 0.2 },
    white: { y: -8, opacity: 0.92 },
  },
  '02': {
    accent: '#7ca8b7',
    tag: 'Structure',
    artifact: { rotate: 6, scale: 1.08, y: -4 },
    core: { rotate: 8, borderRadius: '32px', scale: 1.08, background: 'linear-gradient(155deg, rgba(246, 252, 252, 0.94), rgba(219, 237, 241, 0.88))' },
    top: { x: -26, y: -6, scale: 0.88 },
    bottom: { x: 20, y: 12, scale: 1.08 },
    warm: { x: 8, y: 4, opacity: 0.2 },
    cool: { x: 24, y: -18, opacity: 0.52 },
    white: { y: -2, opacity: 0.84 },
  },
  '03': {
    accent: '#8fa86e',
    tag: 'Rhythm',
    artifact: { rotate: -12, scale: 0.98, y: -10 },
    core: { rotate: -14, borderRadius: '999px', scale: 0.96, background: 'linear-gradient(155deg, rgba(249, 252, 246, 0.94), rgba(229, 238, 212, 0.88))' },
    top: { x: 18, y: -28, scale: 0.92 },
    bottom: { x: -24, y: 20, scale: 1.1 },
    warm: { x: -6, y: 6, opacity: 0.22 },
    cool: { x: -12, y: -4, opacity: 0.22 },
    white: { y: 4, opacity: 0.88 },
  },
  '04': {
    accent: '#d28a8b',
    tag: 'Clarity',
    artifact: { rotate: 10, scale: 1.04, y: 0 },
    core: { rotate: 6, borderRadius: '26px', scale: 1.12, background: 'linear-gradient(155deg, rgba(252, 248, 245, 0.94), rgba(245, 220, 220, 0.86))' },
    top: { x: -10, y: -18, scale: 1.12 },
    bottom: { x: 28, y: 14, scale: 0.9 },
    warm: { x: -8, y: -4, opacity: 0.3 },
    cool: { x: 16, y: -8, opacity: 0.18 },
    white: { y: -10, opacity: 0.94 },
  },
  summary: {
    accent: '#c1a36f',
    tag: 'Together',
    artifact: { rotate: 0, scale: 1.16, y: -12 },
    core: { rotate: 0, borderRadius: '42px', scale: 1.18, background: 'linear-gradient(155deg, rgba(255, 252, 245, 0.94), rgba(241, 232, 215, 0.88))' },
    top: { x: 0, y: -28, scale: 1.2 },
    bottom: { x: 0, y: 18, scale: 1.12 },
    warm: { x: -18, y: -12, opacity: 0.42 },
    cool: { x: 18, y: -12, opacity: 0.34 },
    white: { y: 0, opacity: 0.96 },
  },
};

const activateState = (key) => {
  const state = states[key];

  if (!state) {
    return;
  }

  for (const [panelKey, panel] of panels.entries()) {
    panel.classList.toggle('is-active', panelKey === key);
  }

  for (const [progressKey, item] of progressItems.entries()) {
    item.classList.toggle('is-active', progressKey === key);
  }

  document.documentElement.style.setProperty('--shot-accent', state.accent);
  if (artifactTag) {
    artifactTag.textContent = state.tag;
  }

  gsap.to(artifact, {
    rotate: state.artifact.rotate,
    scale: state.artifact.scale,
    y: state.artifact.y,
    duration: 0.9,
    ease: 'expo.out',
    overwrite: 'auto',
  });

  gsap.to(artifactCore, {
    rotate: state.core.rotate,
    scale: state.core.scale,
    borderRadius: state.core.borderRadius,
    background: state.core.background,
    duration: 0.9,
    ease: 'expo.out',
    overwrite: 'auto',
  });

  gsap.to(artifactTop, {
    x: state.top.x,
    y: state.top.y,
    scale: state.top.scale,
    duration: 0.9,
    ease: 'expo.out',
    overwrite: 'auto',
  });

  gsap.to(artifactBottom, {
    x: state.bottom.x,
    y: state.bottom.y,
    scale: state.bottom.scale,
    duration: 0.9,
    ease: 'expo.out',
    overwrite: 'auto',
  });

  gsap.to(warmHalo, {
    x: state.warm.x,
    y: state.warm.y,
    opacity: state.warm.opacity,
    duration: 0.9,
    ease: 'expo.out',
    overwrite: 'auto',
  });

  gsap.to(coolHalo, {
    x: state.cool.x,
    y: state.cool.y,
    opacity: state.cool.opacity,
    duration: 0.9,
    ease: 'expo.out',
    overwrite: 'auto',
  });

  gsap.to(whiteHalo, {
    y: state.white.y,
    opacity: state.white.opacity,
    duration: 0.9,
    ease: 'expo.out',
    overwrite: 'auto',
  });

  gsap.to([...panels.values()], {
    autoAlpha: 0,
    x: -26,
    y: 24,
    duration: 0.42,
    ease: 'expo.out',
    overwrite: 'auto',
  });

  const activePanel = panels.get(key);

  gsap.to(activePanel, {
    autoAlpha: 1,
    x: 0,
    y: 0,
    duration: 0.78,
    ease: 'expo.out',
    overwrite: 'auto',
  });
};

for (const step of steps) {
  const key = step.dataset.shotStep;

  ScrollTrigger.create({
    trigger: step,
    start: 'top center',
    end: 'bottom center',
    onEnter: () => activateState(key),
    onEnterBack: () => activateState(key),
  });
}

activateState('01');
