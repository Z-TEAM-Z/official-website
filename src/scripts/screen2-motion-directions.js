import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const reduceMotion = globalThis.matchMedia('(prefers-reduced-motion: reduce)');
const demos = gsap.utils.toArray('[data-motion-variant]');

const stackOffsets = [
  { x: 306, y: -8, rotation: -7, rotationX: 22, rotationY: -34, z: -130 },
  { x: 102, y: -18, rotation: -2, rotationX: 18, rotationY: -18, z: -72 },
  { x: -102, y: -12, rotation: 3, rotationX: 16, rotationY: 18, z: -84 },
  { x: -306, y: -2, rotation: 8, rotationX: 20, rotationY: 34, z: -132 },
];

const depthOffsets = [
  { y: 120, z: -180, rotationX: 18, rotationY: -16, scale: 0.86 },
  { y: 72, z: -72, rotationX: 10, rotationY: 12, scale: 0.92 },
  { y: 148, z: -250, rotationX: 22, rotationY: -8, scale: 0.82 },
  { y: 92, z: -118, rotationX: 14, rotationY: 18, scale: 0.9 },
];

const getElements = (demo) => ({
  canvas: demo.querySelector('.motion-canvas'),
  copy: demo.querySelector('.motion-copy'),
  model: demo.querySelector('.motion-model'),
  cards: gsap.utils.toArray(demo.querySelectorAll('.motion-card')),
  visuals: gsap.utils.toArray(demo.querySelectorAll('.motion-card-visual')),
  stack: gsap.utils.toArray(demo.querySelectorAll('.motion-model-stack span')),
  haze: gsap.utils.toArray(demo.querySelectorAll('.motion-haze')),
  sweep: demo.querySelector('.motion-sweep'),
  lines: gsap.utils.toArray(demo.querySelectorAll('.motion-depth-lines span')),
});

const clearDemo = ({ copy, model, cards, visuals, stack, haze, sweep, lines }) => {
  gsap.set([copy, model, cards, visuals, stack, haze, sweep, lines], { clearProps: 'all' });
};

const setBaseState = ({ copy, model, haze, lines }) => {
  gsap.set(copy, { y: 64, autoAlpha: 0.18 });
  gsap.set(model, { y: 68, autoAlpha: 0.22 });
  gsap.set(haze, { autoAlpha: 0.54, scale: 0.94 });
  gsap.set(lines, { autoAlpha: 0.12, scaleX: 0.72, transformOrigin: '50% 50%' });
};

const buildStackFlip = (demo, parts) => {
  const { copy, model, cards, visuals, stack, haze, sweep, lines } = parts;

  setBaseState(parts);
  gsap.set(stack, { autoAlpha: 0.42, scale: 0.92 });
  gsap.set(cards, {
    x: (index) => stackOffsets[index].x,
    y: (index) => stackOffsets[index].y + 72,
    z: (index) => stackOffsets[index].z,
    rotation: (index) => stackOffsets[index].rotation,
    rotationX: (index) => stackOffsets[index].rotationX,
    rotationY: (index) => stackOffsets[index].rotationY,
    scale: 0.82,
    autoAlpha: 0,
    transformPerspective: 1400,
    transformOrigin: '50% 72%',
  });
  gsap.set(visuals, { scale: 0.92, autoAlpha: 0.54 });
  gsap.set(sweep, { autoAlpha: 0, xPercent: -18 });

  gsap
    .timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: demo,
        start: 'top 70%',
        end: 'bottom 72%',
        scrub: 0.65,
        invalidateOnRefresh: true,
      },
    })
    .to(copy, { y: 0, autoAlpha: 1 }, 0.06)
    .to(model, { y: 0, autoAlpha: 1 }, 0.12)
    .to(haze, { autoAlpha: 0.9, scale: 1.04, stagger: 0.04 }, 0)
    .to(lines, { autoAlpha: 0.28, scaleX: 1, stagger: 0.035 }, 0.08)
    .to(stack, { autoAlpha: 0.18, scale: 1, stagger: 0.035 }, 0.1)
    .to(sweep, { autoAlpha: 0.74, xPercent: 72 }, 0.14)
    .to(
      cards,
      {
        x: 0,
        y: 0,
        z: 0,
        rotation: 0,
        rotationX: 0,
        rotationY: 0,
        scale: 1,
        autoAlpha: 1,
        stagger: 0.055,
      },
      0.22,
    )
    .to(visuals, { scale: 1, autoAlpha: 1, stagger: 0.055 }, 0.26)
    .to(stack, { autoAlpha: 0, y: -28, scale: 1.08 }, 0.4)
    .to(sweep, { autoAlpha: 0, xPercent: 112 }, 0.62);
};

