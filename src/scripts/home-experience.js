import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { registerRouteCleanup } from './route-lifecycle.ts';
import { setupHomeHeroField } from './home-hero-field.ts';
import { setupHomeMobileSectionNavigation } from './home-mobile-section-navigation.js';
import { initializeHomePhilosophySmoke } from './home-philosophy-smoke.ts';
import { createShapeBlur } from './shape-blur-reveal.js';

gsap.registerPlugin(ScrollTrigger);

const initializeHomeExperience = () => {
  const page = document.querySelector('[data-zhome]');
  if (!(page instanceof HTMLElement) || page.dataset.homeExperienceReady === 'true') {
    return;
  }

  page.dataset.homeExperienceReady = 'true';
  const reduceMotion = globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTransitionLab = page.matches('[data-z-transition-lab]');
  const nav = page.querySelector('[data-zhome-nav]');
  const hero = page.querySelector('.zhome-hero');
  const heroCanvas = page.querySelector('[data-hero-field]');
  const heroSymbol = page.querySelector('[data-hero-symbol]');
  const productSection = page.querySelector('[data-product-section]');
  const productStage = page.querySelector('[data-product-stage]');
  const productSteps = gsap.utils.toArray('[data-product-step]', page);
  const productClosing = page.querySelector('[data-product-closing]');
  const principles = gsap.utils.toArray('[data-principle]', page);
  const media = gsap.matchMedia();
  const triggers = [];
  const animations = [];
  const shapeBlurCleanups = [];

  const createTrigger = (options) => {
    const trigger = ScrollTrigger.create(options);
    triggers.push(trigger);
    return trigger;
  };

  page.classList.add('is-motion-ready');
  const philosophySmokeCleanup = initializeHomePhilosophySmoke(page);

  const setNavState = () => {
    if (nav instanceof HTMLElement) {
      nav.classList.toggle('is-scrolled', globalThis.scrollY > 24);
    }
  };

  setNavState();
  globalThis.addEventListener('scroll', setNavState, { passive: true });

  for (const link of page.querySelectorAll('[data-nav-section]')) {
    if (!(link instanceof HTMLAnchorElement)) {
      continue;
    }

    const sectionId = link.dataset.navSection;
    const section = sectionId ? page.querySelector(`#${sectionId}`) : null;
    if (!(section instanceof HTMLElement)) {
      continue;
    }

    createTrigger({
      trigger: section,
      start: 'top 48%',
      end: 'bottom 48%',
      onToggle: ({ isActive }) => link.classList.toggle('is-active', isActive),
    });
  }

  const mobileCleanup = setupHomeMobileSectionNavigation();
  const heroCleanup = setupHomeHeroField(heroCanvas, reduceMotion);

  const setProductStepState = (activeIndex) => {
    productSteps.forEach((step, index) => {
      if (!(step instanceof HTMLElement)) {
        return;
      }

      let state = 'upcoming';
      if (index === activeIndex) {
        state = 'active';
      } else if (index < activeIndex) {
        state = 'past';
      }
      step.dataset.productState = state;
      if (state === 'active') {
        step.setAttribute('aria-current', 'step');
      } else {
        step.removeAttribute('aria-current');
      }
    });
  };

  const resolveProductStep = (progress) =>
    Math.min(productSteps.length - 1, Math.floor(progress * productSteps.length));

  if (productSteps.length > 0) {
    setProductStepState(0);
  }

  if (!reduceMotion && !isTransitionLab) {
    animations.push(
      gsap.from('[data-hero-reveal]', {
        autoAlpha: 0,
        delay: 0.12,
        duration: 1.05,
        ease: 'power3.out',
        stagger: 0.12,
        y: 34,
      }),
    );

    animations.push(
      gsap.from(heroSymbol, {
        autoAlpha: 0,
        delay: 0.08,
        duration: 1.45,
        ease: 'power3.out',
        scale: 0.92,
        x: 54,
      }),
    );

    if (hero instanceof HTMLElement && heroSymbol instanceof HTMLElement) {
      animations.push(
        gsap.to(heroSymbol, {
          ease: 'none',
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.8,
          },
          yPercent: 12,
        }),
      );
    }
  }

  media.add('(min-width: 681px)', () => {
    if (
      reduceMotion ||
      isTransitionLab ||
      !(productSection instanceof HTMLElement) ||
      !(productStage instanceof HTMLElement)
    ) {
      return;
    }

    const productTimeline = gsap.timeline({
      scrollTrigger: {
        trigger: productSection,
        start: 'top 70%',
        end: 'bottom 35%',
        scrub: 0.85,
      },
    });

    productTimeline
      .from('.zhome-product__intro > *', { autoAlpha: 0, ease: 'power2.out', stagger: 0.08, y: 42 }, 0)
      .from('.zhome-product__trace', { ease: 'power2.out', scaleX: 0, transformOrigin: 'left center' }, 0.12)
      .from(productSteps, { autoAlpha: 0, ease: 'power2.out', stagger: 0.13, y: 34 }, 0.2)
      .from('.zhome-product__portrait', { autoAlpha: 0, ease: 'power2.out', scale: 0.94, xPercent: 6 }, 0.34)
      .from(productClosing, { autoAlpha: 0, ease: 'power2.out', y: 24 }, 0.44)
      .to('.zhome-product__portrait', { ease: 'none', yPercent: -3 }, 0.6);

    createTrigger({
      id: 'home-product-step-state',
      trigger: productSection,
      start: 'top 70%',
      end: 'bottom 35%',
      invalidateOnRefresh: true,
      onUpdate: ({ progress }) => setProductStepState(resolveProductStep(progress)),
      onLeave: () => setProductStepState(productSteps.length - 1),
      onLeaveBack: () => setProductStepState(0),
    });
  });

  media.add('(max-width: 680px)', () => {
    if (reduceMotion || !(productSection instanceof HTMLElement) || productSteps.length === 0) {
      return;
    }

    createTrigger({
      id: 'home-product-step-state-mobile',
      trigger: productSection,
      start: 'top 80%',
      end: 'bottom 20%',
      invalidateOnRefresh: true,
      onUpdate: ({ progress }) => setProductStepState(resolveProductStep(progress)),
      onLeave: () => setProductStepState(productSteps.length - 1),
      onLeaveBack: () => setProductStepState(0),
    });
  });

  principles.forEach((item, index) => {
    if (!(item instanceof HTMLElement)) {
      return;
    }

    const canvas = item.querySelector('[data-shape-blur]');
    if (canvas instanceof HTMLCanvasElement) {
      shapeBlurCleanups.push(createShapeBlur(canvas, item));
    }

    if (reduceMotion) {
      item.classList.add('is-visible');
      return;
    }

    let revealX = 18;
    if (index === 1) {
      revealX = 77;
    } else if (index === 2) {
      revealX = 32;
    }

    const reveal = {
      progress: 0,
      x: revealX,
      y: index === 2 ? 70 : 26,
    };

    createTrigger({
      trigger: item,
      start: 'top 82%',
      once: true,
      onEnter: () => {
        item.classList.add('is-visible');
        animations.push(
          gsap.to(reveal, {
            duration: 1.35,
            ease: 'power3.out',
            progress: 1,
            onUpdate: () => {
              item.style.setProperty('--shape-reveal-progress', `${reveal.progress}`);
              item.style.setProperty('--shape-reveal-size', `${reveal.progress * 170}%`);
              item.style.setProperty('--shape-reveal-x', `${reveal.x}%`);
              item.style.setProperty('--shape-reveal-y', `${reveal.y}%`);
            },
          }),
        );
      },
    });
  });

  const refreshTimer = globalThis.setTimeout(() => ScrollTrigger.refresh(), 120);
  registerRouteCleanup(() => {
    globalThis.clearTimeout(refreshTimer);
    globalThis.removeEventListener('scroll', setNavState);
    mobileCleanup?.();
    heroCleanup?.();
    philosophySmokeCleanup?.();
    shapeBlurCleanups.forEach((cleanup) => cleanup());
    media.revert();
    animations.forEach((animation) => {
      animation.scrollTrigger?.kill();
      animation.kill();
    });
    triggers.forEach((trigger) => trigger.kill());
    gsap.killTweensOf(page.querySelectorAll('*'));
    page.classList.remove('is-motion-ready');
    delete page.dataset.homeExperienceReady;
  });
};

document.addEventListener('astro:page-load', initializeHomeExperience);
initializeHomeExperience();
