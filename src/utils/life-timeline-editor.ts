// Shared rules for the dev-only /timeline/editor/ page (see
// documentation/features/life-timeline-editor.md). The browser uses them for
// live feedback; the dev-server save endpoint runs them again before it
// writes src/data/life-timeline.json and src/data/map-points.json, so an
// invalid draft can never reach the files that `/timeline/` loads.
//
// This module MUST stay free of imports from src/data/*: those modules read
// and validate the JSON files at import time and throw when they are invalid.

import type { LifeTimelineEntry } from '@config/life-timeline';
import type { MapPoint } from '@config/maps';
import {
  getLifeTimelineValidationErrors,
  isLifeTimelineEntry,
} from '@utils/life-timeline-validation';
import {
  isMapPoint,
  isValidLatitude,
  isValidLongitude,
  isValidZoom,
} from '@utils/map-validation';

export interface LifeTimelineEditorData {
  entries: LifeTimelineEntry[];
  points: MapPoint[];
}

export interface LifeTimelineEditorContext {
  currentYear: number;
  startYear: number;
}

/** Lowercase ASCII words joined by single hyphens, e.g. `koh-samui`. */
export const MAP_POINT_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Removes values that only mean "not set": `undefined`, empty strings,
 * `false`, non-finite numbers, and objects that are empty after pruning.
 * Every boolean flag in the timeline schema defaults to `false`, so dropping
 * `false` never changes behaviour. Arrays are kept (also when empty), because
 * `locations` and `tags` are required fields.
 */
function prune(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(prune).filter((item) => item !== undefined);
  }
  if (isPlainObject(value)) {
    const result: Record<string, unknown> = {};
    for (const [key, child] of Object.entries(value)) {
      const pruned = prune(child);
      if (pruned !== undefined) result[key] = pruned;
    }
    return Object.keys(result).length > 0 ? result : undefined;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  }
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : undefined;
  }
  if (value === false) return undefined;
  return value;
}

/** Strips unset values from one entry so the saved JSON only lists what was authored. */
export function normaliseLifeTimelineEntry(
  entry: LifeTimelineEntry,
): LifeTimelineEntry {
  const pruned = prune(entry) as Partial<LifeTimelineEntry> | undefined;
  return {
    ...pruned,
    locations: pruned?.locations ?? [],
    year: entry.year,
  } as LifeTimelineEntry;
}

/** Strips unset optional values from one map point; required strings stay, also when empty. */
export function normaliseMapPoint(point: MapPoint): MapPoint {
  const tags = point.tags.map((tag) => tag.trim()).filter(Boolean);
  const result: MapPoint = {
    description: point.description.trim(),
    latitude: point.latitude,
    longitude: point.longitude,
    slug: point.slug.trim(),
    tags,
    title: point.title.trim(),
  };
  if (point.zoom !== undefined && Number.isFinite(point.zoom)) {
    result.zoom = point.zoom;
  }
  return result;
}

/**
 * Sorts entries by year. `Array.prototype.sort` is stable, so entries that
 * share a year keep their order: that order is the playback order on
 * `/timeline/` (see "Multiple moments per year" in life-timeline.md).
 */
export function sortLifeTimelineEntries(
  entries: readonly LifeTimelineEntry[],
): LifeTimelineEntry[] {
  return [...entries].sort((a, b) => a.year - b.year);
}

/** Normalises and sorts a whole draft into the exact shape that is written to disk. */
export function normaliseLifeTimelineEditorData(
  data: LifeTimelineEditorData,
): LifeTimelineEditorData {
  return {
    entries: sortLifeTimelineEntries(
      data.entries.map(normaliseLifeTimelineEntry),
    ),
    points: data.points.map(normaliseMapPoint),
  };
}

function getMapPointErrors(points: readonly MapPoint[]): string[] {
  const errors: string[] = [];
  const seen = new Set<string>();

  for (const point of points) {
    const label = `map point "${point.slug}"`;
    if (!MAP_POINT_SLUG_PATTERN.test(point.slug)) {
      errors.push(
        `${label}: the slug must use lowercase letters, digits, and single hyphens.`,
      );
    }
    if (seen.has(point.slug)) {
      errors.push(`${label}: the slug is used more than once.`);
    }
    seen.add(point.slug);
    if (point.title.trim().length === 0) {
      errors.push(`${label}: "title" must not be empty.`);
    }
    if (!isValidLatitude(point.latitude)) {
      errors.push(`${label}: "latitude" must be between -90 and 90.`);
    }
    if (!isValidLongitude(point.longitude)) {
      errors.push(`${label}: "longitude" must be between -180 and 180.`);
    }
    if (point.zoom !== undefined && !isValidZoom(point.zoom)) {
      errors.push(`${label}: "zoom" (${point.zoom}) is out of range.`);
    }
  }

  return errors;
}

/** Rules the editor can break but hand-written JSON rarely does. */
function getEditorOnlyEntryErrors(
  entries: readonly LifeTimelineEntry[],
): string[] {
  const errors: string[] = [];

  for (const entry of entries) {
    const label = `life-timeline entry (year ${entry.year})`;
    const slugs = entry.locations.map((location) => location.point);
    const duplicates = slugs.filter(
      (slug, index) => slugs.indexOf(slug) !== index,
    );
    for (const slug of new Set(duplicates)) {
      errors.push(`${label}: map point "${slug}" is listed more than once.`);
    }
    if (entry.transition?.type === 'journey' && !entry.transition.route) {
      errors.push(
        `${label}: a "journey" transition needs a route with "from" and "to".`,
      );
    }
  }

  return errors;
}

/**
 * Every rule a draft must pass before the save endpoint writes it: the JSON
 * shape, the map-point rules, and the same `getLifeTimelineValidationErrors`
 * check that `src/data/life-timeline.ts` runs when `/timeline/` loads.
 */
export function getLifeTimelineEditorErrors(
  data: unknown,
  context: LifeTimelineEditorContext,
): string[] {
  if (
    !isPlainObject(data) ||
    !Array.isArray(data['entries']) ||
    !Array.isArray(data['points'])
  ) {
    return ['The draft must be an object with "entries" and "points" arrays.'];
  }

  const errors: string[] = [];
  const entries = data['entries'];
  const points = data['points'];

  entries.forEach((entry, index) => {
    if (!isLifeTimelineEntry(entry)) {
      errors.push(`entry ${index + 1} does not match the timeline schema.`);
    }
  });
  points.forEach((point, index) => {
    if (!isMapPoint(point)) {
      errors.push(
        `map point ${index + 1} does not match the map-point schema.`,
      );
    }
  });
  if (errors.length > 0) return errors;

  const typedEntries = entries as LifeTimelineEntry[];
  const typedPoints = points as MapPoint[];

  errors.push(...getMapPointErrors(typedPoints));
  errors.push(...getEditorOnlyEntryErrors(typedEntries));
  errors.push(
    ...getLifeTimelineValidationErrors(typedEntries, {
      currentYear: context.currentYear,
      knownPointSlugs: new Set(typedPoints.map((point) => point.slug)),
      startYear: context.startYear,
    }),
  );

  return errors;
}

/** Map points still referenced by an entry, as a location or a journey end. */
export function getReferencedPointSlugs(
  entries: readonly LifeTimelineEntry[],
): Set<string> {
  const slugs = new Set<string>();
  for (const entry of entries) {
    for (const location of entry.locations) slugs.add(location.point);
    const route = entry.transition?.route;
    if (route) {
      slugs.add(route.from);
      slugs.add(route.to);
    }
  }
  return slugs;
}
