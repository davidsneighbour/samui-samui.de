import {
  createSwooshPlan,
  type SwooshRandom,
  swooshClipPath,
  swooshFilter,
} from '@utils/theme-swoosh';
import { describe, expect, it } from 'vitest';

/** Small deterministic PRNG (mulberry32) so plans are reproducible. */
const seeded = (seed: number): SwooshRandom => {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const viewports: Array<[number, number]> = [
  [1440, 900],
  [390, 844],
  [2560, 1080],
];

describe('theme swoosh geometry', () => {
  it('is reproducible for the same random source', () => {
    const a = createSwooshPlan(1440, 900, seeded(7));
    const b = createSwooshPlan(1440, 900, seeded(7));
    expect(swooshClipPath(a, 0.42)).toBe(swooshClipPath(b, 0.42));
  });

  it('paints nothing at the start and the full viewport at the end', () => {
    const plan = createSwooshPlan(1440, 900, seeded(1));
    expect(swooshClipPath(plan, 0)).toBe('');
    expect(swooshClipPath(plan, 1)).toBe('M0 0H1440V900H0Z');
  });

  it('runs from the bottom left to the top right when not mirrored', () => {
    // A first random value of 0.5 or more keeps the stroke unmirrored.
    const values = [0.8];
    const fallback = seeded(3);
    const plan = createSwooshPlan(
      1440,
      900,
      () => values.shift() ?? fallback(),
    );
    expect(plan.start.x).toBeLessThan(0);
    expect(plan.start.y).toBeGreaterThan(900);
    expect(plan.end.x).toBeGreaterThan(1440);
    expect(plan.end.y).toBeLessThan(0);
  });

  it('runs from the bottom right to the top left when mirrored', () => {
    const values = [0.2];
    const fallback = seeded(3);
    const plan = createSwooshPlan(
      1440,
      900,
      () => values.shift() ?? fallback(),
    );
    expect(plan.start.x).toBeGreaterThan(1440);
    expect(plan.start.y).toBeGreaterThan(900);
    expect(plan.end.x).toBeLessThan(0);
    expect(plan.end.y).toBeLessThan(0);
  });

  it('always starts at the bottom and ends at the top', () => {
    for (let seed = 1; seed <= 50; seed += 1) {
      const plan = createSwooshPlan(1440, 900, seeded(seed));
      expect(plan.start.y).toBeGreaterThan(900);
      expect(plan.end.y).toBeLessThan(0);
    }
  });

  it.each(viewports)(
    'lets the wash reach every corner at %ix%i',
    (width, height) => {
      for (let seed = 1; seed <= 40; seed += 1) {
        const plan = createSwooshPlan(width, height, seeded(seed));
        const corners = [
          [0, 0],
          [width, 0],
          [0, height],
          [width, height],
        ];
        for (const [x = 0, y = 0] of corners) {
          const distance = Math.hypot(
            x - plan.washCentre.x,
            y - plan.washCentre.y,
          );
          // The wash edge wobbles by at most 7%, so its smallest radius must
          // still be larger than the distance to the farthest corner.
          expect(plan.washRadius * 0.93).toBeGreaterThan(distance);
        }
      }
    },
  );

  it('produces finite path data while it animates', () => {
    for (let seed = 1; seed <= 20; seed += 1) {
      const plan = createSwooshPlan(1280, 720, seeded(seed));
      for (let step = 1; step < 20; step += 1) {
        const path = swooshClipPath(plan, step / 20);
        expect(path).toMatch(/^M/);
        expect(path).not.toMatch(/NaN|Infinity/);
      }
    }
  });

  it('settles the colour filter to none at the end', () => {
    const plan = createSwooshPlan(1280, 720, seeded(5));
    expect(swooshFilter(plan, 0)).toMatch(/^saturate\(/);
    expect(swooshFilter(plan, 1)).toBe('none');
  });
});
