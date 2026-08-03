/* eslint-disable max-lines */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { playHomeIntro, removeHomeIntro } from './home-intro.js';
import { buildPhilosophyMotion } from './home-motion-philosophy.js';
import { buildTeamMotion, primeTeamMotion } from './home-motion-team.js';
import { bindSteadyNav } from './home-nav-motion.js';
import { buildScrollTextReveal } from './home-scroll-text.js';
import { initHeroLightRays } from './home-light-rays.js';

gsap.registerPlugin(ScrollTrigger);

const hero = document.querySelector('#hero');
const heroChapterCue = document.querySelector('.hero-chapter-cue');
const heroCopyShell = document.querySelector('.hero-copy-shell');
const fieldSurface = document.querySelector('.field-surface');
const projectField = document.querySelector('.project-field');
const projectIntro = document.querySelector('.project-intro');
const projectStage = document.querySelector('.project-stage');
const projectPreviewShell = document.querySelector('.project-preview-shell');
const projectTail = document.querySelector('.project-tail');
const projectStageGlow = document.querySelector('.project-stage-glow');
const projectAtmosphere = gsap.utils.toArray('.project-haze, .project-orbit');
const teamField = document.querySelector('.team-field');
const teamIntro = document.querySelector('.team-intro');
const teamGalleryStage = document.querySelector('.team-gallery-stage');
const teamAtmosphere = gsap.utils.toArray('.team-haze, .team-orbit');
const philosophyField = document.querySelector('.philosophy-field');
const philosophyPanels = gsap.utils.toArray('.philosophy-field [data-philosophy-panel]');
const modelEntries = gsap.utils.toArray('.model-entry');
const modelEntryHeadings = gsap.utils.toArray('.model-entry-heading');
const heroTitleLines = gsap.utils
  .toArray('.hero-title-line')
  .filter((line) => globalThis.getComputedStyle(line).display !== 'none');
const modelEntryCopies = gsap.utils.toArray('.model-entry-copy');
const modelEntryMetaItems = gsap.utils.toArray('.model-entry-tags li, .project-more-link');
const modelVisuals = gsap.utils.toArray('.model-entry-visual');
const modelStackLayers = gsap.utils.toArray('.model-index-stack span');
const reduceMotion = globalThis.matchMedia('(prefers-reduced-motion: reduce)');
let homeMotionInitializationQueued = false;
let homeMotionInitialized = false;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const alternatingProjectOffset = (index, distance) => (index % 2 === 0 ? -distance : distance);

const restingPointerOpacity = (target, primary, secondary) => {
  if (target === primary) {
    return 0.46;
  }

  if (target === secondary) {
    return 0.24;
  }

  return 1;
};

const restoreHero = () => {
  if (heroCopyShell) {
    gsap.set(heroCopyShell, { x: 0, y: 0, scale: 1, opacity: 1 });
  }
  if (heroChapterCue) {
    gsap.set(heroChapterCue, { y: 0, opacity: 1 });
  }
  if (fieldSurface) {
    gsap.set(fieldSurface, { x: 0, y: 0, scale: 1, opacity: 0 });
  }
  if (projectField) {
    gsap.set(projectField, { '--handoff-fog-opacity': 0 });
  }
};

