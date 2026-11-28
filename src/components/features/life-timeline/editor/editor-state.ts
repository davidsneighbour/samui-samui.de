// Pure state helpers for the dev-only timeline editor. Entries and points get
// client-only ids so React keys stay stable while years, order, and slugs
// change. The ids never reach the saved JSON.

import type {
  LifeTimelineEntry,
  LifeTimelineLocation,
} from '@config/life-timeline';
import type { MapPoint } from '@config/maps';
import {
  type LifeTimelineEditorData,
  sortLifeTimelineEntries,
} from '@utils/life-timeline-editor';
import { slugify } from '@utils/slugify';

export interface EditorEntry {
  id: string;
  entry: LifeTimelineEntry;
}

export interface EditorPoint {
  id: string;
  point: MapPoint;
}

export interface EditorState {
  entries: EditorEntry[];
  points: EditorPoint[];
}

let nextId = 0;
export function createEditorId(prefix: string): string {
  nextId += 1;
  return `${prefix}-${nextId}`;
}

export function toEditorState(data: LifeTimelineEditorData): EditorState {
  return {
    entries: sortLifeTimelineEntries(data.entries).map((entry) => ({
      entry,
      id: createEditorId('entry'),
    })),
    points: data.points.map((point) => ({
      id: createEditorId('point'),
      point,
    })),
  };
}

export function fromEditorState(state: EditorState): LifeTimelineEditorData {
  return {
    entries: state.entries.map((item) => item.entry),
    points: state.points.map((item) => item.point),
  };
}

/** Keeps entries sorted by year; entries in the same year keep their order. */
export function sortEditorEntries(
  entries: readonly EditorEntry[],
): EditorEntry[] {
  return [...entries].sort((a, b) => a.entry.year - b.entry.year);
}

/** Groups entries by year, in year order, for the sidebar. */
export function groupEditorEntriesByYear(
  entries: readonly EditorEntry[],
): { year: number; entries: EditorEntry[] }[] {
  const groups = new Map<number, EditorEntry[]>();
  for (const item of sortEditorEntries(entries)) {
    const group = groups.get(item.entry.year) ?? [];
    group.push(item);
    groups.set(item.entry.year, group);
  }
  return [...groups.entries()].map(([year, items]) => ({
    entries: items,
    year,
  }));
}

/**
 * Moves an entry one step up or down among the entries of the same year.
 * The order inside a year is the playback order on `/timeline/`.
 */
export function moveEntryWithinYear(
  entries: readonly EditorEntry[],
  id: string,
  direction: -1 | 1,
): EditorEntry[] {
  const sorted = sortEditorEntries(entries);
  const index = sorted.findIndex((item) => item.id === id);
  const target = index + direction;
  const current = sorted[index];
  const neighbour = sorted[target];
  if (!current || !neighbour || neighbour.entry.year !== current.entry.year) {
    return sorted;
  }
  sorted[index] = neighbour;
  sorted[target] = current;
  return sorted;
}

export function moveItem<T>(
  items: readonly T[],
  index: number,
  direction: -1 | 1,
): T[] {
  const target = index + direction;
  if (target < 0 || target >= items.length) return [...items];
  const next = [...items];
  const [item] = next.splice(index, 1);
  if (item !== undefined) next.splice(target, 0, item);
  return next;
}

function renameInEntry(
  entry: LifeTimelineEntry,
  from: string,
  to: string,
): LifeTimelineEntry {
  const locations = entry.locations.map(
    (location): LifeTimelineLocation =>
      location.point === from ? { ...location, point: to } : location,
  );
  const route = entry.transition?.route;
  if (!route || (route.from !== from && route.to !== from)) {
    return { ...entry, locations };
  }
  return {
    ...entry,
    locations,
    transition: {
      ...entry.transition,
      route: {
        ...route,
        from: route.from === from ? to : route.from,
        to: route.to === from ? to : route.to,
      },
    },
  };
}

/** Renames a map point and updates every entry that references the old slug. */
export function renamePointSlug(
  state: EditorState,
  pointId: string,
  nextSlug: string,
): EditorState {
  const target = state.points.find((item) => item.id === pointId);
  if (!target) return state;
  const previousSlug = target.point.slug;
  return {
    entries: state.entries.map((item) => ({
      ...item,
      entry: renameInEntry(item.entry, previousSlug, nextSlug),
    })),
    points: state.points.map((item) =>
      item.id === pointId
        ? { ...item, point: { ...item.point, slug: nextSlug } }
        : item,
    ),
  };
}

/** Counts how many entries use each map-point slug (as a location or a journey end). */
export function countPointUsage(
  entries: readonly EditorEntry[],
): Map<string, number> {
  const usage = new Map<string, number>();
  for (const { entry } of entries) {
    const slugs = new Set(entry.locations.map((location) => location.point));
    const route = entry.transition?.route;
    if (route) {
      slugs.add(route.from);
      slugs.add(route.to);
    }
    for (const slug of slugs) usage.set(slug, (usage.get(slug) ?? 0) + 1);
  }
  return usage;
}

/**
 * Turns a title into a map-point slug suggestion, e.g. "München" → "muenchen".
 * German umlauts are transliterated first, because `slugify` drops every
 * non-ASCII letter.
 */
export function suggestSlug(title: string): string {
  return slugify(
    title
      .toLowerCase()
      .replaceAll('ä', 'ae')
      .replaceAll('ö', 'oe')
      .replaceAll('ü', 'ue')
      .replaceAll('ß', 'ss')
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, ''),
  );
}

/** A slug based on `base` that no existing point uses yet. */
export function uniqueSlug(
  base: string,
  points: readonly EditorPoint[],
): string {
  const taken = new Set(points.map((item) => item.point.slug));
  const root = base || 'ort';
  if (!taken.has(root)) return root;
  let counter = 2;
  while (taken.has(`${root}-${counter}`)) counter += 1;
  return `${root}-${counter}`;
}
