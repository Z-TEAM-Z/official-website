/* eslint-disable max-lines */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const field = document.querySelector('[data-philosophy-field]');
const hero = document.querySelector('[data-philosophy-hero]');
const chapterStage = document.querySelector('[data-chapter-stage]');
const summary = document.querySelector('[data-philosophy-summary]');
const railProgress = document.querySelector('[data-rail-progress]');
const editorialRing = document.querySelector('[data-editorial-ring]');
const editorialHorizon = document.querySelector('[data-editorial-horizon]');
const transitionRibbon = document.querySelector('[data-transition-ribbon]');
const transitionGlow = document.querySelector('[data-transition-glow]');
const reduceMotion = globalThis.matchMedia('(prefers-reduced-motion: reduce)');

const steps = gsap.utils.toArray('[data-step]');
const chapters = gsap.utils.toArray('[data-chapter]');
const railItems = gsap.utils.toArray('[data-rail-item]');
const summaryStamps = gsap.utils.toArray('.summary-stamp');
const chapterMains = gsap.utils.toArray('[data-chapter-main]');
const chapterAsides = gsap.utils.toArray('[data-chapter-aside]');
const chapterGhosts = gsap.utils.toArray('[data-chapter-ghost]');
const summaryCopy = document.querySelector('[data-summary-copy]');
const summaryBand = document.querySelector('[data-summary-band]');

const mistTargets = {
  warm: document.querySelector('[data-mist="warm"]'),
  cool: document.querySelector('[data-mist="cool"]'),
  white: document.querySelector('[data-mist="white"]'),
  green: document.querySelector('[data-mist="green"]'),
};

const paperTargets = {
  one: document.querySelector('[data-paper="one"]'),
  two: document.querySelector('[data-paper="two"]'),
  three: document.querySelector('[data-paper="three"]'),
};

const chapterLookup = new Map(chapters.map((chapter, index) => [chapter.dataset.chapter, { chapter, index }]));
const chapterMainLookup = new Map(chapterMains.map((item) => [item.dataset.chapterMain, item]));
const chapterAsideLookup = new Map(chapterAsides.map((item) => [item.dataset.chapterAside, item]));
const chapterGhostLookup = new Map(chapterGhosts.map((item) => [item.dataset.chapterGhost, item]));
const railLookup = new Map(railItems.map((item) => [item.dataset.railItem, item]));

