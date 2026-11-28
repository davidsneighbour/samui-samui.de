/**
 * Play the masthead hover response when a page appears with the masthead
 * under a cursor that does not move.
 *
 * Browsers recompute `:hover` only on the next pointer event. After an Astro
 * view-transition swap, the new masthead stays at rest under a still cursor.
 * After a full page load, for example a click on the masthead (the homepage
 * does not use the client router) or a reload, the new document does not know
 * where the cursor is at all.
 *
 * This remembers the last mouse position in memory. On `pagehide` it keeps
 * that position in `sessionStorage` for the next document, which reads it
 * once, deletes it, and uses it only when it is recent and the viewport size
 * is the same. If the position is on the masthead link, the script sets
 * `data-pointer-over`, which the masthead CSS treats like `:hover`. The first
 * pointer movement removes the attribute, and the browser's own hover state
 * takes over. The privacy policy lists this storage entry.
 */
const storageKey = 'samui-masthead-pointer';
const maxAge = 10_000;
const fineHoverQuery = '(hover: hover) and (pointer: fine)';

interface Position {
  x: number;
  y: number;
}

interface StoredPosition extends Position {
  height: number;
  time: number;
  width: number;
}

function isStoredPosition(value: unknown): value is StoredPosition {
  if (!value || typeof value !== 'object') return false;
  const entry = value as Record<string, unknown>;
  return ['height', 'time', 'width', 'x', 'y'].every((key) =>
    Number.isFinite(entry[key]),
  );
}

/** Read and delete the position that the previous document kept. */
function takeStoredPosition(): Position | undefined {
  try {
    const raw = sessionStorage.getItem(storageKey);
    sessionStorage.removeItem(storageKey);
    if (!raw) return undefined;
    const stored: unknown = JSON.parse(raw);
    if (!isStoredPosition(stored)) return undefined;
    const age = Date.now() - stored.time;
    if (age < 0 || age > maxAge) return undefined;
    if (stored.width !== innerWidth || stored.height !== innerHeight)
      return undefined;
    return { x: stored.x, y: stored.y };
  } catch {
    // Storage can be unavailable, for example in strict privacy modes.
    return undefined;
  }
}

function keepPosition(position: Position | undefined): void {
  try {
    if (!position) {
      sessionStorage.removeItem(storageKey);
      return;
    }
    const stored: StoredPosition = {
      ...position,
      height: innerHeight,
      time: Date.now(),
      width: innerWidth,
    };
    sessionStorage.setItem(storageKey, JSON.stringify(stored));
  } catch {
    // Without storage, the next document waits for a pointer movement.
  }
}

export function installMastheadPointerMemory(): void {
  let position = takeStoredPosition();

  function remember(event: PointerEvent): void {
    position =
      event.pointerType === 'mouse'
        ? { x: event.clientX, y: event.clientY }
        : undefined;
  }

  function check(): void {
    if (!matchMedia(fineHoverQuery).matches) return;
    const link = document.querySelector<HTMLElement>('.masthead__link');
    if (!link || link.hasAttribute('data-pointer-over')) return;
    // Wait for a rendered frame, so the resting state shows first and the
    // CSS transition plays instead of the masthead appearing in its hover
    // state.
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (!position || !link.isConnected || link.matches(':hover')) return;
        const target = document.elementFromPoint(position.x, position.y);
        if (!target || !link.contains(target)) return;
        link.setAttribute('data-pointer-over', '');
        document.addEventListener(
          'pointermove',
          () => link.removeAttribute('data-pointer-over'),
          { once: true, passive: true },
        );
      }),
    );
  }

  document.addEventListener('pointermove', remember, { passive: true });
  document.addEventListener('pointerdown', remember, { passive: true });
  document.addEventListener('pointerout', (event) => {
    // A null related target means that the cursor left the window.
    if (!event.relatedTarget) position = undefined;
  });
  addEventListener('pagehide', () => keepPosition(position));
  // Client-router pages also fire this on the first load; check() ignores a
  // masthead that is already marked.
  document.addEventListener('astro:page-load', check);
  check();
}
