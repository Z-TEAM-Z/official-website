import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

interface KnowledgeNavigationOptions {
  cards: HTMLElement[];
  root: HTMLElement;
  settledTriggerProgress: number;
  timeline: gsap.core.Timeline;
  updateStatus: (progress: number) => void;
}

export const setupKnowledgeNavigation = ({
  cards,
  root,
  settledTriggerProgress,
  timeline,
  updateStatus,
}: KnowledgeNavigationOptions) => {
  let navigationArrivalTween: gsap.core.Tween | undefined;

  const revealNavigationArrival = (): void => {
    navigationArrivalTween?.kill();
    root.classList.add('is-navigation-arriving');
    gsap.set(cards, { '--km-navigation-arrival-opacity': 0 });
    navigationArrivalTween = gsap.to(cards, {
      '--km-navigation-arrival-opacity': 1,
      duration: 0.52,
      ease: 'power2.out',
      onComplete: () => {
        root.classList.remove('is-navigation-arriving');
        gsap.set(cards, { clearProps: '--km-navigation-arrival-opacity' });
      },
      stagger: 0.055,
    });
  };

  const fastForwardToGrid = (attempt = 0, reveal = false): void => {
    ScrollTrigger.refresh();
    const trigger = timeline.scrollTrigger;

    if (!trigger || trigger.end <= trigger.start) {
      if (attempt < 12) {
        globalThis.setTimeout(() => fastForwardToGrid(attempt + 1, reveal), 50);
      }
      return;
    }

    // Land slightly inside the completed state so scroll rounding cannot hide the final card.
    const targetProgress = Math.min(settledTriggerProgress + 0.012, 1);
    const targetScroll = trigger.start + (trigger.end - trigger.start) * targetProgress;
    globalThis.scrollTo({ top: targetScroll, behavior: 'auto' });
    timeline.progress(targetProgress);
    updateStatus(targetProgress);
    ScrollTrigger.update();
    if (reveal) {
      globalThis.requestAnimationFrame(revealNavigationArrival);
    }
  };

  const hasKnowledgeHash = () => Boolean(root.id) && globalThis.location.hash === `#${root.id}`;
  const scheduleFastForward = (reveal = false) => {
    globalThis.requestAnimationFrame(() => {
      globalThis.requestAnimationFrame(() => fastForwardToGrid(0, reveal));
    });
  };

  const knowledgeNavLinks = root.id
    ? [...document.querySelectorAll<HTMLAnchorElement>('[data-nav-section="knowledge"]')].filter(
        (link) => new URL(link.href, globalThis.location.href).hash === `#${root.id}`,
      )
    : [];
  const handleKnowledgeNavigation = (event: MouseEvent) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    event.preventDefault();
    if (!hasKnowledgeHash()) {
      globalThis.history.pushState(null, '', `#${root.id}`);
    }
    scheduleFastForward(true);
  };
  const handleHashChange = () => {
    if (hasKnowledgeHash()) {
      scheduleFastForward();
    }
  };
  const handleInitialHash = () => {
    if (hasKnowledgeHash()) {
      globalThis.setTimeout(scheduleFastForward, 0);
    }
  };

  knowledgeNavLinks.forEach((link) => link.addEventListener('click', handleKnowledgeNavigation));
  globalThis.addEventListener('hashchange', handleHashChange);
  if (document.readyState === 'complete') {
    handleInitialHash();
  } else {
    globalThis.addEventListener('load', handleInitialHash, { once: true });
  }

  return () => {
    knowledgeNavLinks.forEach((link) => link.removeEventListener('click', handleKnowledgeNavigation));
    globalThis.removeEventListener('hashchange', handleHashChange);
    globalThis.removeEventListener('load', handleInitialHash);
    navigationArrivalTween?.kill();
  };
};