const sceneStates = {
  intro: {
    stageX: 0,
    stageScale: 1,
    ringScale: 1,
    ringRotation: 0,
    ringOpacity: 0.34,
    horizonScale: 0.86,
    horizonOpacity: 0.42,
    warm: { opacity: 0.62, x: -18, y: -6, scale: 1.04 },
    cool: { opacity: 0.34, x: 16, y: -10, scale: 1 },
    white: { opacity: 0.9, x: 0, y: 0, scale: 1.08 },
    green: { opacity: 0.14, x: -4, y: 24, scale: 0.94 },
    one: { opacity: 0.34, x: -28, y: -16, rotation: -14, scale: 1 },
    two: { opacity: 0.44, x: 0, y: 0, rotation: 10, scale: 1.02 },
    three: { opacity: 0.24, x: 26, y: 10, rotation: -8, scale: 0.98 },
  },
  'principle-01': {
    stageX: -20,
    stageScale: 1,
    ringScale: 1.02,
    ringRotation: -4,
    ringOpacity: 0.38,
    horizonScale: 0.94,
    horizonOpacity: 0.46,
    warm: { opacity: 0.82, x: -26, y: -12, scale: 1.12 },
    cool: { opacity: 0.18, x: 28, y: -4, scale: 0.96 },
    white: { opacity: 0.74, x: -12, y: 8, scale: 1.02 },
    green: { opacity: 0.1, x: -10, y: 18, scale: 0.92 },
    one: { opacity: 0.5, x: -40, y: -18, rotation: -17, scale: 1.04 },
    two: { opacity: 0.34, x: 14, y: 8, rotation: 8, scale: 1 },
    three: { opacity: 0.18, x: 34, y: 16, rotation: -6, scale: 0.96 },
  },
  'principle-02': {
    stageX: 18,
    stageScale: 1,
    ringScale: 1.04,
    ringRotation: 8,
    ringOpacity: 0.36,
    horizonScale: 0.96,
    horizonOpacity: 0.48,
    warm: { opacity: 0.3, x: -8, y: 10, scale: 0.98 },
    cool: { opacity: 0.76, x: 18, y: -18, scale: 1.08 },
    white: { opacity: 0.82, x: 10, y: 2, scale: 1.06 },
    green: { opacity: 0.12, x: 14, y: 16, scale: 0.92 },
    one: { opacity: 0.22, x: -8, y: -6, rotation: -10, scale: 0.96 },
    two: { opacity: 0.52, x: 28, y: -16, rotation: 15, scale: 1.06 },
    three: { opacity: 0.24, x: 24, y: 18, rotation: -4, scale: 0.98 },
  },
  'principle-03': {
    stageX: -24,
    stageScale: 1,
    ringScale: 1.02,
    ringRotation: -10,
    ringOpacity: 0.34,
    horizonScale: 1,
    horizonOpacity: 0.5,
    warm: { opacity: 0.24, x: -12, y: 12, scale: 0.98 },
    cool: { opacity: 0.24, x: 12, y: -10, scale: 0.98 },
    white: { opacity: 0.76, x: -6, y: 4, scale: 1.04 },
    green: { opacity: 0.54, x: -12, y: 6, scale: 1.06 },
    one: { opacity: 0.28, x: -18, y: -8, rotation: -8, scale: 0.98 },
    two: { opacity: 0.28, x: 8, y: -2, rotation: 6, scale: 0.98 },
    three: { opacity: 0.4, x: 8, y: 12, rotation: -12, scale: 1.02 },
  },
  'principle-04': {
    stageX: 14,
    stageScale: 1,
    ringScale: 1.06,
    ringRotation: 10,
    ringOpacity: 0.38,
    horizonScale: 1.04,
    horizonOpacity: 0.56,
    warm: { opacity: 0.38, x: -6, y: 6, scale: 1 },
    cool: { opacity: 0.24, x: 10, y: -4, scale: 0.96 },
    white: { opacity: 0.88, x: 12, y: 0, scale: 1.1 },
    green: { opacity: 0.16, x: 0, y: 16, scale: 0.94 },
    one: { opacity: 0.24, x: -10, y: -2, rotation: -6, scale: 0.96 },
    two: { opacity: 0.34, x: 18, y: -10, rotation: 8, scale: 1 },
    three: { opacity: 0.44, x: 12, y: 6, rotation: -14, scale: 1.04 },
  },
  summary: {
    stageX: 0,
    stageScale: 0.95,
    ringScale: 1.08,
    ringRotation: 14,
    ringOpacity: 0.42,
    horizonScale: 1.1,
    horizonOpacity: 0.64,
    warm: { opacity: 0.52, x: -10, y: -8, scale: 1.04 },
    cool: { opacity: 0.42, x: 12, y: -10, scale: 1.02 },
    white: { opacity: 0.94, x: 0, y: -2, scale: 1.12 },
    green: { opacity: 0.22, x: 0, y: 18, scale: 0.96 },
    one: { opacity: 0.26, x: -10, y: -8, rotation: -10, scale: 0.94 },
    two: { opacity: 0.34, x: 0, y: -12, rotation: 8, scale: 0.98 },
    three: { opacity: 0.22, x: 18, y: 8, rotation: -8, scale: 0.94 },
  },
};

let currentState = '';
let ambientTimeline;
let stateTimeline;

const getStateFlags = (state) => {
  const isIntro = state === 'intro';
  const isSummary = state === 'summary';
  const chapterId = state.startsWith('principle-') ? state.replace('principle-', '') : '';

  return {
    isIntro,
    isSummary,
    chapterId,
  };
};

const clearActiveClasses = () => {
  for (const item of [...chapters, ...railItems]) {
    item.classList.remove('is-active');
  }
};

