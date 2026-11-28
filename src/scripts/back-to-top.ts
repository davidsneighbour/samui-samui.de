/**
 * Floating "Zum Seitenanfang" button (`BackToTop.astro`).
 *
 * The button becomes available after the visitor has scrolled down 1.5
 * screens. With a fine hover pointer (desktop) it then stays visible. On
 * touch devices it would cover text while reading, so it appears only while
 * the visitor scrolls up (the moment they look for a way back) or is near
 * the end of the page, and hides again when they scroll down.
 *
 * A page can mark a section with `data-back-to-top-start` (the homepage's
 * "Weitere aktuelle Beiträge"). Once its top edge reaches the upper half of
 * the viewport, the button always shows from there downwards, regardless of
 * scroll distance and direction.
 *
 * Visibility is the `data-visible` attribute; the show and hide animation is
 * CSS in the component. A click scrolls to the top through the root
 * `scroll-behavior` (smooth, or instant with reduced motion; see
 * `in-page-scrolling.ts`) and moves focus to the skip link, so keyboard users
 * also continue at the start of the page.
 */

const SHOW_AFTER_SCREENS = 1.5;
/** Scroll distance in px that counts as a change of direction. */
const DIRECTION_THRESHOLD = 24;
/** Within this many screens of the end, touch devices show the button too. */
const NEAR_END_SCREENS = 0.5;
/** A start marker counts as reached when its top is above this viewport share. */
const START_MARKER_VIEWPORT = 0.5;

declare global {
  interface Window {
    SamuiBackToTopBound?: boolean;
  }
}

let cleanup: (() => void) | undefined;

function initialise(): void {
  cleanup?.();
  cleanup = undefined;

  const button =
    document.querySelector<HTMLButtonElement>('[data-back-to-top]');
  if (!button) return;

  const startMarker = document.querySelector<HTMLElement>(
    '[data-back-to-top-start]',
  );
  const touch = window.matchMedia('(hover: none), (pointer: coarse)');
  let goingUp = false;
  let turningPoint = window.scrollY;
  let frame = 0;

  const update = () => {
    frame = 0;
    const y = window.scrollY;
    const screen = window.innerHeight;

    if (goingUp) {
      turningPoint = Math.min(turningPoint, y);
      if (y > turningPoint + DIRECTION_THRESHOLD) {
        goingUp = false;
        turningPoint = y;
      }
    } else {
      turningPoint = Math.max(turningPoint, y);
      if (y < turningPoint - DIRECTION_THRESHOLD) {
        goingUp = true;
        turningPoint = y;
      }
    }

    const farEnough = y > screen * SHOW_AFTER_SCREENS;
    const nearEnd =
      y + screen >=
      document.documentElement.scrollHeight - screen * NEAR_END_SCREENS;
    const focused = document.activeElement === button;
    const pastStartMarker =
      startMarker !== null &&
      startMarker.getBoundingClientRect().top <= screen * START_MARKER_VIEWPORT;
    const visible =
      focused ||
      pastStartMarker ||
      (farEnough && (!touch.matches || goingUp || nearEnd));

    button.dataset['visible'] = String(visible);
  };

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  const onClick = () => {
    window.scrollTo({ top: 0 });
    const skipLink = document.querySelector<HTMLElement>('a[href="#main"]');
    if (skipLink) {
      skipLink.focus({ preventScroll: true });
    } else {
      button.blur();
    }
    schedule();
  };

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  touch.addEventListener('change', schedule);
  button.addEventListener('click', onClick);
  button.addEventListener('blur', schedule);
  update();

  cleanup = () => {
    if (frame) cancelAnimationFrame(frame);
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', schedule);
    touch.removeEventListener('change', schedule);
    button.removeEventListener('click', onClick);
    button.removeEventListener('blur', schedule);
  };
}

export function installBackToTop(): void {
  if (window.SamuiBackToTopBound) return;
  window.SamuiBackToTopBound = true;

  // Pages without <ClientRouter /> (the homepage) never fire Astro events,
  // so initialise now and again after every view-transition swap.
  initialise();
  document.addEventListener('astro:page-load', initialise);
}
