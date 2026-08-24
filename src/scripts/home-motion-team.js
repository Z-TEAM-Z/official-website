import { gsap } from 'gsap';

const syncTeamSceneState = (teamField, state) => {
  if (!(teamField instanceof HTMLElement)) {
    return;
  }

  const currentState = teamField.dataset.teamScrollState || 'idle';
  if (currentState === state) {
    return;
  }

  teamField.dataset.teamScrollState = state;
  teamField.classList.toggle('is-team-active', state === 'active');
};

export const primeTeamMotion = ({ teamAtmosphere, teamField, teamIntro, teamGalleryStage }) => {
  if (!teamField || !teamIntro || !teamGalleryStage) {
    return;
  }

  syncTeamSceneState(teamField, 'idle');

  gsap.set(teamField, {
    '--team-bottom-wash-opacity': 0.86,
    '--team-seam-opacity': 0.2,
  });
  gsap.set(teamAtmosphere, { opacity: 0.18 });
  gsap.set(teamIntro, { y: 42, opacity: 0.04 });
  gsap.set(teamGalleryStage, { y: 96, scale: 0.928, opacity: 0.02 });
};

export const buildTeamMotion = ({
  projectAtmosphere,
  projectField,
  projectIntro,
  projectPreviewShell,
  projectStage,
  projectStageGlow,
  teamAtmosphere,
  teamField,
  teamGalleryStage,
  teamIntro,
  reduceMotion = false,
}) => {
  if (!teamField || !teamIntro || !teamGalleryStage) {
    return;
  }

  if (reduceMotion) {
    syncTeamSceneState(teamField, 'active');
    gsap.set(teamField, {
      '--team-bottom-wash-opacity': 0.98,
      '--team-seam-opacity': 0.9,
    });
    gsap.set(teamAtmosphere, { opacity: 0.94 });
    gsap.set(teamIntro, { y: 0, opacity: 1 });
    gsap.set(teamGalleryStage, { y: 0, scale: 1, opacity: 1 });
    return;
  }

  const hasProjectHandoff =
    projectField &&
    projectIntro &&
    projectPreviewShell &&
    projectStage &&
    projectStageGlow &&
    projectAtmosphere.length > 0;

  if (hasProjectHandoff) {
    gsap
      .timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: teamField,
          start: () => (globalThis.innerWidth <= 820 ? 'top 106%' : 'top 100%'),
          end: () => (globalThis.innerWidth <= 820 ? 'top 8%' : 'top 4%'),
          invalidateOnRefresh: true,
          refreshPriority: 12,
          scrub: 1.8,
        },
      })
      .to(projectField, { '--handoff-fog-opacity': 0.94 }, 0)
      .to(projectAtmosphere, { opacity: 0.18, stagger: 0.03 }, 0.08)
      .to(projectIntro, { y: -34, opacity: 0.08 }, 0.12)
      .to(projectStage, { y: -30, opacity: 0.14, scale: 0.962 }, 0.18)
      .to(projectPreviewShell, { y: -18, opacity: 0.12, rotateX: 1.6, scale: 0.956 }, 0.24)
      .to(projectStageGlow, { opacity: 0.16, scale: 1.08 }, 0.26)
      .to(teamField, { '--team-bottom-wash-opacity': 0.98, '--team-seam-opacity': 0.9 }, 0.3)
      .to(teamAtmosphere, { opacity: 0.94, stagger: 0.04 }, 0.38)
      .to(teamIntro, { y: 0, opacity: 1 }, 0.46)
      .to(teamGalleryStage, { y: 0, scale: 1, opacity: 1 }, 0.5);
  } else {
    gsap
      .timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: teamField,
          start: () => (globalThis.innerWidth <= 820 ? 'top 100%' : 'top 96%'),
          end: () => (globalThis.innerWidth <= 820 ? 'top 8%' : 'top 4%'),
          invalidateOnRefresh: true,
          scrub: 1.6,
        },
      })
      .to(teamField, { '--team-bottom-wash-opacity': 0.98, '--team-seam-opacity': 0.92 }, 0)
      .to(teamAtmosphere, { opacity: 0.92, stagger: 0.04 }, 0.18)
      .to(teamIntro, { y: 0, opacity: 1 }, 0.3)
      .to(teamGalleryStage, { y: 0, scale: 1, opacity: 1 }, 0.38);
  }

  gsap
    .timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: teamField,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1,
      },
    })
    .to(teamIntro, { y: -12 }, 0)
    .to('.team-haze--warm', { x: 26, y: -14, scale: 1.06 }, 0)
    .to('.team-haze--cool', { x: -28, y: 16, scale: 1.09 }, 0)
    .to('.team-haze--white', { y: -24, scale: 1.05 }, 0);
};