const prepTransitionOverlay = () => {
  gsap.set(transitionRibbon, {
    autoAlpha: 0,
    xPercent: -132,
    yPercent: 0,
    scaleX: 0.72,
    scaleY: 0.9,
    rotation: -9,
  });

  gsap.set(transitionGlow, {
    autoAlpha: 0,
    scale: 0.82,
  });
};

const getChapterTargets = (chapterId) => ({
  main: chapterMainLookup.get(chapterId),
  aside: chapterAsideLookup.get(chapterId),
  ghost: chapterGhostLookup.get(chapterId),
});

const getChapterPointTargets = (chapterId) =>
  gsap.utils.toArray(chapterAsideLookup.get(chapterId)?.querySelectorAll('.chapter-points li') || []);

const applyAtmosphere = (state, duration) => {
  const scene = sceneStates[state] || sceneStates.intro;

  for (const [key, target] of Object.entries(mistTargets)) {
    const nextState = scene[key];

    if (!target || !nextState) {
      continue;
    }

    gsap.to(target, {
      autoAlpha: nextState.opacity,
      x: nextState.x,
      y: nextState.y,
      scale: nextState.scale,
      duration,
      ease: 'expo.out',
      overwrite: 'auto',
    });
  }

  for (const [key, target] of Object.entries(paperTargets)) {
    const nextState = scene[key];

    if (!target || !nextState) {
      continue;
    }

    gsap.to(target, {
      autoAlpha: nextState.opacity,
      x: nextState.x,
      y: nextState.y,
      rotation: nextState.rotation,
      scale: nextState.scale,
      duration,
      ease: 'expo.out',
      overwrite: 'auto',
    });
  }

  gsap.to(editorialRing, {
    autoAlpha: scene.ringOpacity,
    scale: scene.ringScale,
    rotation: scene.ringRotation,
    duration,
    ease: 'expo.out',
    overwrite: 'auto',
  });

  gsap.to(editorialHorizon, {
    autoAlpha: scene.horizonOpacity,
    scaleX: scene.horizonScale,
    duration,
    ease: 'expo.out',
    overwrite: 'auto',
  });

  gsap.to(chapterStage, {
    x: scene.stageX,
    scale: scene.stageScale,
    duration,
    ease: 'expo.out',
    overwrite: 'auto',
  });
};

