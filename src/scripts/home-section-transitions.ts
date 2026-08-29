import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { registerRouteCleanup } from './route-lifecycle';

gsap.registerPlugin(ScrollTrigger);

const createSceneHandoff = ({
  outgoing,
  incoming,
  trigger,
}: {
  outgoing: Element[];
  incoming: HTMLElement;
  trigger: HTMLElement;
}) => {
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

  timeline
    .fromTo(incoming, { clipPath: 'inset(10% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)' }, 0)
    .to(outgoing, { autoAlpha: 0.28, filter: 'blur(2px)', scale: 0.985, y: -36 }, 0);

  return timeline;
};

const createKnowledgeHandoff = ({
  knowledge,
  incoming,
  trigger,
}: {
  knowledge: HTMLElement;
  incoming: HTMLElement;
  trigger: HTMLElement;
}) => {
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

  timeline.fromTo(incoming, { clipPath: 'inset(10% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)' }, 0);

  if (typographicElements.length > 0) {
    timeline.to(typographicElements, { autoAlpha: 0.28, filter: 'blur(2px)', y: -24 }, 0);
  }

  if (cards.length > 0) {
    timeline.to(
      cards,
      {
        autoAlpha: 0.42,
        xPercent: (index) => (index === 0 ? -4 : 4),
      },
      0,
    );
  }

  return timeline;
};

const initialize = () => {
  const home = document.querySelector<HTMLElement>('[data-zhome]');
  if (!(home instanceof HTMLElement)) {
    return;
  }

  if (home.dataset.sectionTransitionsReady === 'true') {
    return;
  }

  home.dataset.sectionTransitionsReady = 'true';

  const hero = home.querySelector<HTMLElement>('#hero');
  const heroCopy = hero?.querySelector<HTMLElement>('.zhome-hero__copy');
  const heroSymbol = hero?.querySelector<HTMLElement>('.zhome-hero__symbol');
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
        outgoing: [heroCopy, heroSymbol].filter((element): element is HTMLElement => Boolean(element)),
        incoming: product,
        trigger: product,
      }),
      createSceneHandoff({
        outgoing: [productArt, productActions].filter((element): element is HTMLElement => Boolean(element)),
        incoming: knowledge,
        trigger: knowledge,
      }),
      createKnowledgeHandoff({
        knowledge,
        incoming: team,
        trigger: team,
      }),
      createSceneHandoff({
        outgoing: [team],
        incoming: footer,
        trigger: footer,
      }),
    ];

    return () => {
      transitions.forEach((transition) => transition.kill());
      home.removeAttribute('data-section-transitions');
    };
  });

  registerRouteCleanup(() => {
    media.revert();
    delete home.dataset.sectionTransitionsReady;
  });
};

document.addEventListener('astro:page-load', initialize);
initialize();
