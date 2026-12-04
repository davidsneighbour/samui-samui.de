import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  SETTLE_MS,
  type SearchSource,
  trackPagefindSearch,
} from '../scripts/analytics/track-pagefind-search.ts';

type Listener = () => void;

function setup() {
  const paq: unknown[][] = [];
  const documentListeners = new Map<string, Listener>();
  const windowListeners = new Map<string, Listener>();
  vi.stubGlobal('window', {
    _paq: paq,
    addEventListener: (type: string, listener: Listener) =>
      windowListeners.set(type, listener),
  });
  vi.stubGlobal('document', {
    addEventListener: (type: string, listener: Listener) =>
      documentListeners.set(type, listener),
  });

  let onResults: ((...args: unknown[]) => void) | undefined;
  const instance = {
    on: (_event: string, callback: (...args: unknown[]) => void) => {
      onResults = callback;
    },
    searchTerm: '',
  };
  trackPagefindSearch(instance as unknown as SearchSource);

  const type = (term: string, count: number) => {
    instance.searchTerm = term;
    onResults?.({ results: Array.from({ length: count }) });
  };
  return { documentListeners, paq, type, windowListeners };
}

describe('trackPagefindSearch', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('tracks only the settled term while the visitor types', () => {
    const { paq, type } = setup();
    type('La', 40);
    vi.advanceTimersByTime(300);
    type('Lamai', 12);
    vi.advanceTimersByTime(300);
    type('Lamai B', 3);
    expect(paq).toEqual([]);
    vi.advanceTimersByTime(SETTLE_MS);
    expect(paq).toEqual([['trackSiteSearch', 'Lamai B', false, 3]]);
  });

  it('does not track the same term twice in a row', () => {
    const { paq, type } = setup();
    type('Lamai', 12);
    vi.advanceTimersByTime(SETTLE_MS);
    type('Lamai ', 12);
    vi.advanceTimersByTime(SETTLE_MS);
    expect(paq).toHaveLength(1);
  });

  it('tracks a term again after the box was cleared', () => {
    const { paq, type } = setup();
    type('Lamai', 12);
    vi.advanceTimersByTime(SETTLE_MS);
    type('', 0);
    type('Lamai', 12);
    vi.advanceTimersByTime(SETTLE_MS);
    expect(paq).toHaveLength(2);
  });

  it('sends a pending term at once on navigation or page hide', () => {
    const { documentListeners, paq, type, windowListeners } = setup();
    type('Chaweng', 7);
    documentListeners.get('astro:before-preparation')?.();
    expect(paq).toEqual([['trackSiteSearch', 'Chaweng', false, 7]]);

    type('Maenam', 2);
    windowListeners.get('pagehide')?.();
    expect(paq).toHaveLength(2);
    vi.advanceTimersByTime(SETTLE_MS);
    expect(paq).toHaveLength(2);
  });
});
