import {
  LIFE_TIMELINE_CONFIG,
  type LifeTimelineCamera,
  type LifeTimelineCameraPadding,
  type LifeTimelineEntry,
  type LifeTimelineJourney,
  type LifeTimelineLocation,
  type LifeTimelineLocationRole,
  type LifeTimelineTransition,
  type LifeTimelineTransitionType,
} from '@config/life-timeline';
import {
  LIFE_TIMELINE_MARKER_STYLE_SLUGS,
  LIFE_TIMELINE_MARKER_STYLES,
} from '@config/life-timeline-markers';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  LocateFixed,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { LifeTimelineMarkerGlyph } from '../LifeTimelineMarkerGlyph';
import { getMarkerStyle, resolveMarkerAppearance } from '../marker-appearance';
import { useReducedMotion } from '../useReducedMotion';
import type { EditorPoint } from './editor-state';
import {
  buttonClass,
  CheckboxField,
  FieldSection,
  NumberField,
  SelectField,
  TextAreaField,
  TextField,
} from './fields';

export interface CameraView {
  zoom: number;
  pitch: number;
  bearing: number;
}

interface EntryFormProps {
  entry: LifeTimelineEntry;
  points: readonly EditorPoint[];
  positionInYear: { index: number; count: number };
  onChange: (entry: LifeTimelineEntry) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onFocusPoint: (slug: string) => void;
  getMapView: () => CameraView | undefined;
}

const ROLE_OPTIONS: readonly {
  value: LifeTimelineLocationRole;
  label: string;
}[] = [
  { label: 'Primary', value: 'primary' },
  { label: 'Destination', value: 'destination' },
  { label: 'Previous', value: 'previous' },
  { label: 'Context (smaller marker)', value: 'context' },
];

const TRANSITION_OPTIONS: readonly {
  value: LifeTimelineTransitionType;
  label: string;
}[] = [
  { label: 'Jump (no animation)', value: 'jump' },
  { label: 'Fly', value: 'fly' },
  { label: 'Multi-location (fit all points)', value: 'multi-location' },
  { label: 'Journey (animated route)', value: 'journey' },
  { label: 'Zoom out, move, zoom in', value: 'zoom-out-in' },
];

const LINE_STYLE_OPTIONS = [
  { label: 'Dashed', value: 'dashed' },
  { label: 'Solid', value: 'solid' },
] as const;

/**
 * A partial update in which a field set to `undefined` means "clear it".
 * `normaliseLifeTimelineEditorData` drops those fields before saving, so the
 * cast in `merge` never lets an `undefined` reach the JSON files.
 */
type Patch<T> = { [K in keyof T]?: T[K] | undefined };

function merge<T extends object>(base: T | undefined, patch: Patch<T>): T {
  return { ...base, ...patch } as T;
}

function pointOptions(points: readonly EditorPoint[]) {
  return points.map(({ point }) => ({
    label: `${point.title || '(no title)'} (${point.slug})`,
    value: point.slug,
  }));
}

const MARKER_STYLE_OPTIONS = LIFE_TIMELINE_MARKER_STYLE_SLUGS.map((slug) => ({
  label: LIFE_TIMELINE_MARKER_STYLES[slug].label,
  value: slug,
}));

/**
 * Picks one of the code-defined marker styles in
 * src/config/life-timeline-markers.ts and previews it. New styles are added
 * in code, not here.
 */
function MarkerStyleField({
  location,
  onChange,
}: {
  location: LifeTimelineLocation;
  onChange: (marker: string | undefined) => void;
}) {
  const reducedMotion = useReducedMotion();
  const style = getMarkerStyle(location.marker);
  return (
    <div className="flex items-start gap-3">
      <SelectField
        label="Marker style"
        value={location.marker}
        options={MARKER_STYLE_OPTIONS}
        emptyLabel="Default (follows the role)"
        hint={style?.description}
        className="flex-1"
        onChange={onChange}
      />
      <div
        className="mt-5 flex size-10 shrink-0 items-center justify-center rounded-(--radius) border border-border bg-secondary"
        title="Preview"
      >
        {/* The key replays the effect whenever the style changes. */}
        <span key={location.marker ?? 'default'} aria-hidden="true">
          <LifeTimelineMarkerGlyph
            appearance={resolveMarkerAppearance(location, { isFinale: false })}
            reducedMotion={reducedMotion}
          />
        </span>
      </div>
    </div>
  );
}