const buildLensReveal = (demo, parts) => {
  const { copy, model, cards, visuals, haze, sweep, lines } = parts;

  setBaseState(parts);
  gsap.set(cards, { y: 26, autoAlpha: 0.18, scale: 0.985, '--halo-opacity': 0, '--halo-scale': 0.9 });
  gsap.set(visuals, { scale: 0.98, autoAlpha: 0.26 });
  gsap.set(sweep, { autoAlpha: 0, xPercent: -54, scaleX: 0.82 });

  gsap
    .timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: demo,
        start: 'top 70%',
        end: 'bottom 72%',
        scrub: 0.72,
        invalidateOnRefresh: true,
      },
    })
    .to(copy, { y: 0, autoAlpha: 1 }, 0.04)
    .to(model, { y: 0, autoAlpha: 1 }, 0.1)
    .to(haze, { autoAlpha: 0.84, scale: 1.02, stagger: 0.035 }, 0)
    .to(lines, { autoAlpha: 0.22, scaleX: 1, stagger: 0.03 }, 0.08)
    .to(sweep, { autoAlpha: 0.88, xPercent: 72, scaleX: 1.12 }, 0.12)
    .to(cards, { y: 0, autoAlpha: 1, scale: 1, stagger: 0.035 }, 0.18)
    .to(visuals, { scale: 1, autoAlpha: 1, stagger: 0.045 }, 0.22)
    .to(cards, { '--halo-opacity': 0.64, '--halo-scale': 1, stagger: 0.035 }, 0.2)
    .to(sweep, { autoAlpha: 0, xPercent: 126, scaleX: 1.02 }, 0.64);
};

const buildDepthShelf = (demo, parts) => {
  const { copy, model, cards, visuals, haze, sweep, lines } = parts;

  setBaseState(parts);
  gsap.set(model, { y: 84, autoAlpha: 0.16, rotationX: -4, transformPerspective: 1500 });
  gsap.set(cards, {
    y: (index) => depthOffsets[index].y,
    z: (index) => depthOffsets[index].z,
    rotationX: (index) => depthOffsets[index].rotationX,
    rotationY: (index) => depthOffsets[index].rotationY,
    scale: (index) => depthOffsets[index].scale,
    autoAlpha: 0,
    transformPerspective: 1500,
    transformOrigin: '50% 50%',
  });
  gsap.set(visuals, { autoAlpha: 0.5, scale: 0.94 });
  gsap.set(sweep, { autoAlpha: 0, xPercent: -34 });

  gsap
    .timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: demo,
        start: 'top 70%',
        end: 'bottom 72%',
        scrub: 0.8,
        invalidateOnRefresh: true,
      },
    })
    .to(copy, { y: 0, autoAlpha: 1 }, 0.04)
    .to(model, { y: 0, autoAlpha: 1, rotationX: 0 }, 0.1)
    .to(haze, { autoAlpha: 0.92, scale: 1.08, stagger: 0.035 }, 0)
    .to(lines, { autoAlpha: 0.34, scaleX: 1.08, stagger: 0.035 }, 0.08)
    .to(sweep, { autoAlpha: 0.58, xPercent: 60 }, 0.1)
    .to(
      cards,
      {
        y: 0,
        z: 0,
        rotationX: 0,
        rotationY: 0,
        scale: 1,
        autoAlpha: 1,
        stagger: { amount: 0.24, from: 'center' },
      },
      0.2,
    )
    .to(visuals, { autoAlpha: 1, scale: 1, stagger: { amount: 0.18, from: 'center' } }, 0.24)
    .to(sweep, { autoAlpha: 0, xPercent: 118 }, 0.64);
};

const buildDemo = (demo) => {
  const parts = getElements(demo);
  clearDemo(parts);

  if (reduceMotion.matches || globalThis.innerWidth <= 640) {
    gsap.set([parts.copy, parts.model, parts.cards, parts.visuals], { clearProps: 'all', autoAlpha: 1 });
    return;
  }

  const variant = demo.dataset.motionVariant;

  if (variant === 'stack-flip') {
    buildStackFlip(demo, parts);
    return;
  }

  if (variant === 'lens-reveal') {
    buildLensReveal(demo, parts);
    return;
  }

  buildDepthShelf(demo, parts);
};

for (const demo of demos) {
  buildDemo(demo);
}

globalThis.addEventListener('load', () => ScrollTrigger.refresh());
reduceMotion.addEventListener('change', () => globalThis.location.reload());
