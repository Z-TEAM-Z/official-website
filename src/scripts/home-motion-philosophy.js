import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const wordTimelines = new WeakMap();

const resolveActivePanel = (panels) => {
  const readingLine = globalThis.innerHeight * 0.52;

  const panelAtReadingLine = panels.find((panel) => {
    if (!(panel instanceof HTMLElement)) {
      return false;
    }

    const bounds = panel.getBoundingClientRect();
    return bounds.top <= readingLine && bounds.bottom >= readingLine;
  });

  if (panelAtReadingLine instanceof HTMLElement) {
    return panelAtReadingLine;
  }

  // Before the first principle reaches the reading line, keep the navigation
  // anchored to the first chapter instead of preserving a stale later state.
  return (
    panels.find((panel) => panel instanceof HTMLElement && panel.getBoundingClientRect().top > readingLine) ||
    panels[panels.length - 1]
  );
};

const animateBackgroundWord = (word, nextWord) => {
  if (!(word instanceof HTMLElement) || word.textContent === nextWord) {
    return;
  }

  wordTimelines.get(word)?.kill();

  const timeline = gsap
    .timeline({ defaults: { ease: 'power2.out' } })
    .to(word, { duration: 0.18, opacity: 0.06, overwrite: 'auto', y: 12 })
    .add(() => {
      word.textContent = nextWord;
    })
    .to(word, { duration: 0.4, opacity: 0.19, overwrite: 'auto', y: 0 });

  wordTimelines.set(word, timeline);
};

const syncPanelState = (philosophyField, panel, panels, word) => {
  if (!(philosophyField instanceof HTMLElement) || !(panel instanceof HTMLElement)) {
    return;
  }

  const nextIndex = panel.dataset.index || '';
  if (!nextIndex || philosophyField.dataset.activePhilosophyIndex === nextIndex) {
    return;
  }

  philosophyField.dataset.activePhilosophyIndex = nextIndex;

  for (const item of panels) {
    if (item instanceof HTMLElement) {
      item.classList.toggle('is-active', item === panel);
    }
  }

  const current = philosophyField.querySelector('[data-philosophy-current]');
  if (current instanceof HTMLElement) {
    current.textContent = nextIndex;
  }

  const currentLabel = philosophyField.querySelector('[data-philosophy-current-label]');
  const activeProgressLink = philosophyField.querySelector(
    `[data-philosophy-progress-index="${CSS.escape(nextIndex)}"] .philosophy-progress-label`,
  );
  if (currentLabel instanceof HTMLElement && activeProgressLink instanceof HTMLElement) {
    currentLabel.textContent = activeProgressLink.textContent || '';
  }

  const progressLinks = philosophyField.querySelectorAll('[data-philosophy-progress-index]');
  for (const link of progressLinks) {
    if (!(link instanceof HTMLAnchorElement)) {
      continue;
    }

    const isActive = link.dataset.philosophyProgressIndex === nextIndex;
    if (isActive) {
      link.setAttribute('aria-current', 'step');
    } else {
      link.removeAttribute('aria-current');
    }
  }

  // Principle data keeps its individual accents for reuse elsewhere. The homepage
  // uses one brand accent so active reading states do not fragment the deep-blue system.
  const nextAccent = '#7892ff';
  philosophyField.style.setProperty('--philosophy-accent', nextAccent);
  animateBackgroundWord(word, panel.dataset.word || 'Manifesto');
};

export const buildPhilosophyMotion = ({ philosophyField, philosophyPanels, reduceMotion }) => {
  if (!(philosophyField instanceof HTMLElement) || philosophyPanels.length === 0 || reduceMotion) {
    return;
  }

  const word = philosophyField.querySelector('[data-philosophy-word]');
  const syncActivePanel = () => {
    const activePanel = resolveActivePanel(philosophyPanels);

    if (activePanel instanceof HTMLElement) {
      syncPanelState(philosophyField, activePanel, philosophyPanels, word);
    }
  };

  ScrollTrigger.create({
    end: 'bottom top',
    invalidateOnRefresh: true,
    onEnter: syncActivePanel,
    onEnterBack: syncActivePanel,
    onRefresh: syncActivePanel,
    onUpdate: syncActivePanel,
    start: 'top bottom',
    trigger: philosophyField,
  });

  syncActivePanel();
};