function LocationsEditor({
  locations,
  points,
  onChange,
  onFocusPoint,
}: {
  locations: LifeTimelineLocation[];
  points: readonly EditorPoint[];
  onChange: (locations: LifeTimelineLocation[]) => void;
  onFocusPoint: (slug: string) => void;
}) {
  const used = new Set(locations.map((location) => location.point));
  const available = points.filter(({ point }) => !used.has(point.slug));
  const [nextSlug, setNextSlug] = useState<string | undefined>(undefined);
  const addSlug =
    nextSlug && !used.has(nextSlug) ? nextSlug : available[0]?.point.slug;

  const update = (index: number, patch: Patch<LifeTimelineLocation>) =>
    onChange(
      locations.map((location, i) =>
        i === index ? merge(location, patch) : location,
      ),
    );
  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= locations.length) return;
    const next = [...locations];
    const [item] = next.splice(index, 1);
    if (item) next.splice(target, 0, item);
    onChange(next);
  };

  return (
    <div className="flex flex-col gap-3">
      {locations.length === 0 && (
        <p className="text-sm text-link">
          This entry has no map point yet. Add at least one.
        </p>
      )}
      <ol className="flex flex-col gap-3">
        {locations.map((location, index) => (
          <li
            key={`${location.point}-${index}`}
            className="flex flex-col gap-3 rounded-(--radius) border border-border p-3"
          >
            <div className="grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
              <SelectField
                label={`Point ${index + 1}`}
                value={location.point}
                options={pointOptions(
                  points.filter(
                    ({ point }) =>
                      point.slug === location.point || !used.has(point.slug),
                  ),
                )}
                onChange={(point) => point && update(index, { point })}
              />
              <SelectField
                label="Role"
                value={location.role}
                options={ROLE_OPTIONS}
                emptyLabel="Default"
                onChange={(role) => update(index, { role })}
              />
            </div>
            <MarkerStyleField
              location={location}
              onChange={(marker) => update(index, { marker })}
            />
            <TextField
              label="Label"
              value={location.label}
              lang="de"
              hint="Optional. Replaces the point title on /timeline/ for this entry."
              onChange={(label) => update(index, { label })}
            />
            <div className="flex flex-wrap gap-1">
              <button
                type="button"
                className={buttonClass('ghost', 'icon')}
                aria-label={`Show point ${index + 1} on the map`}
                title="Show on the map"
                onClick={() => onFocusPoint(location.point)}
              >
                <LocateFixed aria-hidden="true" className="size-4" />
              </button>
              <button
                type="button"
                className={buttonClass('ghost', 'icon')}
                aria-label={`Move point ${index + 1} up`}
                title="Move up"
                disabled={index === 0}
                onClick={() => move(index, -1)}
              >
                <ArrowUp aria-hidden="true" className="size-4" />
              </button>
              <button
                type="button"
                className={buttonClass('ghost', 'icon')}
                aria-label={`Move point ${index + 1} down`}
                title="Move down"
                disabled={index === locations.length - 1}
                onClick={() => move(index, 1)}
              >
                <ArrowDown aria-hidden="true" className="size-4" />
              </button>
              <button
                type="button"
                className={buttonClass('ghost', 'icon')}
                aria-label={`Remove point ${index + 1}`}
                title="Remove from this entry"
                onClick={() =>
                  onChange(locations.filter((_, i) => i !== index))
                }
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </div>
          </li>
        ))}
      </ol>
      {available.length > 0 ? (
        <div className="flex flex-wrap items-end gap-2">
          <SelectField
            label="Add a map point"
            value={addSlug}
            options={pointOptions(available)}
            className="min-w-48 flex-1"
            onChange={setNextSlug}
          />
          <button
            type="button"
            className={buttonClass('secondary')}
            disabled={!addSlug}
            onClick={() => {
              if (!addSlug) return;
              onChange([...locations, { point: addSlug }]);
              setNextSlug(undefined);
            }}
          >
            <Plus aria-hidden="true" className="size-4" />
            Add point
          </button>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          All map points are in this entry. Click the map to create a new one.
        </p>
      )}
    </div>
  );
}