const bindHeroPointer = () => {
  const canTrackPointer = globalThis.matchMedia('(hover: hover) and (pointer: fine)');

  if (!hero || !canTrackPointer.matches || reduceMotion.matches) {
    return;
  }

  const layers = gsap.utils.toArray('[data-depth]');
  const primary = document.querySelector('.cursor-cloud--primary');
  const secondary = document.querySelector('.cursor-cloud--secondary');
  const heroCopy = document.querySelector('.hero-copy');
  const layerSetters = layers.map((layer) => ({
    depth: Number(layer.dataset.depth || '1'),
    x: gsap.quickTo(layer, 'x', { duration: 0.72, ease: 'power3.out' }),
    y: gsap.quickTo(layer, 'y', { duration: 0.72, ease: 'power3.out' }),
  }));
  const primaryX = primary ? gsap.quickTo(primary, 'x', { duration: 0.34, ease: 'power3.out' }) : null;
  const primaryY = primary ? gsap.quickTo(primary, 'y', { duration: 0.34, ease: 'power3.out' }) : null;
  const primaryScale = primary ? gsap.quickTo(primary, 'scale', { duration: 0.34, ease: 'power3.out' }) : null;
  const primaryOpacity = primary ? gsap.quickTo(primary, 'opacity', { duration: 0.34, ease: 'power3.out' }) : null;
  const secondaryX = secondary ? gsap.quickTo(secondary, 'x', { duration: 0.48, ease: 'power3.out' }) : null;
  const secondaryY = secondary ? gsap.quickTo(secondary, 'y', { duration: 0.48, ease: 'power3.out' }) : null;
  const secondaryScale = secondary ? gsap.quickTo(secondary, 'scale', { duration: 0.48, ease: 'power3.out' }) : null;
  const secondaryOpacity = secondary
    ? gsap.quickTo(secondary, 'opacity', { duration: 0.48, ease: 'power3.out' })
    : null;
  const heroCopyX = heroCopy ? gsap.quickTo(heroCopy, 'x', { duration: 0.46, ease: 'power3.out' }) : null;
  const heroCopyY = heroCopy ? gsap.quickTo(heroCopy, 'y', { duration: 0.46, ease: 'power3.out' }) : null;

  hero.addEventListener('pointermove', (event) => {
    const bounds = hero.getBoundingClientRect();
    const localX = clamp(event.clientX - bounds.left, 0, bounds.width);
    const localY = clamp(event.clientY - bounds.top, 0, bounds.height);
    const nx = localX / bounds.width - 0.5;
    const ny = localY / bounds.height - 0.42;

    primaryX?.(localX);
    primaryY?.(localY);
    primaryScale?.(1.04);
    primaryOpacity?.(0.72);
    secondaryX?.(localX + 26);
    secondaryY?.(localY - 12);
    secondaryScale?.(1.08);
    secondaryOpacity?.(0.38);
    heroCopyX?.(nx * 8);
    heroCopyY?.(ny * 6);

    for (const layer of layerSetters) {
      layer.x(nx * 34 * layer.depth);
      layer.y(ny * 20 * layer.depth);
    }
  });

  hero.addEventListener('pointerleave', () => {
    gsap.to([primary, secondary, heroCopy, ...layers].filter(Boolean), {
      x: 0,
      y: 0,
      scale: 1,
      opacity: (_index, target) => restingPointerOpacity(target, primary, secondary),
      duration: 0.72,
      ease: 'power3.out',
    });
  });
};

const bindProjectEntryHover = () => {
  for (const entry of modelEntries) {
    entry.addEventListener('pointerenter', () => entry.classList.add('is-hovered'));
    entry.addEventListener('pointerleave', () => entry.classList.remove('is-hovered'));
  }
};

const revealHero = () => {
  gsap.from('[data-reveal]:not(h1)', {
    y: 12,
    autoAlpha: 0,
    duration: 0.42,
    ease: 'power3.out',
    stagger: 0.05,
    clearProps: 'transform,opacity,visibility',
  });
  gsap.from(heroTitleLines, {
    y: 32,
    autoAlpha: 0,
    duration: 0.54,
    ease: 'power3.out',
    stagger: 0.07,
    clearProps: 'transform,opacity,visibility',
  });
  gsap.from('.site-header', {
    y: -10,
    autoAlpha: 0,
    duration: 0.42,
    ease: 'power3.out',
    clearProps: 'transform,opacity,visibility',
  });
};

