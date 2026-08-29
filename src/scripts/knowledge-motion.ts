import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { setupKnowledgeNavigation } from './knowledge-navigation.ts';
import { registerRouteCleanup } from './route-lifecycle';
gsap.registerPlugin(ScrollTrigger);
const cardOrigins = [
  { xPercent: -72, yPercent: 0 },
  { xPercent: 72, yPercent: 0 },
];
const cardStart = 0.1;
const cardStagger = 0.105;
const cardDuration = 0.25;
const dividerDuration = 0.66;
const postSettleHoldDuration = 0.24;
const gridReadyTime = cardStart + (cardOrigins.length - 1) * cardStagger + cardDuration;
const timelineEndTime = Math.max(cardStart + dividerDuration, gridReadyTime + postSettleHoldDuration);
const settledTriggerProgress = gridReadyTime / timelineEndTime;

const setupMobileCardFocus = (root: HTMLElement) => {
  const cards = [...root.querySelectorAll<HTMLElement>('.fkm-card')];
  if (cards.length === 0 || !('IntersectionObserver' in globalThis)) {
    return () => undefined;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const card = entry.target as HTMLElement;
        card.classList.toggle('is-in-view', entry.isIntersecting && entry.intersectionRatio >= 0.99);
      });
    },
    {
      threshold: [0, 0.99, 1],
    },
  );

  cards.forEach((card) => observer.observe(card));

  return () => {
    observer.disconnect();
    cards.forEach((card) => card.classList.remove('is-in-view'));
  };
};