function JourneyEditor({
  route,
  points,
  locations,
  onChange,
  onUseDestination,
}: {
  route: LifeTimelineJourney;
  points: readonly EditorPoint[];
  locations: readonly LifeTimelineLocation[];
  onChange: (route: LifeTimelineJourney) => void;
  /** Makes `route.to` this entry's (only) map point. */
  onUseDestination: () => void;
}) {
  const options = pointOptions(points);
  const patch = (changes: Patch<LifeTimelineJourney>) =>
    onChange(merge(route, changes));
  const arrives = locations.some((location) => location.point === route.to);
  const toTitle =
    points.find(({ point }) => point.slug === route.to)?.point.title ??
    route.to;
  return (
    <div className="flex flex-col gap-4 rounded-(--radius) border border-border p-3">
      <p className="text-sm text-muted-foreground">
        From and To set the flight. The entry's own map points (above) are where
        the story is after the flight, so To must be one of them.
      </p>
      {!arrives && (
        <div
          role="alert"
          className="flex flex-col items-start gap-3 rounded-(--radius) border border-link p-3 text-sm"
        >
          <p>
            This entry does not show "{toTitle}". The map sees no change of
            place, so the flight would not play.
          </p>
          <button
            type="button"
            className={buttonClass('secondary', 'sm')}
            onClick={onUseDestination}
          >
            Use "{toTitle}" as this entry's map point
          </button>
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="From"
          hint="Where the flight starts, usually the previous entry's place."
          value={route.from}
          options={options}
          onChange={(from) => from && patch({ from })}
        />
        <SelectField
          label="To"
          hint="Must be one of this entry's map points: the entry shows where the flight arrives."
          value={route.to}
          options={options}
          onChange={(to) => to && patch({ to })}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <NumberField
          label="Curve"
          value={route.curve}
          placeholder="0.3"
          hint="0 is a straight line."
          onChange={(curve) => patch({ curve })}
        />
        <NumberField
          label="Duration (ms)"
          value={route.duration}
          placeholder={String(LIFE_TIMELINE_CONFIG.defaultJourneyDuration)}
          integer
          onChange={(duration) => patch({ duration })}
        />
        <SelectField
          label="Line"
          value={route.lineStyle}
          options={LINE_STYLE_OPTIONS}
          emptyLabel="Default (dashed)"
          onChange={(lineStyle) => patch({ lineStyle })}
        />
      </div>
      <CheckboxField
        label="Camera follows the plane"
        checked={route.followVehicle}
        onChange={(followVehicle) => patch({ followVehicle })}
      />
    </div>
  );
}

export function EntryForm({
  entry,
  points,
  positionInYear,
  onChange,
  onDuplicate,
  onDelete,
  onFocusPoint,
  getMapView,
}: EntryFormProps) {
  const set = <K extends keyof LifeTimelineEntry>(
    key: K,
    value: LifeTimelineEntry[K],
  ) => onChange({ ...entry, [key]: value });
  const setCamera = (patch: Patch<LifeTimelineCamera>) =>
    set('camera', merge(entry.camera, patch));
  const setPadding = (patch: Patch<LifeTimelineCameraPadding>) =>
    setCamera({ padding: merge(entry.camera?.padding, patch) });
  const setTransition = (patch: Patch<LifeTimelineTransition>) =>
    set('transition', merge(entry.transition, patch));

  const setTransitionType = (type: LifeTimelineTransitionType | undefined) => {
    if (type !== 'journey') {
      const { route: _route, overviewZoom, ...rest } = entry.transition ?? {};
      if (type === 'zoom-out-in' && overviewZoom !== undefined) {
        set(
          'transition',
          merge<LifeTimelineTransition>(rest, { overviewZoom, type }),
        );
        return;
      }
      set('transition', merge<LifeTimelineTransition>(rest, { type }));
      return;
    }
    const to = entry.locations[0]?.point ?? points[0]?.point.slug ?? '';
    const from =
      points.find(({ point }) => point.slug !== to)?.point.slug ?? '';
    setTransition({
      route: entry.transition?.route ?? { from, to, transport: 'plane' },
      type,
    });
  };

  const isPeriod =
    entry.endYear !== undefined || entry.currentLocation === true;

  return (
    <section aria-labelledby="entry-heading" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="entry-heading" className="text-xl font-bold">
          {entry.year}
          {entry.currentLocation
            ? '–today'
            : entry.endYear
              ? `–${entry.endYear}`
              : ''}
          {positionInYear.count > 1 && (
            <span className="ml-2 text-sm font-normal text-muted-foreground">
              step {positionInYear.index + 1} of {positionInYear.count} in this
              year
            </span>
          )}
        </h2>
        <div className="flex gap-2">
          <button
            type="button"
            className={buttonClass('outline', 'sm')}
            onClick={onDuplicate}
          >
            <Copy aria-hidden="true" className="size-4" />
            Duplicate
          </button>
          <button
            type="button"
            className={buttonClass('outline', 'sm')}
            onClick={onDelete}
          >
            <Trash2 aria-hidden="true" className="size-4" />
            Delete
          </button>
        </div>
      </div>

      <FieldSection title="Year and period">
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField
            label="Year"
            value={entry.year}
            integer
            onChange={(year) =>
              year !== undefined && Number.isInteger(year) && set('year', year)
            }
          />
          <NumberField
            label="End year"
            value={entry.endYear}
            integer
            placeholder="one-off moment"
            hint="Set it to make a period. Leave it empty for a moment."
            onChange={(endYear) => set('endYear', endYear)}
          />
        </div>
        <CheckboxField
          label="Present-day finale"
          checked={entry.currentLocation}
          hint="Open-ended period through the current year. Use it on one entry only."
          onChange={(currentLocation) =>
            set('currentLocation', currentLocation)
          }
        />
        <CheckboxField
          label="Allow a future year"
          checked={entry.allowFutureYear}
          onChange={(allowFutureYear) =>
            set('allowFutureYear', allowFutureYear)
          }
        />
        <p className="text-sm text-muted-foreground">
          {isPeriod
            ? 'This is a period. Periods must not overlap other periods.'
            : 'This is a moment. Several moments can share a year; they play in list order.'}
        </p>
      </FieldSection>

      <FieldSection title="Text">
        <TextField
          label="Title"
          value={entry.title}
          lang="de"
          onChange={(title) => set('title', title)}
        />
        <TextAreaField
          label="Description"
          value={entry.description}
          lang="de"
          rows={6}
          onChange={(description) => set('description', description)}
        />
      </FieldSection>

      <FieldSection title={`Map points (${entry.locations.length})`}>
        <LocationsEditor
          locations={entry.locations}
          points={points}
          onChange={(locations) => set('locations', locations)}
          onFocusPoint={onFocusPoint}
        />
      </FieldSection>

      <FieldSection title="Image" defaultOpen={Boolean(entry.image)}>
        <TextField
          label="Image path"
          value={entry.image}
          placeholder="/images/timeline/1974.jpg"
          onChange={(image) => set('image', image)}
        />
        <TextField
          label="Alt text"
          value={entry.imageAlt}
          lang="de"
          hint="Required when an image is set."
          invalid={Boolean(entry.image?.trim()) && !entry.imageAlt?.trim()}
          onChange={(imageAlt) => set('imageAlt', imageAlt)}
        />
      </FieldSection>

      <FieldSection title="Camera" defaultOpen={Boolean(entry.camera)}>
        <div className="grid gap-4 sm:grid-cols-3">
          <NumberField
            label="Zoom"
            value={entry.camera?.zoom}
            placeholder="inherit"
            hint={`World ${LIFE_TIMELINE_CONFIG.worldZoom}, region ${LIFE_TIMELINE_CONFIG.regionZoom}, country ${LIFE_TIMELINE_CONFIG.countryZoom}, city ${LIFE_TIMELINE_CONFIG.cityZoom}`}
            onChange={(zoom) => setCamera({ zoom })}
          />
          <NumberField
            label="Pitch"
            value={entry.camera?.pitch}
            placeholder="inherit"
            onChange={(pitch) => setCamera({ pitch })}
          />
          <NumberField
            label="Bearing"
            value={entry.camera?.bearing}
            placeholder="inherit"
            onChange={(bearing) => setCamera({ bearing })}
          />
        </div>
        <div>
          <button
            type="button"
            className={buttonClass('outline', 'sm')}
            onClick={() => {
              const view = getMapView();
              if (view) setCamera(view);
            }}
          >
            <LocateFixed aria-hidden="true" className="size-4" />
            Use the editor map's zoom, pitch, and bearing
          </button>
        </div>
        <fieldset className="grid gap-4 sm:grid-cols-4">
          <legend className="mb-2 text-sm font-medium">
            Extra padding (px)
          </legend>
          {(['top', 'right', 'bottom', 'left'] as const).map((side) => (
            <NumberField
              key={side}
              label={side}
              value={entry.camera?.padding?.[side]}
              integer
              onChange={(value) => setPadding({ [side]: value })}
            />
          ))}
        </fieldset>
      </FieldSection>

      <FieldSection title="Transition" defaultOpen={Boolean(entry.transition)}>
        <SelectField
          label="Type"
          value={entry.transition?.type}
          options={TRANSITION_OPTIONS}
          emptyLabel="Default (eased camera move)"
          onChange={setTransitionType}
        />
        <CheckboxField
          label="Show the previous location during the transition"
          checked={entry.transition?.showPreviousLocation}
          onChange={(showPreviousLocation) =>
            setTransition({ showPreviousLocation })
          }
        />
        {entry.transition?.type === 'zoom-out-in' && (
          <NumberField
            label="Overview zoom"
            value={entry.transition.overviewZoom}
            placeholder="fit both places"
            hint="Zoom level while the camera moves. Empty: zoomed out just enough to show the previous and the new place. The total time is the transition time under Timing."
            onChange={(overviewZoom) => setTransition({ overviewZoom })}
          />
        )}
        {entry.transition?.type === 'journey' && entry.transition.route && (
          <JourneyEditor
            route={entry.transition.route}
            points={points}
            locations={entry.locations}
            onChange={(route) => setTransition({ route })}
            onUseDestination={() => {
              const to = entry.transition?.route?.to;
              if (to) set('locations', [{ point: to, role: 'destination' }]);
            }}
          />
        )}
      </FieldSection>

      <FieldSection title="Timing" defaultOpen={false}>
        <div className="grid gap-4 sm:grid-cols-3">
          <NumberField
            label="Duration (ms)"
            value={entry.duration}
            integer
            placeholder={String(LIFE_TIMELINE_CONFIG.defaultEntryDuration)}
            hint="Time on screen during playback."
            onChange={(duration) => set('duration', duration)}
          />
          <NumberField
            label="Transition (ms)"
            value={entry.transitionDuration}
            integer
            placeholder={String(
              entry.transition?.type === 'zoom-out-in'
                ? LIFE_TIMELINE_CONFIG.defaultZoomOutInDuration
                : LIFE_TIMELINE_CONFIG.defaultTransitionDuration,
            )}
            onChange={(transitionDuration) =>
              set('transitionDuration', transitionDuration)
            }
          />
          <NumberField
            label="Pause after (ms)"
            value={entry.pauseAfterTransition}
            integer
            placeholder={String(
              LIFE_TIMELINE_CONFIG.defaultPauseAfterTransition,
            )}
            onChange={(pauseAfterTransition) =>
              set('pauseAfterTransition', pauseAfterTransition)
            }
          />
        </div>
      </FieldSection>
    </section>
  );
}