const buildScrollMotion = () => {
  if (!projectField || !projectStage || !projectIntro) {
    return;
  }

  ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
  restoreHero();

  const useCompactProjectReveal = globalThis.innerWidth <= 560;
  const rowDistance = globalThis.innerWidth <= 820 ? 72 : Math.min(300, Math.max(190, globalThis.innerWidth * 0.2));

  gsap.set(projectAtmosphere, { opacity: 0.32 });
  gsap.set(projectIntro, { y: 60, opacity: 0.16 });
  gsap.set(projectStage, { y: 82, scale: 0.98, opacity: 0.34 });
  gsap.set(projectPreviewShell, { y: 54, scale: 0.96, opacity: 0.22, rotateX: -2, transformPerspective: 1200 });
  gsap.set(modelStackLayers, { opacity: 0, scale: 1 });
  gsap.set(modelEntries, {
    x: (index) => (useCompactProjectReveal ? 0 : alternatingProjectOffset(index, rowDistance)),
    y: useCompactProjectReveal ? 34 : 30,
    z: 0,
    rotation: 0,
    rotationX: 0,
    rotationY: 0,
    scale: useCompactProjectReveal ? 0.985 : 0.96,
    opacity: 0,
    filter: useCompactProjectReveal ? 'none' : 'blur(4px)',
    transformPerspective: 1400,
    transformOrigin: '50% 50%',
  });
  gsap.set(modelEntryHeadings, {
    x: (index) => (useCompactProjectReveal ? 0 : alternatingProjectOffset(index, 46)),
    y: 12,
    opacity: 0,
  });
  gsap.set(modelEntryCopies, {
    x: (index) => (useCompactProjectReveal ? 0 : alternatingProjectOffset(index, 54) * -1),
    y: 16,
    opacity: 0,
  });
  gsap.set(modelEntryMetaItems, { y: 8, opacity: 0 });
  gsap.set(modelVisuals, {
    x: (index) => (useCompactProjectReveal ? 0 : alternatingProjectOffset(index, 52)),
    y: useCompactProjectReveal ? 8 : 0,
    scale: 0.88,
    opacity: 0.28,
  });
  if (projectTail) {
    gsap.set(projectTail, { y: 42, opacity: 0.12 });
  }
  gsap.set(projectStageGlow, { opacity: 0.48, scale: 0.86 });
  primeTeamMotion({ teamAtmosphere, teamField, teamIntro, teamGalleryStage });

  const projectHandoffTimeline = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: projectField,
      start: () => (globalThis.innerWidth <= 820 ? 'top 70%' : 'top 72%'),
      end: () => (globalThis.innerWidth <= 820 ? 'top 12%' : 'top 16%'),
      invalidateOnRefresh: true,
      scrub: 0.75,
      onLeaveBack: restoreHero,
    },
  });

  if (heroCopyShell) {
    projectHandoffTimeline.to(heroCopyShell, { y: -82, scale: 0.92, opacity: 0.14 }, 0);
  }
  if (heroChapterCue) {
    projectHandoffTimeline.to(heroChapterCue, { y: -12, opacity: 0.12 }, 0);
  }
  projectHandoffTimeline
    .to(fieldSurface, { scale: 1.012, y: -24, opacity: 0.72 }, 0)
    .to(projectField, { '--handoff-fog-opacity': 0.86 }, 0.02)
    .to(projectAtmosphere, { opacity: 0.88, stagger: 0.04 }, 0.04)
    .to(projectIntro, { y: 0, opacity: 1 }, 0.08)
    .to(projectStage, { y: 0, scale: 1, opacity: 1 }, 0.14)
    .to(projectPreviewShell, { y: 0, scale: 1, opacity: 1, rotateX: 0 }, 0.2)
    .to(projectStageGlow, { opacity: 0.74, scale: 1 }, 0.18);
  if (projectTail) {
    projectHandoffTimeline.to(projectTail, { y: 0, opacity: 1 }, 0.34);
  }

  for (const [index, entry] of modelEntries.entries()) {
    const entryVisual = entry.querySelector('.model-entry-visual');
    const entryHeading = entry.querySelector('.model-entry-heading');
    const entryCopy = entry.querySelector('.model-entry-copy');
    const entryMetaItems = gsap.utils.toArray(entry.querySelectorAll('.model-entry-tags li, .project-more-link'));

    gsap
      .timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: entry,
          start: () => (globalThis.innerWidth <= 820 ? 'top 102%' : 'top 118%'),
          end: () => (globalThis.innerWidth <= 820 ? 'top 52%' : 'top 58%'),
          invalidateOnRefresh: true,
          refreshPriority: index + 2,
          scrub: globalThis.innerWidth <= 820 ? 0.9 : 1.05,
        },
      })
      .to(entry, { x: 0, y: 0, scale: 1, opacity: 1, filter: 'blur(0px)' }, 0)
      .to(entryVisual, { x: 0, y: 0, scale: 1, opacity: 1 }, 0.1)
      .to([entryHeading, entryCopy], { x: 0, y: 0, opacity: 1, stagger: useCompactProjectReveal ? 0.035 : 0.06 }, 0.16)
      .to(entryMetaItems, { y: 0, opacity: 1, stagger: 0.018 }, 0.28);
  }

  const projectDepthTimeline = gsap
    .timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: projectField,
        start: 'top top',
        end: 'bottom top',
        scrub: 1,
      },
    })
    .to(projectStage, { y: -44 }, 0)
    .to(projectPreviewShell, { y: -20 }, 0)
    .to(projectIntro, { y: -18 }, 0);

  if (projectTail) {
    projectDepthTimeline.to(projectTail, { y: -8 }, 0);
  }
  projectDepthTimeline
    .to('.project-haze--warm', { x: 28, y: -18, scale: 1.06 }, 0)
    .to('.project-haze--cool', { x: -32, y: 16, scale: 1.08 }, 0)
    .to('.project-haze--white', { y: -22, scale: 1.04 }, 0);

  buildTeamMotion({
    projectAtmosphere,
    projectField,
    projectIntro,
    projectPreviewShell,
    projectStage,
    projectStageGlow,
    teamAtmosphere,
    teamField,
    teamGalleryStage,
    teamIntro,
  });
  buildPhilosophyMotion({
    philosophyField,
    philosophyPanels,
    reduceMotion: reduceMotion.matches,
  });
  buildScrollTextReveal({ reduceMotion: reduceMotion.matches });
};

