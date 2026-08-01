import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const panels = gsap.utils.toArray('[data-manifesto-panel]');
const word = document.querySelector('[data-backdrop-word]');
const warmHalo = document.querySelector('[data-halo="warm"]');
const coolHalo = document.querySelector('[data-halo="cool"]');
const whiteHalo = document.querySelector('[data-halo="white"]');

const activatePanel = (panel) => {
  if (!(panel instanceof HTMLElement)) {
    return;
  }

  for (const item of panels) {
    item.classList.toggle('is-active', item === panel);
  }

  const nextWord = panel.dataset.word || '';
  const nextAccent = panel.dataset.accent || '#dd9c74';
  const index = Number(panel.dataset.index || '0');

  document.documentElement.style.setProperty('--manifesto-accent', nextAccent);

  if (word) {
    gsap
      .timeline({ defaults: { ease: 'expo.out' } })
      .to(word, { y: 28, opacity: 0.06, duration: 0.26 })
      .add(() => {
        word.textContent = nextWord;
      })
      .to(word, { y: 0, opacity: 0.2, duration: 0.52 });
  }

  gsap.to(warmHalo, {
    x: index % 2 === 0 ? -20 : 28,
    y: index * -8,
    scale: 1 + index * 0.04,
    duration: 0.9,
    ease: 'expo.out',
    overwrite: 'auto',
  });

  gsap.to(coolHalo, {
    x: index % 2 === 0 ? 24 : -18,
    y: index * 10,
    scale: 0.94 + index * 0.03,
    duration: 0.9,
    ease: 'expo.out',
    overwrite: 'auto',
  });

  gsap.to(whiteHalo, {
    y: index * 12,
    scale: 1.02 + index * 0.02,
    duration: 0.9,
    ease: 'expo.out',
    overwrite: 'auto',
  });
};

for (const panel of panels) {
  ScrollTrigger.create({
    trigger: panel,
    start: 'top center',
    end: 'bottom center',
    onEnter: () => activatePanel(panel),
    onEnterBack: () => activatePanel(panel),
  });
}

if (panels[0]) {
  activatePanel(panels[0]);
}
