import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { registerRouteCleanup } from './route-lifecycle';

gsap.registerPlugin(ScrollTrigger);

const selector = '[data-scroll-float]';

function splitGraphemes(value: string): string[] {
  const { Segmenter } = Intl;
  if (Segmenter) {
    const segmenter = new Segmenter(undefined, { granularity: 'grapheme' });
    return [...segmenter.segment(value)].map(({ segment }) => segment);
  }

  return Array.from(value);
}

function prepareElement(element: HTMLElement): HTMLElement[] {
  if (element.dataset.scrollFloatReady === 'true') {
    return [...element.querySelectorAll<HTMLElement>('.scroll-float-char')];
  }

  const text = (element.textContent ?? '').trim();
  const characters = splitGraphemes(text);
  if (characters.length === 0) {
    return [];
  }

  element.setAttribute('aria-label', text);
  const fragment = document.createDocumentFragment();
  characters.forEach((character) => {
    const span = document.createElement('span');
    span.className = 'scroll-float-char';
    span.setAttribute('aria-hidden', 'true');
    span.textContent = character === ' ' ? '\u00a0' : character;
    fragment.append(span);
  });
  element.replaceChildren(fragment);
  element.dataset.scrollFloatReady = 'true';

  return [...element.querySelectorAll<HTMLElement>('.scroll-float-char')];
}

function initScrollFloat(): () => void {
  const reducedMotion = globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const animations: gsap.core.Tween[] = [];

  document.querySelectorAll<HTMLElement>(selector).forEach((element) => {
    // News/course cards have their own entrance timeline; keep ScrollFloat on section labels only.
    if (element.closest('[data-knowledge-card-slot], .fkm-card')) {
      return;
    }

    const characters = prepareElement(element);
    if (characters.length === 0 || element.dataset.scrollFloatAnimated === 'true') {
      return;
    }

    element.dataset.scrollFloatAnimated = 'true';

    if (reducedMotion) {
      gsap.set(characters, { clearProps: 'all' });
      return;
    }

    gsap.set(characters, {
      opacity: 0.14,
      y: 18,
      rotateX: -72,
      filter: 'blur(3px)',
      transformOrigin: '50% 100%',
    });

    animations.push(
      gsap.to(characters, {
        opacity: 1,
        y: 0,
        rotateX: 0,
        filter: 'blur(0px)',
        duration: 0.9,
        ease: 'power3.out',
        stagger: { each: 0.035, from: 'start' },
        scrollTrigger: {
          trigger: element,
          start: 'top 88%',
          end: 'top 62%',
          scrub: 0.85,
          invalidateOnRefresh: true,
        },
      }),
    );
  });

  return () => {
    animations.forEach((animation) => {
      animation.scrollTrigger?.kill();
      animation.kill();
    });
  };
}

function boot(): void {
  registerRouteCleanup(initScrollFloat());
  ScrollTrigger.refresh();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}

document.addEventListener('astro:page-load', boot);
