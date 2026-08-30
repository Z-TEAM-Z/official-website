const activeRoots = new Map<HTMLElement, () => void>();

const enhanceRoot = (root: HTMLElement): (() => void) => {
  const cards = [...root.querySelectorAll<HTMLElement>('.fkm-card')];
  if (cards.length === 0 || !('IntersectionObserver' in globalThis)) {
    return () => undefined;
  }

  const reduceMotion = globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) {
    cards.forEach((card) => card.classList.add('is-visible'));
    return () => cards.forEach((card) => card.classList.remove('is-visible'));
  }

  root.classList.add('is-fade-ready');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const card = entry.target as HTMLElement;
        card.classList.toggle('is-visible', entry.isIntersecting && entry.intersectionRatio >= 0.2);
      });
    },
    {
      threshold: [0, 0.2, 0.8],
    },
  );

  cards.forEach((card) => observer.observe(card));

  return () => {
    observer.disconnect();
    root.classList.remove('is-fade-ready');
    cards.forEach((card) => card.classList.remove('is-visible'));
  };
};

const initialize = () => {
  document.querySelectorAll<HTMLElement>('[data-knowledge-motion]').forEach((root) => {
    if (activeRoots.has(root)) {
      return;
    }

    const dispose = enhanceRoot(root);
    activeRoots.set(root, dispose);
  });
};

const cleanup = () => {
  activeRoots.forEach((dispose, root) => {
    dispose();
    activeRoots.delete(root);
  });
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initialize, { once: true });
} else {
  initialize();
}

document.addEventListener('astro:page-load', initialize);
document.addEventListener('astro:before-swap', cleanup);
globalThis.addEventListener('pagehide', cleanup, { once: true });