const enhance = (root: HTMLElement) => {
  const stage = root.querySelector<HTMLElement>('[data-knowledge-stage]');
  const grid = root.querySelector<HTMLElement>('[data-knowledge-grid]');
  const title = root.querySelector<HTMLElement>('[data-knowledge-title]');
  const indexLabel = root.querySelector<HTMLElement>('[data-knowledge-index]') ?? title;
  const cards = [...root.querySelectorAll<HTMLElement>('[data-knowledge-card-slot]')];
  const words = [...root.querySelectorAll<HTMLElement>('[data-knowledge-word]')];
  if (!stage || !grid || !indexLabel || !title || cards.length !== cardOrigins.length) {
    return () => undefined;
  }

  root.classList.add('is-enhanced');
  grid.inert = true;
  grid.setAttribute('aria-hidden', 'true');
  root.style.setProperty('--km-divider-progress', '0');
  gsap.set(words, {
    xPercent: (index) => (index === 0 ? -128 : 128),
  });
  gsap.set(cards, {
    autoAlpha: 0,
    rotate: (index) => (index < 3 ? -2.2 : 2.2),
    scale: 0.94,
    transformOrigin: '50% 50%',
    xPercent: (index) => cardOrigins[index].xPercent,
    yPercent: (index) => cardOrigins[index].yPercent,
  });
  const sharedTitleLabel = indexLabel === title;
  gsap.set(indexLabel, { opacity: 0 });
  if (!sharedTitleLabel) {
    gsap.set(title, { autoAlpha: 0, y: 12 });
  }
  const labelRevealTween = gsap.to(indexLabel, {
    opacity: 1,
    duration: 0.5,
    ease: 'power2.out',
    paused: true,
  });
  const titleRevealTween = sharedTitleLabel
    ? undefined
    : gsap.to(title, {
        autoAlpha: 1,
        duration: 0.56,
        ease: 'power3.out',
        paused: true,
        y: 0,
      });
  const divider = { progress: 0 };
  let settled = false;
  let labelRevealed = false;
  let titleRevealed = false;
  const revealLabel = () => {
    if (labelRevealed) {
      return;
    }
    labelRevealed = true;
    labelRevealTween.play();
  };
  const hideLabel = () => {
    if (!labelRevealed) {
      return;
    }
    labelRevealed = false;
    labelRevealTween.reverse();
  };
  const revealTitle = () => {
    if (titleRevealed) {
      return;
    }
    titleRevealed = true;
    titleRevealTween?.play();
  };
  const hideTitle = () => {
    if (!titleRevealed) {
      return;
    }
    titleRevealed = false;
    titleRevealTween?.reverse();
  };
  const updateStatus = (progress: number) => {
    const nextSettled = progress >= settledTriggerProgress;
    if (nextSettled !== settled) {
      settled = nextSettled;
      root.classList.toggle('is-settled', settled);
      grid.inert = !settled;
      if (settled) {
        grid.removeAttribute('aria-hidden');
        revealLabel();
        revealTitle();
      } else {
        grid.setAttribute('aria-hidden', 'true');
        hideLabel();
        hideTitle();
      }
    }
  };
  // The background title completes its approach just as the pinned card sequence begins.
  const wordTimeline = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      end: 'top top',
      invalidateOnRefresh: true,
      scrub: 0.7,
      start: 'top 50%',
      trigger: root,
    },
  });
  wordTimeline.to(
    words,
    {
      duration: 1,
      xPercent: 0,
    },
    0,
  );
  const timeline = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      anticipatePin: 1,
      end: () => `+=${Math.round(globalThis.innerHeight * 2.8)}`,
      invalidateOnRefresh: true,
      onUpdate: (trigger) => updateStatus(trigger.progress),
      onScrubComplete: (trigger) => {
        updateStatus(trigger.progress);
      },
      pin: stage,
      scrub: 0.9,
      start: 'top top',
      trigger: root,
    },
  });

  timeline.to(
    divider,
    {
      duration: dividerDuration,
      onUpdate: () => root.style.setProperty('--km-divider-progress', divider.progress.toFixed(4)),
      progress: 1,
    },
    cardStart,
  );

  cards.forEach((card, index) => {
    timeline.to(
      card,
      {
        autoAlpha: 1,
        duration: cardDuration,
        rotate: 0,
        scale: 1,
        xPercent: 0,
        yPercent: 0,
      },
      cardStart + index * cardStagger,
    );
  });

  // Keep the completed grid pinned before the following module takes over.
  timeline
    .addLabel('grid-ready', gridReadyTime)
    .to(divider, { duration: postSettleHoldDuration, progress: 1 }, 'grid-ready');

  const disposeNavigation = setupKnowledgeNavigation({ cards, root, settledTriggerProgress, timeline, updateStatus });

  updateStatus(0);
  ScrollTrigger.refresh();

  return () => {
    disposeNavigation();
    wordTimeline.scrollTrigger?.kill();
    wordTimeline.kill();
    timeline.scrollTrigger?.kill();
    timeline.kill();
    labelRevealTween?.kill();
    titleRevealTween?.kill();
    grid.inert = false;
    grid.removeAttribute('aria-hidden');
    root.classList.remove('is-enhanced', 'is-navigation-arriving', 'is-settled');
    root.removeAttribute('style');
    gsap.set(cards, { clearProps: 'all' });
    gsap.set(indexLabel, { clearProps: 'all' });
    gsap.set(title, { clearProps: 'all' });
  };
};

const initialize = () => {
  for (const root of document.querySelectorAll<HTMLElement>('[data-knowledge-motion]')) {
    if (root.dataset.knowledgeLifecycleReady === 'true') {
      continue;
    }

    root.dataset.knowledgeLifecycleReady = 'true';
    const media = gsap.matchMedia();
    media.add(
      {
        desktop: '(min-width: 821px)',
        reduceMotion: '(prefers-reduced-motion: reduce)',
      },
      (context) => {
        const { conditions } = context;
        const { desktop, reduceMotion } = conditions ?? {};
        if (!desktop || reduceMotion) {
          root.classList.add('is-static');
          const disposeMobileCardFocus = !desktop && !reduceMotion ? setupMobileCardFocus(root) : () => undefined;
          return () => {
            disposeMobileCardFocus();
            root.classList.remove('is-static');
          };
        }
        return enhance(root);
      },
    );

    registerRouteCleanup(() => {
      media.revert();
      delete root.dataset.knowledgeLifecycleReady;
    });
  }
};

document.addEventListener('astro:page-load', initialize);
initialize();
