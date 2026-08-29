import { ScrollTrigger } from 'gsap/ScrollTrigger';

const mobileSectionHashes = new Set(['#product', '#team-field']);

export const setupHomeMobileSectionNavigation = () => {
  let anchorAlignmentFrame = 0;
  let anchorAlignmentTimer = 0;

  const alignSection = (hash) => {
    if (!globalThis.matchMedia('(max-width: 820px)').matches || !mobileSectionHashes.has(hash)) {
      return;
    }

    const target = document.getElementById(hash.slice(1));
    if (!(target instanceof HTMLElement)) {
      return;
    }

    ScrollTrigger.refresh();
    const root = document.documentElement;
    const previousScrollBehavior = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    globalThis.scrollTo({ top: globalThis.scrollY + target.getBoundingClientRect().top, behavior: 'auto' });
    root.style.scrollBehavior = previousScrollBehavior;
    ScrollTrigger.update();
  };

  const scheduleAlignment = (hash) => {
    globalThis.cancelAnimationFrame(anchorAlignmentFrame);
    globalThis.clearTimeout(anchorAlignmentTimer);
    anchorAlignmentFrame = globalThis.requestAnimationFrame(() => {
      alignSection(hash);
      anchorAlignmentTimer = globalThis.setTimeout(() => alignSection(hash), 160);
    });
  };

  const handleNavigation = (event) => {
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

    const link = event.currentTarget;
    if (!(link instanceof HTMLAnchorElement)) {
      return;
    }

    const url = new URL(link.href, globalThis.location.href);
    if (
      url.origin !== globalThis.location.origin ||
      url.pathname !== globalThis.location.pathname ||
      !mobileSectionHashes.has(url.hash)
    ) {
      return;
    }

    event.preventDefault();
    if (globalThis.location.hash !== url.hash) {
      globalThis.history.pushState(null, '', url.hash);
    }
    scheduleAlignment(url.hash);
  };

  document.querySelectorAll('.mobile-site-nav a').forEach((link) => {
    link.addEventListener('click', handleNavigation);
  });

  const handleHash = () => scheduleAlignment(globalThis.location.hash);
  globalThis.addEventListener('hashchange', handleHash);
  globalThis.addEventListener('popstate', handleHash);
  if (document.readyState === 'complete') {
    handleHash();
  } else {
    globalThis.addEventListener('load', handleHash, { once: true });
  }

  return () => {
    globalThis.cancelAnimationFrame(anchorAlignmentFrame);
    globalThis.clearTimeout(anchorAlignmentTimer);
    document.querySelectorAll('.mobile-site-nav a').forEach((link) => {
      link.removeEventListener('click', handleNavigation);
    });
    globalThis.removeEventListener('hashchange', handleHash);
    globalThis.removeEventListener('popstate', handleHash);
    globalThis.removeEventListener('load', handleHash);
  };
};
