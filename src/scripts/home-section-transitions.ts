import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const home = document.querySelector<HTMLElement>('[data-zhome]');

const createSceneHandoff = ({ outgoing, trigger }: { outgoing: Element[]; trigger: HTMLElement }) => {
  const timeline = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger,
      start: 'top bottom',
      end: 'top 30%',
      invalidateOnRefresh: true,
      scrub: 0.8,
    },
  });

  timeline.to(outgoing, { autoAlpha: 0.28, filter: 'blur(2px)', scale: 0.985, y: -36 }, 0);

  return timeline;
};

const createKnowledgeHandoff = ({ knowledge, trigger }: { knowledge: HTMLElement; trigger: HTMLElement }) => {
  const title = knowledge.querySelector<HTMLElement>('[data-knowledge-title]');
  const index = knowledge.querySelector<HTMLElement>('[data-knowledge-index]');
  const words = [...knowledge.querySelectorAll<HTMLElement>('[data-knowledge-word]')];
  const cards = [...knowledge.querySelectorAll<HTMLElement>('[data-knowledge-card-slot]')];
  const typographicElements = [title, index, ...words].filter((element): element is HTMLElement => Boolean(element));

  const timeline = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger,
      start: 'top bottom',
      end: 'top 30%',
      invalidateOnRefresh: true,
      scrub: 0.8,
    },
  });

  if (typographicElements.length > 0) {
    timeline.to(typographicElements, { autoAlpha: 0.28, filter: 'blur(2px)', y: -24 }, 0);
  }

  if (cards.length > 0) {
    timeline.to(
      cards,
      {
        autoAlpha: 0.42,
      },
      0,
    );
  }

  return timeline;
};

const initialize = () => {
  if (!(home instanceof HTMLElement)) {
    return;
  }

  const hero = home.querySelector<HTMLElement>('#hero');
  const heroCopy = hero?.querySelector<HTMLElement>('.zhome-hero__copy');
  const product = home.querySelector<HTMLElement>('[data-product-section]');
  const productArt = product?.querySelector<HTMLElement>('.digital-human-hero__art');
  const productActions = product?.querySelector<HTMLElement>('.digital-human-hero__actions');
  const knowledge = home.querySelector<HTMLElement>('[data-knowledge-motion]');
  const team = home.querySelector<HTMLElement>('[data-avatar-loop]');
  const footer = home.querySelector<HTMLElement>('.site-footer');

  if (!hero || !product || !knowledge || !team || !footer) {
    return;
  }

  const media = gsap.matchMedia();

  media.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
    home.dataset.sectionTransitions = 'enabled';

    const transitions = [
      createSceneHandoff({
        // Keep the hero symbol at full clarity while the product scene enters.
        // The symbol is the persistent brand anchor users return to when scrolling upward.
        outgoing: [heroCopy].filter((element): element is HTMLElement => Boolean(element)),
        trigger: product,
      }),
      createSceneHandoff({
        outgoing: [productArt, productActions].filter((element): element is HTMLElement => Boolean(element)),
        trigger: knowledge,
      }),
      createKnowledgeHandoff({
        knowledge,
        trigger: team,
      }),
      createSceneHandoff({
        outgoing: [team],
        trigger: footer,
      }),
    ];

    return () => {
      transitions.forEach((transition) => transition.kill());
      home.removeAttribute('data-section-transitions');
    };
  });
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initialize, { once: true });
} else {
  initialize();
}
