import { existsSync } from 'node:fs';
import { primeMinisters, relationships } from '@data/thailand/prime-ministers';
import {
  CARD_HEIGHT,
  CARD_WIDTH,
  DAY,
  layoutTimeline,
} from '@utils/info-timeline/layout';
import { isoDate, primeMinistersSchema } from '@utils/info-timeline/schema';
import { pageMainClasses, wideLayoutSchema } from '@utils/page-layout';
import { describe, expect, it } from 'vitest';

const ranges = primeMinisters.people.flatMap((p) =>
  p.terms.map((t) => ({
    ...t,
    id: `${p.id}-${t.start}`,
    person: p.id,
    title: p.name,
  })),
);
describe('prime minister editorial snapshot', () => {
  it('has every official person once, with separate returns and unnumbered service', () => {
    expect(
      primeMinisters.people
        .flatMap((p) => (p.number === null ? [] : [p.number]))
        .sort((a, b) => a - b),
    ).toEqual(Array.from({ length: 32 }, (_, i) => i + 1));
    expect(
      primeMinisters.people.find((p) => p.number === 4)?.terms,
    ).toHaveLength(3);
    expect(
      primeMinisters.people.find((p) => p.number === 18)?.terms,
    ).toHaveLength(2);
    expect(
      primeMinisters.people
        .find((p) => p.number === 26)
        ?.terms.map((t) => t.status),
    ).toEqual(['acting', 'regular']);
    expect(
      primeMinisters.people
        .find((p) => p.number === 32)
        ?.terms.map((t) => t.start),
    ).toEqual(['2025-09-07']);
    expect(
      primeMinisters.people.find((p) => p.number === 32)?.terms[0]?.end,
    ).toBeNull();
    expect(
      primeMinisters.people.find((p) => p.id === 'chitchai-wannasathit')
        ?.number,
    ).toBeNull();
  });
  it('keeps canonical people IDs and local credited portraits', () => {
    expect(primeMinisters.people.find((p) => p.number === 29)?.leute).toBe(
      'prayuth-chan-ocha',
    );
    expect(
      primeMinisters.people.find((p) => p.id === 'prawit-wongsuwon')?.leute,
    ).toBe('prawit-wongsuwan');
    for (const p of primeMinisters.people) {
      expect(existsSync(`public${p.portrait.src}`)).toBe(true);
      expect(p.portrait.author.trim()).not.toBe('');
      expect(p.portrait.checked).toBe(primeMinisters.checkedThrough);
    }
    expect(
      primeMinisters.people.find((p) => p.number === 18)?.portrait.credit,
    ).toContain('Regina Kühne');
    expect(
      primeMinisters.people.find((p) => p.id === 'meechai-ruchuphan')?.portrait
        .credit,
    ).toContain('© European Union');
  });
  it('rejects impossible days, duplicate numbering, bad chronology, and missing credits', () => {
    expect(isoDate.safeParse('2024-02-29').success).toBe(true);
    expect(isoDate.safeParse('2023-02-29').success).toBe(false);
    expect(isoDate.safeParse('2024-13-01').success).toBe(false);
    for (const mutate of [
      (d: typeof primeMinisters) => {
        d.people[1]!.number = 1;
      },
      (d: typeof primeMinisters) => {
        d.people[0]!.terms[0]!.end = '1931-01-01';
      },
      (d: typeof primeMinisters) => {
        d.people[0]!.portrait.author = '';
      },
      (d: typeof primeMinisters) => {
        d.people[0]!.leute = d.people[1]!.leute;
      },
      (d: typeof primeMinisters) => {
        d.people.at(-1)!.terms.at(-1)!.start = '2027-01-01';
      },
    ]) {
      const data = structuredClone(primeMinisters);
      mutate(data);
      expect(primeMinistersSchema.safeParse(data).success).toBe(false);
    }
  });
  it('requires Thai names, their source, and verified German biography links where available', () => {
    expect(primeMinisters.people).toHaveLength(43);
    expect(primeMinisters.people.filter((p) => p.wikipediaDe)).toHaveLength(41);
    for (const person of primeMinisters.people) {
      expect(person.nameThai).toMatch(/[\u0E00-\u0E7F]/);
      expect(new URL(person.nameThaiSource).hostname).toBe('th.wikipedia.org');
      if (person.wikipediaDe)
        expect(new URL(person.wikipediaDe).hostname).toBe('de.wikipedia.org');
    }
    for (const replacement of [
      { nameThai: 'Latin only' },
      { nameThaiSource: 'https://example.com/' },
      { wikipediaDe: 'https://en.wikipedia.org/wiki/Anutin_Charnvirakul' },
    ]) {
      const data = structuredClone(primeMinisters);
      Object.assign(data.people[0]!, replacement);
      expect(primeMinistersSchema.safeParse(data).success).toBe(false);
    }
  });
  it('documents family ties only between distinct known people', () => {
    expect(relationships).toHaveLength(3);
    for (const r of relationships) {
      expect(primeMinisters.people.some((p) => p.id === r.source)).toBe(true);
      expect(primeMinisters.people.some((p) => p.id === r.target)).toBe(true);
      expect(r.source).not.toBe(r.target);
    }
  });
});
describe('proportional timeline packing', () => {
  for (const scale of [48, 96, 192, 384])
    it(`preserves true dates and avoids card collisions at ${scale}px/year`, () => {
      const layout = layoutTimeline(
        ranges,
        primeMinisters.checkedThrough,
        scale,
      );
      for (const card of layout.cards) {
        expect(card.endX - card.startX).toBeCloseTo(
          ((Date.parse(card.end ?? primeMinisters.checkedThrough) -
            Date.parse(card.start)) /
            DAY /
            365.2425) *
            scale,
          8,
        );
        expect(card.path).toContain(`M ${card.anchorX} ${card.rangeY} V `);
        expect(card.x).toBeGreaterThanOrEqual(0);
        expect(card.y).toBeGreaterThanOrEqual(0);
        expect(card.x + CARD_WIDTH).toBeLessThanOrEqual(layout.width);
        expect(card.y + CARD_HEIGHT).toBeLessThanOrEqual(layout.height);
        for (const other of layout.cards.filter((o) => o.id !== card.id)) {
          expect(
            card.x + CARD_WIDTH <= other.x ||
              other.x + CARD_WIDTH <= card.x ||
              card.y + CARD_HEIGHT <= other.y ||
              other.y + CARD_HEIGHT <= card.y,
          ).toBe(true);
        }
      }
      const shortest = layout.cards.find(
        (c) => c.id === 'phumtham-wechayachai-2024-08-14',
      )!;
      expect(shortest.endX - shortest.startX).toBeLessThan(3);
    });
  it('counts leap days and rejects unusable layouts', () => {
    const layout = layoutTimeline(ranges, primeMinisters.checkedThrough);
    expect(
      layout.position('2024-03-01') - layout.position('2024-02-28'),
    ).toBeCloseTo((2 * 96) / 365.2425, 8);
    expect(() => layoutTimeline([], primeMinisters.checkedThrough)).toThrow();
    expect(() =>
      layoutTimeline(ranges, primeMinisters.checkedThrough, 0),
    ).toThrow();
  });
});

describe('wide page frontmatter', () => {
  it('requires a boolean opt-in and preserves the existing default shell', () => {
    expect(wideLayoutSchema.parse(undefined)).toBe(false);
    expect(wideLayoutSchema.parse(true)).toBe(true);
    expect(wideLayoutSchema.safeParse('true').success).toBe(false);
    expect(pageMainClasses()).toBe('mx-auto max-w-4xl px-4 py-8');
    expect(pageMainClasses(true)).toContain('xl:w-[90%]');
  });
});
