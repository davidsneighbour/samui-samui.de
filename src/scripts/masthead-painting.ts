/**
 * Masthead easter egg: a quick left-right scrub over the masthead shows the
 * whole header painting instead of the "Samui? Samui!" cut-outs.
 *
 * The scrub counts horizontal direction changes of a mouse pointer on the
 * masthead link. A change counts only after at least `minTravel` CSS pixels
 * in one direction, so small wobbles do not count. `reversals` changes within
 * `scrubWindow` milliseconds set `data-painting` on the link; the CSS crossfades
 * the cut-outs and the painting. The painting stays while the pointer is on
 * the link and goes away when it leaves. Listeners are delegated to the
 * document, so they also work for a masthead that a client-router swap puts
 * on the page. Touch and pen input do not trigger it.
 */
const minTravel = 30;
const reversals = 4;
const scrubWindow = 1000;
const fineHoverQuery = '(hover: hover) and (pointer: fine)';

function mastheadLink(target: EventTarget | null): HTMLElement | null {
  return target instanceof Element
    ? target.closest<HTMLElement>('.masthead__link')
    : null;
}

export function installMastheadPainting(): void {
  let lastX: number | undefined;
  let direction = 0;
  let travel = 0;
  let changes: number[] = [];

  function reset(): void {
    lastX = undefined;
    direction = 0;
    travel = 0;
    changes = [];
  }

  document.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType !== 'mouse') return;
      const link = mastheadLink(event.target);
      if (!link || link.hasAttribute('data-painting')) return;
      if (!matchMedia(fineHoverQuery).matches) return;
      const x = event.clientX;
      const dx = lastX === undefined ? 0 : x - lastX;
      lastX = x;
      const sign = Math.sign(dx);
      if (sign === 0) return;
      if (sign === direction) {
        travel += Math.abs(dx);
        return;
      }
      // A turn counts only after enough travel in the previous direction.
      if (direction !== 0 && travel >= minTravel) {
        const now = event.timeStamp;
        changes = [...changes.filter((time) => now - time <= scrubWindow), now];
        if (changes.length >= reversals) {
          link.setAttribute('data-painting', '');
          reset();
          return;
        }
      }
      direction = sign;
      travel = Math.abs(dx);
    },
    { passive: true },
  );

  document.addEventListener('pointerout', (event) => {
    const link = mastheadLink(event.target);
    if (!link) return;
    if (
      event.relatedTarget instanceof Node &&
      link.contains(event.relatedTarget)
    )
      return;
    link.removeAttribute('data-painting');
    reset();
  });

  document.addEventListener('astro:before-swap', reset);
}