// eslint-disable-next-line complexity
const activateState = (state, immediate = false) => {
  if (!state || currentState === state) {
    return;
  }

  const previousState = currentState;
  currentState = state;
  clearActiveClasses();

  const duration = immediate ? 0 : 0.96;
  const { isIntro, isSummary, chapterId } = getStateFlags(state);
  const previousChapterId = previousState.startsWith('principle-') ? previousState.replace('principle-', '') : '';
  const activeChapter = chapterLookup.get(chapterId)?.chapter;
  const previousChapter = chapterLookup.get(previousChapterId)?.chapter;
  const activeTargets = getChapterTargets(chapterId);
  const previousTargets = getChapterTargets(previousChapterId);
  const activePoints = getChapterPointTargets(chapterId);
  const previousPoints = getChapterPointTargets(previousChapterId);

  railLookup.get(state)?.classList.add('is-active');
  activeChapter?.classList.add('is-active');

  stateTimeline?.kill();

  if (immediate) {
    gsap.set(hero, {
      autoAlpha: isIntro ? 1 : 0,
      y: isIntro ? 0 : -56,
      scale: isIntro ? 1 : 0.94,
    });

    gsap.set(summary, {
      autoAlpha: isSummary ? 1 : 0,
      y: isSummary ? 0 : 42,
    });

    gsap.set(chapters, {
      autoAlpha: 0,
      y: 42,
      scale: 0.985,
    });

    gsap.set(chapterMains, {
      y: 46,
      z: 0,
      rotationX: 10,
      opacity: 0,
      filter: 'blur(8px)',
      clipPath: 'inset(0 0 100% 0)',
      transformPerspective: 1800,
      transformOrigin: '50% 100%',
    });

    gsap.set(chapterAsides, {
      x: 48,
      y: 24,
      z: 24,
      rotationY: -10,
      opacity: 0,
      filter: 'blur(8px)',
      clipPath: 'inset(0 0 100% 0 round 28px)',
      transformPerspective: 1800,
      transformOrigin: '0% 50%',
    });

    gsap.set(chapterGhosts, {
      x: -36,
      scale: 0.76,
      opacity: 0,
      filter: 'blur(8px)',
    });

    gsap.set('.chapter-points li', {
      y: 12,
      opacity: 0,
    });

    gsap.set(summaryCopy, {
      y: 24,
      opacity: 0,
      filter: 'blur(8px)',
      clipPath: 'inset(0 0 100% 0)',
    });

    gsap.set(summaryBand, {
      y: 28,
      opacity: 0,
      filter: 'blur(8px)',
    });

    gsap.set(summaryStamps, {
      y: 20,
      opacity: 0,
      scale: 0.94,
      rotationX: 8,
      transformPerspective: 1800,
      transformOrigin: '50% 100%',
      filter: 'blur(8px)',
    });

    if (activeChapter) {
      gsap.set(activeChapter, {
        autoAlpha: 1,
        y: 0,
        scale: 1,
      });
    }

    if (activeTargets.main) {
      gsap.set(activeTargets.main, {
        y: 0,
        z: 0,
        rotationX: 0,
        opacity: 1,
        filter: 'blur(0px)',
        clipPath: 'inset(0 0 0% 0)',
      });
    }

    if (activeTargets.aside) {
      gsap.set(activeTargets.aside, {
        x: 0,
        y: 0,
        z: 0,
        rotationY: 0,
        opacity: 1,
        filter: 'blur(0px)',
        clipPath: 'inset(0 0 0% 0 round 28px)',
      });
    }

    if (activeTargets.ghost) {
      gsap.set(activeTargets.ghost, {
        x: 0,
        scale: 1,
        opacity: 1,
        filter: 'blur(0px)',
      });
    }

    if (activePoints.length > 0) {
      gsap.set(activePoints, {
        y: 0,
        opacity: 1,
      });
    }

    if (isSummary) {
      gsap.set(summaryCopy, {
        y: 0,
        opacity: 1,
        filter: 'blur(0px)',
        clipPath: 'inset(0 0 0% 0)',
      });

      gsap.set(summaryBand, {
        y: 0,
        opacity: 1,
        filter: 'blur(0px)',
      });

      gsap.set(summaryStamps, {
        y: 0,
        opacity: 1,
        scale: 1,
        rotationX: 0,
        filter: 'blur(0px)',
      });
    }

    prepTransitionOverlay();
    applyAtmosphere(state, duration);
    return;
  }

  stateTimeline = gsap.timeline({
    defaults: { ease: 'expo.out' },
  });

  stateTimeline
    .set(
      transitionRibbon,
      {
        autoAlpha: 0,
        xPercent: -132,
        scaleX: 0.72,
        scaleY: 0.9,
        rotation: -9,
      },
      0,
    )
    .set(
      transitionGlow,
      {
        autoAlpha: 0,
        scale: 0.82,
      },
      0,
    )
    .set(activeChapter, { autoAlpha: 1 }, 0)
    .to(
      transitionRibbon,
      {
        autoAlpha: 0.8,
        xPercent: 18,
        scaleX: 1.08,
        scaleY: 1,
        duration: 0.62,
      },
      0,
    )
    .to(
      transitionGlow,
      {
        autoAlpha: 0.7,
        scale: 1.06,
        duration: 0.58,
      },
      0.06,
    )
    .to(
      transitionRibbon,
      {
        autoAlpha: 0,
        xPercent: 140,
        scaleX: 1.24,
        duration: 0.74,
        ease: 'expo.in',
      },
      0.54,
    )
    .to(
      transitionGlow,
      {
        autoAlpha: 0,
        scale: 1.2,
        duration: 0.7,
        ease: 'expo.in',
      },
      0.54,
    )
    .to(
      hero,
      {
        autoAlpha: isIntro ? 1 : 0,
        y: isIntro ? 0 : -56,
        scale: isIntro ? 1 : 0.94,
        duration,
      },
      0.04,
    )
    .to(
      summary,
      {
        autoAlpha: isSummary ? 1 : 0,
        y: isSummary ? 0 : 42,
        duration,
      },
      0.1,
    )
    .to(
      chapters,
      {
        autoAlpha: 0,
        y: 52,
        scale: 0.98,
        duration: 0.5,
        ease: 'expo.inOut',
      },
      0,
    );

  if (previousChapter) {
    stateTimeline
      .to(
        previousTargets.main,
        {
          y: -30,
          rotationX: -6,
          opacity: 0,
          filter: 'blur(8px)',
          clipPath: 'inset(0 0 100% 0)',
          duration: 0.42,
          ease: 'expo.in',
        },
        0,
      )
      .to(
        previousTargets.aside,
        {
          x: 34,
          y: -12,
          rotationY: 8,
          opacity: 0,
          filter: 'blur(8px)',
          clipPath: 'inset(0 0 100% 0 round 28px)',
          duration: 0.4,
          ease: 'expo.in',
        },
        0.02,
      )
      .to(
        previousTargets.ghost,
        {
          x: -52,
          scale: 0.68,
          opacity: 0,
          filter: 'blur(8px)',
          duration: 0.4,
          ease: 'expo.in',
        },
        0,
      )
      .to(
        previousPoints,
        {
          y: 12,
          opacity: 0,
          duration: 0.24,
          stagger: 0.02,
          ease: 'power2.in',
        },
        0,
      );
  }

  if (activeChapter) {
    stateTimeline
      .to(
        activeChapter,
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.72,
        },
        0.22,
      )
      .fromTo(
        activeTargets.main,
        {
          y: 48,
          z: 48,
          rotationX: 12,
          opacity: 0,
          filter: 'blur(10px)',
          clipPath: 'inset(0 0 100% 0)',
          transformPerspective: 1800,
          transformOrigin: '50% 100%',
        },
        {
          y: 0,
          z: 0,
          rotationX: 0,
          opacity: 1,
          filter: 'blur(0px)',
          clipPath: 'inset(0 0 0% 0)',
          duration: 0.88,
        },
        0.24,
      )
      .fromTo(
        activeTargets.aside,
        {
          x: 54,
          y: 20,
          z: 32,
          rotationY: -12,
          opacity: 0,
          filter: 'blur(10px)',
          clipPath: 'inset(0 0 100% 0 round 28px)',
          transformPerspective: 1800,
          transformOrigin: '0% 50%',
        },
        {
          x: 0,
          y: 0,
          z: 0,
          rotationY: 0,
          opacity: 1,
          filter: 'blur(0px)',
          clipPath: 'inset(0 0 0% 0 round 28px)',
          duration: 0.86,
        },
        0.38,
      )
      .fromTo(
        activeTargets.ghost,
        {
          x: -42,
          scale: 0.72,
          opacity: 0,
          filter: 'blur(10px)',
        },
        {
          x: 0,
          scale: 1,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 1,
        },
        0.18,
      )
      .fromTo(
        activePoints,
        {
          y: 16,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.48,
          stagger: 0.06,
          ease: 'expo.out',
        },
        0.56,
      );
  }

  if (isSummary) {
    stateTimeline
      .fromTo(
        summaryCopy,
        {
          y: 28,
          opacity: 0,
          filter: 'blur(10px)',
          clipPath: 'inset(0 0 100% 0)',
        },
        {
          y: 0,
          opacity: 1,
          filter: 'blur(0px)',
          clipPath: 'inset(0 0 0% 0)',
          duration: 0.92,
        },
        0.26,
      )
      .fromTo(
        summaryBand,
        {
          y: 32,
          opacity: 0,
          filter: 'blur(10px)',
        },
        {
          y: 0,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 0.86,
        },
        0.42,
      )
      .fromTo(
        summaryStamps,
        {
          y: 22,
          opacity: 0,
          scale: 0.94,
          rotationX: 10,
          filter: 'blur(10px)',
          transformPerspective: 1800,
          transformOrigin: '50% 100%',
        },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          rotationX: 0,
          filter: 'blur(0px)',
          duration: 0.74,
          stagger: 0.07,
        },
        0.5,
      );
  } else {
    stateTimeline.to(
      [summaryCopy, summaryBand, ...summaryStamps],
      {
        y: 24,
        opacity: 0,
        scale: 0.96,
        rotationX: 6,
        filter: 'blur(8px)',
        duration: 0.34,
        ease: 'expo.in',
      },
      0,
    );
  }

  applyAtmosphere(state, duration);
};

