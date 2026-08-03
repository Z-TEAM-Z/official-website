import { gsap } from 'gsap';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';

gsap.registerPlugin(DrawSVGPlugin);

const DRAW_START = 0.08;
const LETTER_OVERLAP = 0.012;
const PEN_LIFT_GAP = 0.018;
const SKIP_KEYS = new Set(['Enter', ' ', 'Escape']);

const clearPageShell = (pageShell) => {
  if (pageShell) {
    gsap.set(pageShell, { clearProps: 'opacity,visibility,transform' });
  }
};

const buildStrokeDefinition = (paths, strokeName, fallbackDuration, fallbackEase) => {
  const path = paths.find((candidatePath) => candidatePath.dataset.strokeName === strokeName);

  return {
    path,
    duration: Number(path?.dataset.strokeDuration ?? fallbackDuration),
    ease: path?.dataset.strokeEase ?? fallbackEase,
  };
};

const queueStrokeDraw = (timeline, strokeDefinition, position) => {
  const { path, duration, ease } = strokeDefinition;

  if (!(path instanceof SVGPathElement)) {
    return;
  }

  timeline.to(
    path,
    {
      drawSVG: '100%',
      duration,
      ease,
    },
    position,
  );
};

export const removeHomeIntro = () => {
  const overlay = document.querySelector('[data-home-intro]');
  const pageShell = document.querySelector('.page-shell');

  document.documentElement.classList.remove('home-intro-enabled');
  overlay?.remove();
  clearPageShell(pageShell);
};

export const playHomeIntro = ({ onComplete, onReveal } = {}) => {
  const overlay = document.querySelector('[data-home-intro]');
  const pageShell = document.querySelector('.page-shell');

  if (!overlay || !pageShell) {
    onReveal?.();
    onComplete?.();
    return null;
  }

  const inkPaths = gsap.utils.toArray('.home-intro-ink-path');
  const inkStrokes = overlay.querySelector('.home-intro-ink-strokes');
  const mark = overlay.querySelector('.home-intro-mark');
  const trace = overlay.querySelector('.home-intro-signature-trace');
  const wash = overlay.querySelector('.home-intro-wash');

  const openingStroke = buildStrokeDefinition(inkPaths, 'z-stroke', 0.34, 'power1.inOut');
  const crossStroke = buildStrokeDefinition(inkPaths, 'cross-stroke', 0.08, 'power2.out');
  const connectedStrokes = [
    buildStrokeDefinition(inkPaths, 'e-stroke', 0.12, 'sine.inOut'),
    buildStrokeDefinition(inkPaths, 'a-stroke', 0.1, 'sine.inOut'),
    buildStrokeDefinition(inkPaths, 'm-stroke', 0.14, 'power1.inOut'),
  ];

  gsap.set(inkPaths, { drawSVG: '0%' });
  gsap.set(pageShell, {
    autoAlpha: 0.84,
  });
  gsap.set(mark, { autoAlpha: 1, y: 0, scale: 0.996, transformOrigin: '50% 50%' });
  gsap.set(trace, { autoAlpha: 1, scale: 1, transformOrigin: '50% 50%' });
  gsap.set(inkStrokes, { autoAlpha: 1 });
  gsap.set(wash, { autoAlpha: 0.92, scale: 1, transformOrigin: '50% 50%' });

  let completed = false;
  let revealed = false;

  const revealPage = () => {
    if (revealed) {
      return;
    }

    revealed = true;
    onReveal?.();
  };

  const handleKeydown = (event) => {
    if (SKIP_KEYS.has(event.key)) {
      skipIntro();
    }
  };
  const removeSkipListeners = () => {
    overlay.removeEventListener('pointerdown', skipIntro);
    globalThis.removeEventListener('wheel', skipIntro);
    document.removeEventListener('keydown', handleKeydown);
  };
  const completeIntro = () => {
    if (completed) {
      return;
    }

    completed = true;
    removeSkipListeners();
    revealPage();
    clearPageShell(pageShell);
    document.documentElement.classList.remove('home-intro-enabled');
    overlay.remove();
    onComplete?.();
  };
  function skipIntro() {
    timeline?.kill();
    completeIntro();
  }

  const timeline = gsap.timeline({
    defaults: { ease: 'power2.out' },
    onComplete: completeIntro,
  });

  overlay.addEventListener('pointerdown', skipIntro, { once: true });
  globalThis.addEventListener('wheel', skipIntro, { once: true, passive: true });
  document.addEventListener('keydown', handleKeydown);

  timeline
    .addLabel('signature', DRAW_START)
    .to(wash, { autoAlpha: 0.86, scale: 1.01, duration: 0.9, ease: 'sine.inOut' }, 0)
    .to(mark, { y: -1, scale: 1.002, duration: 0.9, ease: 'sine.inOut' }, 0);

  let writingPosition = DRAW_START;
  queueStrokeDraw(timeline, openingStroke, writingPosition);
  writingPosition += openingStroke.duration + PEN_LIFT_GAP;

  queueStrokeDraw(timeline, crossStroke, writingPosition);
  writingPosition += crossStroke.duration + PEN_LIFT_GAP;

  for (const [index, stroke] of connectedStrokes.entries()) {
    queueStrokeDraw(timeline, stroke, writingPosition);
    writingPosition += stroke.duration - (index === connectedStrokes.length - 1 ? 0 : LETTER_OVERLAP);
  }

  const revealAt = Math.max(0.5, writingPosition - 0.16);
  const fadeAt = writingPosition + 0.04;

  timeline
    .addLabel('hero-reveal', revealAt)
    .add(revealPage, 'hero-reveal')
    .to(
      pageShell,
      {
        autoAlpha: 1,
        duration: 0.28,
        ease: 'power3.out',
      },
      'hero-reveal',
    )
    .addLabel('signature-exit', fadeAt)
    .to(
      mark,
      {
        y: -5,
        scale: 1.008,
        autoAlpha: 0,
        duration: 0.28,
        ease: 'power2.out',
      },
      'signature-exit',
    )
    .to(wash, { autoAlpha: 0, scale: 1.024, duration: 0.28, ease: 'power2.out' }, 'signature-exit')
    .to(overlay, { autoAlpha: 0, duration: 0.28, ease: 'power2.out' }, 'signature-exit');

  return timeline;
};
