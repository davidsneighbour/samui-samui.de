import {
  type EditorState,
  fromEditorState,
  moveEntryWithinYear,
  renamePointSlug,
  suggestSlug,
  toEditorState,
  uniqueSlug,
} from '@components/features/life-timeline/editor/editor-state';
import type {
  LifeTimelineCamera,
  LifeTimelineEntry,
} from '@config/life-timeline';
import type { MapPoint } from '@config/maps';
import {
  getLifeTimelineEditorErrors,
  type LifeTimelineEditorData,
  normaliseLifeTimelineEditorData,
} from '@utils/life-timeline-editor';
import { describe, expect, it } from 'vitest';

const context = { currentYear: 2026, startYear: 1974 };

function point(slug: string, overrides: Partial<MapPoint> = {}): MapPoint {
  return {
    description: '',
    latitude: 9.5,
    longitude: 100,
    slug,
    tags: [],
    title: slug,
    ...overrides,
  };
}

function entry(
  year: number,
  title: string,
  overrides: Partial<LifeTimelineEntry> = {},
): LifeTimelineEntry {
  return { locations: [{ point: 'home' }], title, year, ...overrides };
}

function data(
  entries: LifeTimelineEntry[],
  points: MapPoint[] = [point('home'), point('away')],
): LifeTimelineEditorData {
  return { entries, points };
}

describe('life-timeline editor rules', () => {
  it('accepts several moments and several map points in one year', () => {
    const draft = data([
      entry(1975, 'Geburt'),
      entry(1975, 'Taufe', {
        locations: [{ point: 'home' }, { point: 'away', role: 'context' }],
      }),
    ]);
    expect(getLifeTimelineEditorErrors(draft, context)).toEqual([]);
  });

  it('runs the same validation as the /timeline/ loader', () => {
    const errors = getLifeTimelineEditorErrors(
      data([entry(1960, 'Zu früh')]),
      context,
    );
    expect(errors.some((error) => error.includes('before 1974'))).toBe(true);
  });

  it('rejects a draft that is not the expected shape', () => {
    expect(getLifeTimelineEditorErrors({ entries: [] }, context)).toHaveLength(
      1,
    );
    expect(
      getLifeTimelineEditorErrors(
        { entries: [{ year: '1975' }], points: [] },
        context,
      ),
    ).toEqual(['entry 1 does not match the timeline schema.']);
  });

  it('rejects bad map points: slug format, duplicates, coordinates', () => {
    const errors = getLifeTimelineEditorErrors(
      data(
        [entry(1975, 'Geburt')],
        [
          point('home'),
          point('home'),
          point('Bad Slug'),
          point('far', { latitude: 120 }),
        ],
      ),
      context,
    );
    expect(errors).toEqual(
      expect.arrayContaining([
        'map point "home": the slug is used more than once.',
        'map point "Bad Slug": the slug must use lowercase letters, digits, and single hyphens.',
        'map point "far": "latitude" must be between -90 and 90.',
      ]),
    );
  });

  it('rejects the same map point twice in one entry and a journey without a route', () => {
    const errors = getLifeTimelineEditorErrors(
      data([
        entry(1975, 'Doppelt', {
          locations: [{ point: 'home' }, { point: 'home' }],
          transition: { type: 'journey' },
        }),
      ]),
      context,
    );
    expect(errors).toEqual(
      expect.arrayContaining([
        'life-timeline entry (year 1975): map point "home" is listed more than once.',
        'life-timeline entry (year 1975): a "journey" transition needs a route with "from" and "to".',
      ]),
    );
  });

  it('normalises a draft: drops unset values and keeps same-year order', () => {
    const normalised = normaliseLifeTimelineEditorData(
      data([
        entry(2000, '  Später  ', {
          // The form's patch helper leaves cleared fields as `undefined`.
          camera: {
            pitch: undefined,
            zoom: 6,
          } as unknown as LifeTimelineCamera,
          currentLocation: false,
          description: '',
        }),
        entry(1975, 'Erster'),
        entry(1975, 'Zweiter', {
          transition: { showPreviousLocation: false },
        }),
      ]),
    );
    expect(normalised.entries).toEqual([
      { locations: [{ point: 'home' }], title: 'Erster', year: 1975 },
      { locations: [{ point: 'home' }], title: 'Zweiter', year: 1975 },
      {
        camera: { zoom: 6 },
        locations: [{ point: 'home' }],
        title: 'Später',
        year: 2000,
      },
    ]);
  });
});

describe('life-timeline editor state', () => {
  function state(): EditorState {
    return toEditorState(
      data([
        entry(1975, 'A'),
        entry(1975, 'B', {
          transition: {
            route: { from: 'home', to: 'away', transport: 'plane' },
            type: 'journey',
          },
        }),
        entry(1980, 'C'),
      ]),
    );
  }

  it('moves an entry only within its own year', () => {
    const initial = state();
    const [first, second, third] = initial.entries;
    if (!first || !second || !third) throw new Error('fixture');

    const swapped = moveEntryWithinYear(initial.entries, second.id, -1);
    expect(swapped.map((item) => item.entry.title)).toEqual(['B', 'A', 'C']);

    const unchanged = moveEntryWithinYear(initial.entries, third.id, -1);
    expect(unchanged.map((item) => item.entry.title)).toEqual(['A', 'B', 'C']);
  });

  it('renames a point slug in every location and journey end', () => {
    const initial = state();
    const home = initial.points.find((item) => item.point.slug === 'home');
    if (!home) throw new Error('fixture');

    const renamed = fromEditorState(
      renamePointSlug(initial, home.id, 'zuhause'),
    );
    expect(renamed.points.map((item) => item.slug)).toEqual([
      'zuhause',
      'away',
    ]);
    expect(
      renamed.entries.every((item) => item.locations[0]?.point === 'zuhause'),
    ).toBe(true);
    expect(renamed.entries[1]?.transition?.route?.from).toBe('zuhause');
  });

  it('suggests slugs with transliterated umlauts and keeps them unique', () => {
    expect(suggestSlug('Großraum München')).toBe('grossraum-muenchen');
    expect(suggestSlug('Ko Phangan (Thailand)')).toBe('ko-phangan-thailand');
    expect(uniqueSlug('home', state().points)).toBe('home-2');
  });
});