const setupAmbientMotion = () => {
  ambientTimeline = gsap.timeline({ repeat: -1, yoyo: true, paused: true });

  ambientTimeline
    .to(mistTargets.warm, { xPercent: 8, yPercent: -6, duration: 8.5, ease: 'sine.inOut' }, 0)
    .to(mistTargets.cool, { xPercent: -10, yPercent: 7, duration: 10, ease: 'sine.inOut' }, 0)
    .to(mistTargets.white, { yPercent: -4, duration: 9, ease: 'sine.inOut' }, 0)
    .to(mistTargets.green, { xPercent: 6, yPercent: -8, duration: 11, ease: 'sine.inOut' }, 0)
    .to(paperTargets.one, { xPercent: 4, yPercent: -4, duration: 9.5, ease: 'sine.inOut' }, 0)
    .to(paperTargets.two, { xPercent: -5, yPercent: 3, duration: 10.5, ease: 'sine.inOut' }, 0)
    .to(paperTargets.three, { xPercent: -3, yPercent: -5, duration: 8.8, ease: 'sine.inOut' }, 0)
    .to(editorialRing, { xPercent: 2, yPercent: -3, duration: 12, ease: 'sine.inOut' }, 0)
    .to(editorialHorizon, { xPercent: 1.5, duration: 12, ease: 'sine.inOut' }, 0);

  ScrollTrigger.create({
    trigger: field,
    start: 'top bottom',
    end: 'bottom top',
    onToggle: (self) => {
      if (!ambientTimeline) {
        return;
      }

      if (self.isActive) {
        ambientTimeline.play();
        return;
      }

      ambientTimeline.pause();
    },
  });
};

