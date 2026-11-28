import { resolveMarkerAppearance } from '@components/features/life-timeline/marker-appearance';
import type { LifeTimelineEntry } from '@config/life-timeline';
import {
  LIFE_TIMELINE_MARKER_STYLE_SLUGS,
  LIFE_TIMELINE_MARKER_STYLES,
} from '@config/life-timeline-markers';
import { getLifeTimelineValidationErrors } from '@utils/life-timeline-validation';
import { describe, expect, it } from 'vitest';

const context = {
  currentYear: 2026,
  knownPointSlugs: new Set(['home']),
  startYear: 1974,
};

function entry(marker: string | undefined): LifeTimelineEntry {
  return {
    locations: [{ point: 'home', ...(marker ? { marker } : {}) }],
    title: 'Ein Moment',
    year: 1980,
  };
}

describe('life-timeline marker styles', () => {
  it('accepts every registered style and no style at all', () => {
    for (const slug of [...LIFE_TIMELINE_MARKER_STYLE_SLUGS, undefined]) {
      expect(getLifeTimelineValidationErrors([entry(slug)], context)).toEqual(
        [],
      );
    }
  });

  it('rejects an unknown style slug and lists the registered ones', () => {
    const [error] = getLifeTimelineValidationErrors(
      [entry('sparkle')],
      context,
    );
    expect(error).toContain('unknown marker style "sparkle"');
    expect(error).toContain(LIFE_TIMELINE_MARKER_STYLE_SLUGS.join(', '));
  });

  it('keeps the role-based look when no style is set', () => {
    expect(resolveMarkerAppearance({}, { isFinale: false })).toEqual({
      effect: 'none',
      icon: undefined,
      size: 'md',
      tone: 'primary',
    });
    expect(
      resolveMarkerAppearance({ role: 'context' }, { isFinale: true }),
    ).toMatchObject({ effect: 'none', tone: 'muted' });
    expect(resolveMarkerAppearance({}, { isFinale: true }).effect).toBe(
      'finale',
    );
  });

  it('lets a style override the role and the finale ping', () => {
    expect(
      resolveMarkerAppearance(
        { marker: 'uncertain', role: 'primary' },
        { isFinale: true },
      ),
    ).toEqual({
      effect: 'flicker',
      icon: 'question',
      size: 'md',
      tone: 'muted',
    });
    // `home` sets no effect, so the finale keeps its ping.
    expect(
      resolveMarkerAppearance({ marker: 'home' }, { isFinale: true }).effect,
    ).toBe('finale');
  });

  it('gives every style an editor label and a description', () => {
    for (const style of Object.values(LIFE_TIMELINE_MARKER_STYLES)) {
      expect(style.label.length).toBeGreaterThan(0);
      expect(style.description.length).toBeGreaterThan(0);
    }
  });
});
