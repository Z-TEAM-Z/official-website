import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const field = document.querySelector('[data-team-field]');
const system = document.querySelector('[data-team-system]');
const copy = document.querySelector('[data-team-copy]');
const reduceMotion = globalThis.matchMedia('(prefers-reduced-motion: reduce)');
const desktop = globalThis.matchMedia('(min-width: 1081px)');

const setupReducedMotion = () => {
  if (!field || !system || !copy) {
    return;
  }

  const visibleTargets = [
    copy,
    system.querySelector('.system-core'),
    ...gsap.utils.toArray(system.querySelectorAll('.member-node, .capability-node, .team-thread-lines path')),
  ].filter(Boolean);

  gsap.set(visibleTargets, {
    clearProps: 'all',
    autoAlpha: 1,
  });
};

const setupFieldReveal = () => {
  if (!field || !system || !copy || reduceMotion.matches) {
    return;
  }

  const eyebrow = copy.querySelector('.team-eyebrow');
  const title = copy.querySelector('h1');
  const intro = copy.querySelector('p:not(.team-eyebrow)');
  const core = system.querySelector('.system-core');
  const signature = system.querySelector('.team-signature');
  const members = gsap.utils.toArray(system.querySelectorAll('.member-node'));
  const orbs = gsap.utils.toArray(system.querySelectorAll('.member-orb'));
  const capabilities = gsap.utils.toArray(system.querySelectorAll('.capability-node'));
  const lines = gsap.utils.toArray(system.querySelectorAll('.team-thread-lines path'));
  const mists = gsap.utils.toArray(document.querySelectorAll('.mist'));

  gsap.set([eyebrow, title, intro], { y: 36, autoAlpha: 0 });
  gsap.set(system, { autoAlpha: 0 });
  gsap.set(core, { autoAlpha: 0, scale: 0.8, rotation: -5 });
  gsap.set(capabilities, { autoAlpha: 0, scale: 0.86, y: 24 });
  gsap.set(lines, { autoAlpha: 0, strokeDashoffset: 80 });
  gsap.set(signature, { autoAlpha: 0, scale: 0.94 });
  gsap.set(members, {
    autoAlpha: 0,
    scale: 0.62,
    x: (index) => [-180, -70, 110, 170, 40, -140][index],
    y: (index) => [80, -140, -90, 110, 150, 130][index],
    rotation: (index) => [-11, 8, -7, 10, -5, 6][index],
    filter: 'blur(10px)',
  });
  gsap.set(orbs, { transformOrigin: '50% 50%' });

  gsap
    .timeline({ defaults: { ease: 'power3.out' } })
    .to(eyebrow, { y: 0, autoAlpha: 1, duration: 0.72 }, 0.08)
    .to(title, { y: 0, autoAlpha: 1, duration: 0.9 }, 0.18)
    .to(intro, { y: 0, autoAlpha: 1, duration: 0.8 }, 0.34);

  gsap
    .timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: field,
        start: 'top top',
        end: '62% top',
        scrub: 0.85,
        invalidateOnRefresh: true,
      },
    })
    .to(copy, { autoAlpha: 0.08, y: -112 }, 0.08)
    .to(system, { autoAlpha: 1 }, 0.16)
    .to(core, { autoAlpha: 1, scale: 1, rotation: 0 }, 0.2)
    .to(capabilities, { autoAlpha: 1, scale: 1, y: 0, stagger: 0.025 }, 0.34)
    .to(members, { autoAlpha: 1, scale: 1, x: 0, y: 0, rotation: 0, filter: 'blur(0px)', stagger: 0.035 }, 0.42)
    .to(lines, { autoAlpha: 1, strokeDashoffset: 0, stagger: 0.018 }, 0.54)
    .to(signature, { autoAlpha: 0.18, scale: 1 }, 0.62);

  gsap.to(mists, {
    x: (index) => [42, -38, 24][index],
    y: (index) => [-24, 34, -18][index],
    ease: 'sine.inOut',
    duration: 8,
    repeat: -1,
    yoyo: true,
    stagger: 0.7,
  });
};

