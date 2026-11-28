import type { MapPoint } from '@config/maps';
import { cn } from '@utils/cn';
import { MAP_POINT_SLUG_PATTERN } from '@utils/life-timeline-editor';
import { Crosshair, MapPin, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { EditorCoordinate } from './EditorMap';
import type { EditorPoint } from './editor-state';
import { suggestSlug, uniqueSlug } from './editor-state';
import {
  buttonClass,
  CheckboxField,
  INPUT_CLASS,
  NumberField,
  TextAreaField,
  TextField,
} from './fields';

export interface NewPointRequest {
  slug: string;
  title: string;
  addToEntry: boolean;
}

interface PointsPanelProps {
  points: readonly EditorPoint[];
  usage: ReadonlyMap<string, number>;
  selectedPointId: string | undefined;
  picked: EditorCoordinate | undefined;
  hasSelectedEntry: boolean;
  onSelect: (id: string | undefined) => void;
  onChange: (id: string, point: MapPoint) => void;
  onRename: (id: string, slug: string) => void;
  onDelete: (id: string) => void;
  onCreate: (request: NewPointRequest) => void;
  onMoveToPicked: (id: string) => void;
  onClearPicked: () => void;
}

function formatCoordinate({ latitude, longitude }: EditorCoordinate): string {
  return `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`;
}

function NewPointForm({
  picked,
  points,
  hasSelectedEntry,
  onCreate,
  onCancel,
}: {
  picked: EditorCoordinate;
  points: readonly EditorPoint[];
  hasSelectedEntry: boolean;
  onCreate: PointsPanelProps['onCreate'];
  onCancel: () => void;
}) {
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [addToEntry, setAddToEntry] = useState(hasSelectedEntry);
  const effectiveSlug = slugTouched
    ? slug
    : uniqueSlug(suggestSlug(title), points);
  const slugTaken = points.some((item) => item.point.slug === effectiveSlug);
  const slugInvalid = !MAP_POINT_SLUG_PATTERN.test(effectiveSlug) || slugTaken;
  const canCreate = title.trim().length > 0 && !slugInvalid;

  return (
    <form
      className="flex flex-col gap-3 rounded-(--radius) border border-dashed border-primary p-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (canCreate) {
          onCreate({
            addToEntry: addToEntry && hasSelectedEntry,
            slug: effectiveSlug,
            title,
          });
        }
      }}
    >
      <p className="text-sm">
        New map point at{' '}
        <span className="font-bold">{formatCoordinate(picked)}</span>
      </p>
      <TextField label="Title" value={title} onChange={setTitle} lang="de" />
      <TextField
        label="Slug"
        value={effectiveSlug}
        invalid={effectiveSlug.length > 0 && slugInvalid}
        hint={
          slugTaken
            ? 'Another point already uses this slug.'
            : 'Lowercase letters, digits, and hyphens. Entries reference the point by this slug.'
        }
        onChange={(value) => {
          setSlugTouched(true);
          setSlug(value);
        }}
      />
      {hasSelectedEntry && (
        <CheckboxField
          label="Add to the selected entry"
          checked={addToEntry}
          onChange={setAddToEntry}
        />
      )}
      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          className={buttonClass('default', 'sm')}
          disabled={!canCreate}
        >
          <Plus aria-hidden="true" className="size-4" />
          Create point
        </button>
        <button
          type="button"
          className={buttonClass('outline', 'sm')}
          onClick={onCancel}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function SlugField({
  point,
  points,
  onRename,
}: {
  point: EditorPoint;
  points: readonly EditorPoint[];
  onRename: (slug: string) => void;
}) {
  const [draft, setDraft] = useState(point.point.slug);
  useEffect(() => setDraft(point.point.slug), [point.point.slug]);
  const taken = points.some(
    (item) => item.id !== point.id && item.point.slug === draft,
  );
  const invalid = !MAP_POINT_SLUG_PATTERN.test(draft) || taken;

  const apply = () => {
    if (!invalid && draft !== point.point.slug) onRename(draft);
    if (invalid) setDraft(point.point.slug);
  };

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label
        htmlFor={`${point.id}-slug`}
        className="text-sm leading-none font-medium"
      >
        Slug
      </label>
      <input
        id={`${point.id}-slug`}
        type="text"
        className={INPUT_CLASS}
        value={draft}
        aria-invalid={invalid || undefined}
        aria-describedby={`${point.id}-slug-hint`}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={apply}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            apply();
          }
        }}
      />
      <p id={`${point.id}-slug-hint`} className="text-sm text-muted-foreground">
        {taken
          ? 'Another point already uses this slug.'
          : 'Applied when the field loses focus. Every entry that uses the old slug is updated.'}
      </p>
    </div>
  );
}

