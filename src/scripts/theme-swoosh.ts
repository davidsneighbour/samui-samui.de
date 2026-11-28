import {
  createSwooshPlan,
  swooshClipPath,
  swooshFilter,
} from '@utils/theme-swoosh';

/**
 * Switch the colour scheme with a brush-stroke reveal.
 *
 * Uses the View Transitions API: the old theme stays as a still snapshot,
 * and the live new theme is painted over it through a clip path that a
 * `requestAnimationFrame` loop redraws every frame. The CSS that wires the
 * custom properties into the transition pseudo-elements lives in the global
 * style block of `src/components/layout/header/ThemeToggle.astro`.
 *
 * Without View Transitions support, with reduced motion, or in a hidden tab,
 * `update` runs at once and nothing animates.
 */

const ACTIVE_ATTRIBUTE = 'data-theme-swoosh';
const CLIP_PROPERTY = '--theme-swoosh-clip';
const FILTER_PROPERTY = '--theme-swoosh-filter';

let activeRun = 0;

const prefersReducedMotion = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function switchThemeWithSwoosh(update: () => void): void {
  const root = document.documentElement;

  if (
    typeof document.startViewTransition !== 'function' ||
    prefersReducedMotion() ||
    document.visibilityState !== 'visible'
  ) {
    update();
    return;
  }

  activeRun += 1;
  const run = activeRun;
  const plan = createSwooshPlan(window.innerWidth, window.innerHeight);

  const cleanup = () => {
    if (run !== activeRun) return;
    root.removeAttribute(ACTIVE_ATTRIBUTE);
    root.style.removeProperty(CLIP_PROPERTY);
    root.style.removeProperty(FILTER_PROPERTY);
  };

  // Set before the old snapshot is taken: this also lifts named elements
  // (for example the pagination indicator) into the root snapshot so they
  // are painted by the brush instead of cross-fading on their own.
  root.setAttribute(ACTIVE_ATTRIBUTE, '');
  root.style.setProperty(CLIP_PROPERTY, 'inset(50%)');
  root.style.setProperty(FILTER_PROPERTY, swooshFilter(plan, 0));

  const transition = document.startViewTransition(update);

  transition.ready
    .then(() => {
      // Keeps the transition alive for the full stroke; the visible motion
      // comes from the frame loop below.
      root.animate([{ opacity: 1 }, { opacity: 1 }], {
        duration: plan.duration,
        pseudoElement: '::view-transition-group(root)',
      });

      const started = performance.now();
      const draw = (now: number) => {
        if (run !== activeRun) return;
        const progress = Math.min(1, (now - started) / plan.duration);
        root.style.setProperty(
          CLIP_PROPERTY,
          `path("${swooshClipPath(plan, progress)}")`,
        );
        root.style.setProperty(FILTER_PROPERTY, swooshFilter(plan, progress));
        if (progress < 1) requestAnimationFrame(draw);
      };
      requestAnimationFrame(draw);
    })
    .catch(() => {
      // The transition was skipped (for example by a page navigation); the
      // theme update itself has still run.
    });

  transition.finished.then(cleanup, cleanup);
}