const setupRailProgress = () => {
  if (!railProgress || steps.length < 2) {
    return;
  }

  gsap.to(railProgress, {
    y: () => {
      const [first] = railItems;
      const [last] = railItems.slice(-1);

      if (!first || !last) {
        return 0;
      }

      return last.offsetTop - first.offsetTop;
    },
    scrollTrigger: {
      trigger: field,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.85,
      invalidateOnRefresh: true,
    },
    ease: 'none',
  });
};

const setupDepthMotion = () => {
  gsap.to(mistTargets.white, {
    yPercent: -8,
    scrollTrigger: {
      trigger: field,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1,
    },
    ease: 'none',
  });

  gsap.to(editorialRing, {
    yPercent: -4,
    scrollTrigger: {
      trigger: field,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1,
    },
    ease: 'none',
  });

  gsap.to(paperTargets.two, {
    yPercent: -10,
    scrollTrigger: {
      trigger: field,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 1,
    },
    ease: 'none',
  });
};

const setupSteps = () => {
  for (const step of steps) {
    const state = step.dataset.step;

    ScrollTrigger.create({
      trigger: step,
      start: 'top center',
      end: 'bottom center',
      onEnter: () => activateState(state),
      onEnterBack: () => activateState(state),
    });
  }
};

if (field && !reduceMotion.matches) {
  activateState('intro', true);
  prepTransitionOverlay();
  setupAmbientMotion();
  setupRailProgress();
  setupDepthMotion();
  setupSteps();
  globalThis.addEventListener('load', () => ScrollTrigger.refresh());
}
