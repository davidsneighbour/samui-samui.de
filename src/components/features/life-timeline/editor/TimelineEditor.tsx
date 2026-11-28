// Dev-only editor for src/data/life-timeline.json and src/data/map-points.json.
// Rendered by src/dev/timeline-editor.astro, which only exists on `astro dev`.
// See documentation/features/life-timeline-editor.md.

import type { MapViewport } from '@components/ui/map';
import type { LifeTimelineEntry } from '@config/life-timeline';
import type { MapPoint } from '@config/maps';
import {
  getLifeTimelineEditorErrors,
  type LifeTimelineEditorData,
  normaliseLifeTimelineEditorData,
} from '@utils/life-timeline-editor';
import { ExternalLink, RotateCcw, Save } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  type EditorCoordinate,
  EditorMap,
  type EditorMapFocus,
} from './EditorMap';
import { type CameraView, EntryForm } from './EntryForm';
import { EntryList } from './EntryList';
import {
  countPointUsage,
  createEditorId,
  type EditorState,
  fromEditorState,
  groupEditorEntriesByYear,
  moveEntryWithinYear,
  renamePointSlug,
  sortEditorEntries,
  toEditorState,
} from './editor-state';
import { buttonClass } from './fields';
import { type NewPointRequest, PointsPanel } from './PointsPanel';

interface TimelineEditorProps {
  apiPath: string;
  currentYear: number;
  startYear: number;
}

type Status =
  | { kind: 'loading' }
  | { kind: 'ready' }
  | { kind: 'saving' }
  | { kind: 'saved'; warnings: string[] }
  | { kind: 'error'; message: string };

interface ApiResponse {
  data?: LifeTimelineEditorData;
  errors?: string[];
  warnings?: string[];
}

async function requestApi(
  apiPath: string,
  init?: RequestInit,
): Promise<{ ok: boolean; body: ApiResponse }> {
  const response = await fetch(apiPath, {
    ...init,
    headers: { Accept: 'application/json', ...init?.headers },
  });
  const body = (await response.json()) as ApiResponse;
  return { body, ok: response.ok };
}

/**
 * A save rewrites files that the dev server watches, and the dev server then
 * reloads this page. This marker carries the selection and the "saved" state
 * across that reload. It is honoured for a short time only, so a later manual
 * reload starts fresh.
 */
const RESTORE_KEY = 'samui:timeline-editor:restore';
const RESTORE_MAX_AGE_MS = 15_000;

interface RestoreMarker {
  entry?: { year: number; index: number } | undefined;
  pointSlug?: string | undefined;
  savedAt: number;
}

function readRestoreMarker(): RestoreMarker | undefined {
  try {
    const raw = window.sessionStorage.getItem(RESTORE_KEY);
    window.sessionStorage.removeItem(RESTORE_KEY);
    if (!raw) return undefined;
    const marker = JSON.parse(raw) as RestoreMarker;
    return Date.now() - marker.savedAt < RESTORE_MAX_AGE_MS
      ? marker
      : undefined;
  } catch {
    return undefined;
  }
}

function writeRestoreMarker(marker: RestoreMarker | undefined): void {
  try {
    if (marker) {
      window.sessionStorage.setItem(RESTORE_KEY, JSON.stringify(marker));
    } else {
      window.sessionStorage.removeItem(RESTORE_KEY);
    }
  } catch {
    // Storage can be unavailable; the editor then starts at the first entry.
  }
}

/** The editor's state as the exact JSON that would be saved, for change detection. */
function snapshot(state: EditorState): string {
  return JSON.stringify(
    normaliseLifeTimelineEditorData(fromEditorState(state)),
  );
}