const setupInteraction = () => {
  if (!system) {
    return;
  }

  const members = gsap.utils.toArray(system.querySelectorAll('.member-node'));
  const capabilities = gsap.utils.toArray(system.querySelectorAll('.capability-node'));
  const lines = gsap.utils.toArray(system.querySelectorAll('.team-thread-lines path'));
  const core = system.querySelector('.system-core');
  const mists = gsap.utils.toArray(document.querySelectorAll('.mist'));

  const setActiveLinks = (links) => {
    system.classList.add('has-active-member');

    for (const capability of capabilities) {
      capability.classList.toggle('is-related', links.includes(capability.dataset.capability));
    }

    for (const line of lines) {
      const thread = line.dataset.thread || '';
      line.classList.toggle(
        'is-related',
        links.some((link) => thread.split(' ').includes(link)),
      );
    }
  };

  const clearActiveLinks = () => {
    system.classList.remove('has-active-member');

    for (const item of [...members, ...capabilities, ...lines]) {
      item.classList.remove('is-active', 'is-related');
    }
  };

  for (const member of members) {
    const links = (member.dataset.links || '').split(' ').filter(Boolean);

    member.addEventListener('pointerenter', () => {
      member.classList.add('is-active');
      setActiveLinks(links);
    });

    member.addEventListener('focusin', () => {
      member.classList.add('is-active');
      setActiveLinks(links);
    });

    member.addEventListener('pointerleave', clearActiveLinks);
    member.addEventListener('focusout', clearActiveLinks);
  }

  for (const capability of capabilities) {
    capability.addEventListener('pointerenter', () => {
      const key = capability.dataset.capability;
      system.classList.add('has-active-member');
      capability.classList.add('is-related');

      for (const member of members) {
        const links = (member.dataset.links || '').split(' ');
        member.classList.toggle('is-active', links.includes(key));
      }

      for (const line of lines) {
        const thread = line.dataset.thread || '';
        line.classList.toggle('is-related', thread.split(' ').includes(key));
      }
    });

    capability.addEventListener('pointerleave', clearActiveLinks);
    capability.addEventListener('focus', () => capability.dispatchEvent(new PointerEvent('pointerenter')));
    capability.addEventListener('blur', clearActiveLinks);
  }

  if (!desktop.matches || reduceMotion.matches) {
    return;
  }

  const handleMove = (event) => {
    const rect = system.getBoundingClientRect();
    const relX = (event.clientX - rect.left) / rect.width - 0.5;
    const relY = (event.clientY - rect.top) / rect.height - 0.5;

    for (const member of members) {
      const depth = Number.parseFloat(member.dataset.depth || '0.4');

      gsap.to(member, {
        x: relX * depth * 58,
        y: relY * depth * 42,
        rotation: relX * depth * 4,
        duration: 0.28,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }

    gsap.to(capabilities, {
      x: relX * -18,
      y: relY * -12,
      duration: 0.36,
      ease: 'power2.out',
      overwrite: 'auto',
    });

    gsap.to(core, {
      x: relX * 14,
      y: relY * 10,
      duration: 0.32,
      ease: 'power2.out',
      overwrite: 'auto',
    });

    gsap.to(mists, {
      x: relX * -34,
      y: relY * -22,
      duration: 0.64,
      ease: 'power2.out',
      stagger: 0.02,
      overwrite: 'auto',
    });
  };

  const handleLeave = () => {
    gsap.to([...members, ...capabilities, core, ...mists].filter(Boolean), {
      x: 0,
      y: 0,
      rotation: 0,
      duration: 0.7,
      ease: 'power2.out',
      overwrite: 'auto',
    });
  };

  system.addEventListener('pointermove', handleMove);
  system.addEventListener('pointerleave', handleLeave);
};

if (reduceMotion.matches) {
  setupReducedMotion();
} else {
  setupFieldReveal();
}

setupInteraction();

globalThis.addEventListener('load', () => ScrollTrigger.refresh());