function PointForm({
  item,
  points,
  usage,
  picked,
  onChange,
  onRename,
  onDelete,
  onMoveToPicked,
}: {
  item: EditorPoint;
  points: readonly EditorPoint[];
  usage: number;
  picked: EditorCoordinate | undefined;
  onChange: (point: MapPoint) => void;
  onRename: (slug: string) => void;
  onDelete: () => void;
  onMoveToPicked: () => void;
}) {
  const { point } = item;
  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Title"
          value={point.title}
          lang="de"
          onChange={(title) => onChange({ ...point, title })}
        />
        <SlugField point={item} points={points} onRename={onRename} />
      </div>
      <TextAreaField
        label="Description"
        value={point.description}
        lang="de"
        rows={3}
        onChange={(description) => onChange({ ...point, description })}
      />
      <TextField
        label="Tags"
        value={point.tags.join(', ')}
        hint="Comma-separated, for example: house, placeholder"
        onChange={(value) =>
          onChange({
            ...point,
            tags: value.split(',').map((tag) => tag.trimStart()),
          })
        }
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <NumberField
          label="Latitude"
          value={point.latitude}
          onChange={(latitude) =>
            onChange({ ...point, latitude: latitude ?? Number.NaN })
          }
        />
        <NumberField
          label="Longitude"
          value={point.longitude}
          onChange={(longitude) =>
            onChange({ ...point, longitude: longitude ?? Number.NaN })
          }
        />
        <NumberField
          label="Zoom"
          value={point.zoom}
          placeholder="not set"
          onChange={(zoom) => {
            const { zoom: _unused, ...rest } = point;
            onChange(zoom === undefined ? rest : { ...rest, zoom });
          }}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={buttonClass('outline', 'sm')}
          disabled={!picked}
          title={
            picked ? undefined : 'Click the map first to pick a coordinate.'
          }
          onClick={onMoveToPicked}
        >
          <Crosshair aria-hidden="true" className="size-4" />
          Move to picked coordinate
        </button>
        <button
          type="button"
          className={buttonClass('outline', 'sm')}
          disabled={usage > 0}
          title={
            usage > 0
              ? `Used by ${usage} entr${usage === 1 ? 'y' : 'ies'}. Remove it there first.`
              : undefined
          }
          onClick={onDelete}
        >
          <Trash2 aria-hidden="true" className="size-4" />
          Delete point
        </button>
      </div>
    </div>
  );
}

export function PointsPanel({
  points,
  usage,
  selectedPointId,
  picked,
  hasSelectedEntry,
  onSelect,
  onChange,
  onRename,
  onDelete,
  onCreate,
  onMoveToPicked,
  onClearPicked,
}: PointsPanelProps) {
  const selected = points.find((item) => item.id === selectedPointId);

  return (
    <section aria-labelledby="points-heading" className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-2">
        <h2 id="points-heading" className="text-lg font-bold">
          Map points
        </h2>
        <p className="text-sm text-muted-foreground">
          Click the map to pick a coordinate.
        </p>
      </div>

      {picked && (
        <NewPointForm
          key={formatCoordinate(picked)}
          picked={picked}
          points={points}
          hasSelectedEntry={hasSelectedEntry}
          onCreate={onCreate}
          onCancel={onClearPicked}
        />
      )}

      <ul className="flex flex-col gap-1">
        {points.map((item) => {
          const count = usage.get(item.point.slug) ?? 0;
          const isSelected = item.id === selectedPointId;
          return (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelect(isSelected ? undefined : item.id)}
                className={cn(
                  'flex w-full items-center gap-2 rounded-[calc(var(--radius)-4px)] px-3 py-2 text-left text-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:focus-ring',
                  isSelected && 'bg-accent text-accent-foreground',
                )}
              >
                <MapPin
                  aria-hidden="true"
                  className="size-4 shrink-0 text-primary"
                />
                <span className="min-w-0 flex-1 truncate">
                  {item.point.title || '(no title)'}{' '}
                  <span className="text-muted-foreground">
                    {item.point.slug}
                  </span>
                </span>
                <span className="shrink-0 text-muted-foreground">
                  {count === 0 ? 'unused' : `${count}×`}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {selected && (
        <PointForm
          key={selected.id}
          item={selected}
          points={points}
          usage={usage.get(selected.point.slug) ?? 0}
          picked={picked}
          onChange={(point) => onChange(selected.id, point)}
          onRename={(slug) => onRename(selected.id, slug)}
          onDelete={() => onDelete(selected.id)}
          onMoveToPicked={() => onMoveToPicked(selected.id)}
        />
      )}
    </section>
  );
}