export function TimelineEditor({
  apiPath,
  currentYear,
  startYear,
}: TimelineEditorProps) {
  const [state, setState] = useState<EditorState | undefined>(undefined);
  const [savedSnapshot, setSavedSnapshot] = useState('');
  const [status, setStatus] = useState<Status>({ kind: 'loading' });
  const [serverErrors, setServerErrors] = useState<string[]>([]);
  const [selectedEntryId, setSelectedEntryId] = useState<string | undefined>(
    undefined,
  );
  const [selectedPointId, setSelectedPointId] = useState<string | undefined>(
    undefined,
  );
  const [picked, setPicked] = useState<EditorCoordinate | undefined>(undefined);
  const [focus, setFocus] = useState<EditorMapFocus | undefined>(undefined);
  const viewportRef = useRef<MapViewport | undefined>(undefined);
  const savingRef = useRef(false);

  const load = useCallback(async () => {
    setStatus({ kind: 'loading' });
    try {
      const { ok, body } = await requestApi(apiPath);
      if (!ok || !body.data)
        throw new Error(body.errors?.join('\n') ?? 'No data.');
      const next = toEditorState(body.data);
      const marker = readRestoreMarker();
      const restoredEntry = marker?.entry
        ? next.entries.filter((item) => item.entry.year === marker.entry?.year)[
            marker.entry.index
          ]
        : undefined;
      const restoredPoint = next.points.find(
        (item) => item.point.slug === marker?.pointSlug,
      );
      setState(next);
      setSavedSnapshot(snapshot(next));
      setSelectedEntryId((restoredEntry ?? next.entries[0])?.id);
      setSelectedPointId(restoredPoint?.id);
      setServerErrors([]);
      setStatus(marker ? { kind: 'saved', warnings: [] } : { kind: 'ready' });
    } catch (error) {
      setStatus({
        kind: 'error',
        message: `Could not load the data: ${String(error)}`,
      });
    }
  }, [apiPath]);

  useEffect(() => {
    void load();
  }, [load]);

  const draft = useMemo(
    () =>
      state
        ? normaliseLifeTimelineEditorData(fromEditorState(state))
        : undefined,
    [state],
  );
  const errors = useMemo(
    () =>
      draft
        ? getLifeTimelineEditorErrors(draft, { currentYear, startYear })
        : [],
    [draft, currentYear, startYear],
  );
  const isDirty = Boolean(state) && JSON.stringify(draft) !== savedSnapshot;

  // A refused save stays visible until the next edit; then the live
  // validation takes over again.
  useEffect(() => {
    setServerErrors([]);
    setStatus((current) =>
      current.kind === 'error' ? { kind: 'ready' } : current,
    );
  }, [state]);

  useEffect(() => {
    if (!isDirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      // The dev server reloads the page while a save is in flight; the data
      // is on disk by then, so there is nothing to warn about.
      if (!savingRef.current) event.preventDefault();
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isDirty]);

  const yearsWithErrors = useMemo(() => {
    const years = new Set<number>();
    for (const error of errors) {
      for (const match of error.matchAll(/year (\d{4})/g))
        years.add(Number(match[1]));
    }
    return years;
  }, [errors]);

  if (!state) {
    return (
      <div className="mx-auto max-w-3xl p-8">
        <h1 className="text-3xl font-bold">Timeline editor</h1>
        <p className="mt-4" role="status">
          {status.kind === 'error'
            ? status.message
            : 'Loading the timeline data …'}
        </p>
      </div>
    );
  }

  const selectedEntry = state.entries.find(
    (item) => item.id === selectedEntryId,
  );
  const usage = countPointUsage(state.entries);
  const activeSlugs = new Set(
    selectedEntry?.entry.locations.map((location) => location.point),
  );
  const sameYear = selectedEntry
    ? sortEditorEntries(state.entries).filter(
        (item) => item.entry.year === selectedEntry.entry.year,
      )
    : [];
  const lastYear = groupEditorEntriesByYear(state.entries).at(-1)?.year;
  const suggestedYear = Math.min(
    currentYear,
    lastYear === undefined ? startYear : lastYear + 1,
  );

  const updateEntry = (id: string, entry: LifeTimelineEntry) =>
    setState(
      (current) =>
        current && {
          ...current,
          entries: current.entries.map((item) =>
            item.id === id ? { ...item, entry } : item,
          ),
        },
    );

  const addEntry = (year: number) => {
    // Start from the place of the latest earlier entry: most new entries
    // continue where the story last was.
    const previous = sortEditorEntries(state.entries)
      .filter((item) => item.entry.year <= year)
      .at(-1);
    const item = {
      entry: {
        locations: previous ? [...previous.entry.locations] : [],
        title: '',
        year,
      },
      id: createEditorId('entry'),
    };
    setState({
      ...state,
      entries: sortEditorEntries([...state.entries, item]),
    });
    setSelectedEntryId(item.id);
  };

  const duplicateEntry = (id: string) => {
    const index = state.entries.findIndex((item) => item.id === id);
    const source = state.entries[index];
    if (!source) return;
    const copy = {
      entry: structuredClone(source.entry),
      id: createEditorId('entry'),
    };
    // A copy of a period would overlap the original, so the copy is a moment.
    delete copy.entry.endYear;
    delete copy.entry.currentLocation;
    const entries = [...state.entries];
    entries.splice(index + 1, 0, copy);
    setState({ ...state, entries });
    setSelectedEntryId(copy.id);
  };

  const deleteEntry = (id: string) => {
    const item = state.entries.find((entry) => entry.id === id);
    if (!item) return;
    const name = item.entry.title?.trim() || 'this entry';
    if (
      !window.confirm(
        `Delete "${name}" (${item.entry.year})? This takes effect when you save.`,
      )
    ) {
      return;
    }
    const entries = state.entries.filter((entry) => entry.id !== id);
    setState({ ...state, entries });
    setSelectedEntryId(sortEditorEntries(entries)[0]?.id);
  };

  const focusSlug = (slug: string) => {
    const item = state.points.find(({ point }) => point.slug === slug);
    if (!item) return;
    setSelectedPointId(item.id);
    setFocus({
      latitude: item.point.latitude,
      longitude: item.point.longitude,
      token: Date.now(),
      zoom: item.point.zoom,
    });
  };

  const createPoint = ({ slug, title, addToEntry }: NewPointRequest) => {
    if (!picked) return;
    const point: MapPoint = {
      description: '',
      latitude: picked.latitude,
      longitude: picked.longitude,
      slug,
      tags: [],
      title: title.trim(),
    };
    const item = { id: createEditorId('point'), point };
    const entries =
      addToEntry && selectedEntry
        ? state.entries.map((entry) =>
            entry.id === selectedEntry.id
              ? {
                  ...entry,
                  entry: {
                    ...entry.entry,
                    locations: [...entry.entry.locations, { point: slug }],
                  },
                }
              : entry,
          )
        : state.entries;
    setState({ entries, points: [...state.points, item] });
    setSelectedPointId(item.id);
    setPicked(undefined);
  };

  const updatePoint = (id: string, point: MapPoint) =>
    setState({
      ...state,
      points: state.points.map((item) =>
        item.id === id ? { ...item, point } : item,
      ),
    });

  const save = async () => {
    if (!draft || errors.length > 0) return;
    setStatus({ kind: 'saving' });
    setServerErrors([]);
    savingRef.current = true;
    writeRestoreMarker({
      entry: selectedEntry
        ? {
            index: sameYear.findIndex((item) => item.id === selectedEntry.id),
            year: selectedEntry.entry.year,
          }
        : undefined,
      pointSlug: state.points.find((item) => item.id === selectedPointId)?.point
        .slug,
      savedAt: Date.now(),
    });
    try {
      const { ok, body } = await requestApi(apiPath, {
        body: JSON.stringify(draft),
        headers: { 'Content-Type': 'application/json' },
        method: 'PUT',
      });
      if (!ok) {
        writeRestoreMarker(undefined);
        setServerErrors(body.errors ?? ['The save failed.']);
        setStatus({
          kind: 'error',
          message: 'The dev server refused the save.',
        });
        return;
      }
      setSavedSnapshot(JSON.stringify(draft));
      setStatus({ kind: 'saved', warnings: body.warnings ?? [] });
    } catch (error) {
      writeRestoreMarker(undefined);
      setStatus({
        kind: 'error',
        message: `The save failed: ${String(error)}`,
      });
    } finally {
      savingRef.current = false;
    }
  };

  const reload = () => {
    if (
      isDirty &&
      !window.confirm('Discard the unsaved changes and reload the files?')
    )
      return;
    void load();
  };

  const getMapView = (): CameraView | undefined => {
    const viewport = viewportRef.current;
    if (!viewport) return undefined;
    return {
      bearing: Number(viewport.bearing.toFixed(1)),
      pitch: Number(viewport.pitch.toFixed(1)),
      zoom: Number(viewport.zoom.toFixed(2)),
    };
  };

  const statusText = (() => {
    if (status.kind === 'saving') return 'Saving …';
    if (status.kind === 'error') return status.message;
    if (errors.length > 0)
      return `${errors.length} problem${errors.length === 1 ? '' : 's'} to fix before saving`;
    if (isDirty) return 'Unsaved changes';
    if (status.kind === 'saved') return 'Saved to src/data/';
    return 'No changes';
  })();

  const shownErrors = serverErrors.length > 0 ? serverErrors : errors;
  const saveWarnings = status.kind === 'saved' ? status.warnings : [];

  return (
    <div className="flex min-h-svh flex-col">
      <header className="sticky top-0 z-20 flex flex-wrap items-center gap-3 border-b border-border/30 bg-background px-4 py-3">
        <h1 className="text-xl font-bold">Timeline editor</h1>
        <p className="text-sm text-foreground/80" role="status">
          {statusText}
        </p>
        <div className="ml-auto flex flex-wrap gap-2">
          <a
            href="/timeline/"
            target="_blank"
            rel="noopener"
            className={buttonClass('ghost', 'sm')}
          >
            <ExternalLink aria-hidden="true" className="size-4" />
            Open /timeline/
          </a>
          <button
            type="button"
            className={buttonClass('ghost', 'sm')}
            onClick={reload}
          >
            <RotateCcw aria-hidden="true" className="size-4" />
            Reload files
          </button>
          <button
            type="button"
            className={buttonClass('default', 'sm')}
            disabled={!isDirty || errors.length > 0 || status.kind === 'saving'}
            onClick={() => void save()}
          >
            <Save aria-hidden="true" className="size-4" />
            Save
          </button>
        </div>
      </header>

      {(shownErrors.length > 0 || saveWarnings.length > 0) && (
        <div className="border-b border-border/30 bg-card px-4 py-3 text-card-foreground">
          {shownErrors.length > 0 && (
            <>
              <h2 className="text-base font-bold">Fix these before saving</h2>
              <ul className="mt-2 list-disc pl-5 text-sm">
                {shownErrors.map((error) => (
                  <li key={error}>{error}</li>
                ))}
              </ul>
            </>
          )}
          {saveWarnings.map((warning) => (
            <p key={warning} className="text-sm">
              {warning}
            </p>
          ))}
        </div>
      )}

      <div className="grid flex-1 gap-4 p-4 lg:grid-cols-[16rem_minmax(0,1fr)] xl:grid-cols-[17rem_minmax(0,1fr)_minmax(0,1fr)]">
        <div className="rounded-(--radius) bg-card p-4 text-card-foreground scheme-light lg:row-span-2 xl:row-span-1">
          <EntryList
            entries={state.entries}
            selectedEntryId={selectedEntryId}
            yearsWithErrors={yearsWithErrors}
            suggestedYear={suggestedYear}
            onSelect={setSelectedEntryId}
            onAdd={addEntry}
            onMove={(id, direction) =>
              setState({
                ...state,
                entries: moveEntryWithinYear(state.entries, id, direction),
              })
            }
          />
        </div>

        <div className="rounded-(--radius) bg-card p-4 text-card-foreground scheme-light">
          {selectedEntry ? (
            <EntryForm
              key={selectedEntry.id}
              entry={selectedEntry.entry}
              points={state.points}
              positionInYear={{
                count: sameYear.length,
                index: sameYear.findIndex(
                  (item) => item.id === selectedEntry.id,
                ),
              }}
              onChange={(entry) => updateEntry(selectedEntry.id, entry)}
              onDuplicate={() => duplicateEntry(selectedEntry.id)}
              onDelete={() => deleteEntry(selectedEntry.id)}
              onFocusPoint={focusSlug}
              getMapView={getMapView}
            />
          ) : (
            <p className="text-muted-foreground">
              Select an entry, or add one for a year.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-4 xl:sticky xl:top-20 xl:max-h-[calc(100svh-6rem)] xl:self-start xl:overflow-y-auto">
          <div className="h-[50svh] min-h-80 shrink-0 overflow-hidden rounded-(--radius)">
            <EditorMap
              points={state.points}
              activeSlugs={activeSlugs}
              selectedPointId={selectedPointId}
              picked={picked}
              focus={focus}
              onPick={setPicked}
              onSelectPoint={setSelectedPointId}
              onViewportChange={(viewport) => {
                viewportRef.current = viewport;
              }}
            />
          </div>
          <div className="rounded-(--radius) bg-card p-4 text-card-foreground scheme-light">
            <PointsPanel
              points={state.points}
              usage={usage}
              selectedPointId={selectedPointId}
              picked={picked}
              hasSelectedEntry={Boolean(selectedEntry)}
              onSelect={setSelectedPointId}
              onChange={updatePoint}
              onRename={(id, slug) =>
                setState(renamePointSlug(state, id, slug))
              }
              onDelete={(id) => {
                setState({
                  ...state,
                  points: state.points.filter((item) => item.id !== id),
                });
                setSelectedPointId(undefined);
              }}
              onCreate={createPoint}
              onMoveToPicked={(id) => {
                const item = state.points.find((point) => point.id === id);
                if (!item || !picked) return;
                updatePoint(id, { ...item.point, ...picked });
                setPicked(undefined);
              }}
              onClearPicked={() => setPicked(undefined)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
