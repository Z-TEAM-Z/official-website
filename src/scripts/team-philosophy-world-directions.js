import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const field = document.querySelector('[data-world-field]');
const track = document.querySelector('[data-world-track]');
const stations = gsap.utils.toArray('[data-world-station]');
const progressItems = new Map(gsap.utils.toArray('[data-world-progress]').map((item) => [item.dataset.worldProgress, item]));
const clouds = gsap.utils.toArray('.world-cloud');

if (field && track && stations.length > 0) {
  const shift = -(((stations.length - 1) / stations.length) * 100);

  const scrollTween = gsap.to(track, {
    xPercent: shift,
    ease: 'none',
    scrollTrigger: {
      trigger: field,
      start: 'top top',
      end: '+=5000',
      pin: true,
      scrub: 1,
      invalidateOnRefresh: true,
    },
  });

  gsap.to(clouds[0], {
    xPercent: -12,
    yPercent: -8,
    ease: 'none',
    scrollTrigger: {
      trigger: field,
      start: 'top top',
      end: '+=5000',
      scrub: 1,
    },
  });

  gsap.to(clouds[1], {
    xPercent: 14,
    yPercent: -4,
    ease: 'none',
    scrollTrigger: {
      trigger: field,
      start: 'top top',
      end: '+=5000',
      scrub: 1,
    },
  });

  gsap.to(clouds[2], {
    yPercent: 12,
    ease: 'none',
    scrollTrigger: {
      trigger: field,
      start: 'top top',
      end: '+=5000',
      scrub: 1,
    },
  });

  for (const station of stations) {
    const key = station.dataset.worldStation;
    const beacon = station.querySelector('.station-beacon');
    const card = station.querySelector('.station-card');

    ScrollTrigger.create({
      trigger: station,
      containerAnimation: scrollTween,
      start: 'left center',
      end: 'right center',
      onEnter: () => {
        for (const item of stations) {
          item.classList.toggle('is-active', item === station);
        }

        for (const [progressKey, item] of progressItems.entries()) {
          item.classList.toggle('is-active', progressKey === key);
        }

        gsap.to(beacon, {
          rotate: 0,
          scale: 1.1,
          duration: 0.7,
          ease: 'expo.out',
          overwrite: 'auto',
        });

        gsap.to(card, {
          y: -18,
          duration: 0.7,
          ease: 'expo.out',
          overwrite: 'auto',
        });
      },
      onEnterBack: () => {
        for (const item of stations) {
          item.classList.toggle('is-active', item === station);
        }

        for (const [progressKey, item] of progressItems.entries()) {
          item.classList.toggle('is-active', progressKey === key);
        }

        gsap.to(beacon, {
          rotate: 0,
          scale: 1.1,
          duration: 0.7,
          ease: 'expo.out',
          overwrite: 'auto',
        });

        gsap.to(card, {
          y: -18,
          duration: 0.7,
          ease: 'expo.out',
          overwrite: 'auto',
        });
      },
      onLeave: () => {
        gsap.to(beacon, {
          rotate: -18,
          scale: 1,
          duration: 0.48,
          ease: 'expo.out',
          overwrite: 'auto',
        });

        gsap.to(card, {
          y: 0,
          duration: 0.48,
          ease: 'expo.out',
          overwrite: 'auto',
        });
      },
      onLeaveBack: () => {
        gsap.to(beacon, {
          rotate: -18,
          scale: 1,
          duration: 0.48,
          ease: 'expo.out',
          overwrite: 'auto',
        });

        gsap.to(card, {
          y: 0,
          duration: 0.48,
          ease: 'expo.out',
          overwrite: 'auto',
        });
      },
    });
  }
}