const initializeHomeMotion = () => {
  if (homeMotionInitialized) {
    return;
  }

  homeMotionInitialized = true;
  initHeroLightRays();
  bindHeroPointer();
  bindProjectEntryHover();
  buildScrollMotion();
  bindSteadyNav();
};

const queueHomeMotionInitialization = () => {
  if (homeMotionInitializationQueued) {
    return;
  }

  homeMotionInitializationQueued = true;

  const startInitialization = () => globalThis.requestAnimationFrame(initializeHomeMotion);

  if (document.readyState === 'complete') {
    startInitialization();
    return;
  }

  globalThis.addEventListener('load', startInitialization, { once: true });
};

const startHomeMotion = () => {
  const introEnabled = document.documentElement.classList.contains('home-intro-enabled');

  if (reduceMotion.matches || !introEnabled) {
    removeHomeIntro();
    restoreHero();
    revealHero();
    queueHomeMotionInitialization();
    return;
  }

  playHomeIntro({
    onComplete: queueHomeMotionInitialization,
    onReveal: revealHero,
  });
};

if (document.readyState === 'loading') {
  globalThis.addEventListener('DOMContentLoaded', () => globalThis.requestAnimationFrame(startHomeMotion), {
    once: true,
  });
} else {
  globalThis.requestAnimationFrame(startHomeMotion);
}

reduceMotion.addEventListener('change', () => globalThis.location.reload());
