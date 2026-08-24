import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const root = document.querySelector<HTMLElement>('[data-digital-human-product]');

if (root) {
  const media = gsap.matchMedia();
  const capabilityCards = [...root.querySelectorAll<HTMLButtonElement>('[data-dh-card]')];
  const activeStatus = root.querySelector<HTMLElement>('[data-dh-active-status]');
  const activeTitle = root.querySelector<HTMLElement>('[data-dh-active-title]');
  const activeBody = root.querySelector<HTMLElement>('[data-dh-active-body]');

  media.add('(prefers-reduced-motion: no-preference)', () => {
    const hero = root.querySelectorAll<HTMLElement>('.digital-human-hero > *');
    const orbitHeading = root.querySelectorAll<HTMLElement>('.digital-human-orbit__heading > *');
    const stage = root.querySelector<HTMLElement>('[data-dh-stage]');
    const persona = root.querySelector<HTMLElement>('.digital-human-orbit__persona');
    const methodItems = root.querySelectorAll<HTMLElement>('.digital-human-method__item');

    gsap.from(hero, {
      autoAlpha: 0,
      y: 18,
      duration: 0.55,
      ease: 'power2.out',
      stagger: 0.07,
    });

    gsap.from(orbitHeading, {
      autoAlpha: 0,
      y: 18,
      duration: 0.55,
      delay: 0.1,
      ease: 'power2.out',
      stagger: 0.08,
      scrollTrigger: {
        trigger: orbitHeading[0]?.parentElement?.parentElement,
        start: 'top 88%',
        toggleActions: 'play none none reverse',
      },
    });

    if (stage) {
      gsap.from(stage, {
        autoAlpha: 0,
        y: 30,
        scale: 0.985,
        duration: 0.8,
        delay: 0.22,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: stage,
          start: 'top 86%',
          toggleActions: 'play none none reverse',
        },
      });
    }

    if (persona) {
      gsap.from(persona, {
        autoAlpha: 0,
        y: 24,
        duration: 0.8,
        delay: 0.42,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: stage,
          start: 'top 78%',
          toggleActions: 'play none none reverse',
        },
      });
    }

    if (capabilityCards.length > 0) {
      gsap.from(capabilityCards, {
        autoAlpha: 0,
        y: 16,
        duration: 0.48,
        delay: 0.5,
        ease: 'power2.out',
        stagger: 0.07,
        scrollTrigger: {
          trigger: stage,
          start: 'top 78%',
          toggleActions: 'play none none reverse',
        },
      });
    }

    if (methodItems.length > 0) {
      gsap.from(methodItems, {
        autoAlpha: 0,
        y: 18,
        duration: 0.42,
        ease: 'power2.out',
        stagger: 0.06,
        scrollTrigger: {
          trigger: methodItems[0]?.parentElement,
          start: 'top 86%',
          toggleActions: 'play none none reverse',
        },
      });
    }

    return () => {
      ScrollTrigger.getAll().forEach((trigger) => {
        if (trigger.trigger && root.contains(trigger.trigger)) {
          trigger.kill();
        }
      });
    };
  });

  const updateCapability = (card: HTMLButtonElement) => {
    const title = card.dataset.dhTitle;
    const body = card.dataset.dhBody;
    const status = card.dataset.dhStatus;

    if (!title || !body || !status || !activeTitle || !activeBody || !activeStatus) {
      return;
    }

    capabilityCards.forEach((item) => {
      const isActive = item === card;
      item.classList.toggle('is-active', isActive);
      item.setAttribute('aria-pressed', String(isActive));
    });

    activeStatus.textContent = status;
    activeTitle.textContent = title;
    activeBody.textContent = body;

    if (globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    gsap.fromTo(
      [activeStatus, activeTitle, activeBody],
      { autoAlpha: 0.25, y: 6 },
      { autoAlpha: 1, y: 0, duration: 0.28, stagger: 0.04, ease: 'power2.out' },
    );
  };

  capabilityCards.forEach((card) => {
    card.addEventListener('click', () => updateCapability(card));
  });
}
