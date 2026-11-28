import { cn } from '@utils/cn';
import { ArrowDown, ArrowUp, MapPin, Plus } from 'lucide-react';
import { useState } from 'react';
import type { EditorEntry } from './editor-state';
import { groupEditorEntriesByYear } from './editor-state';
import { buttonClass, NumberField } from './fields';

interface EntryListProps {
  entries: readonly EditorEntry[];
  selectedEntryId: string | undefined;
  yearsWithErrors: ReadonlySet<number>;
  suggestedYear: number;
  onSelect: (id: string) => void;
  onAdd: (year: number) => void;
  onMove: (id: string, direction: -1 | 1) => void;
}

function periodLabel({ entry }: EditorEntry): string | undefined {
  if (entry.currentLocation) return `${entry.year}–today`;
  if (entry.endYear !== undefined) return `${entry.year}–${entry.endYear}`;
  return undefined;
}

export function EntryList({
  entries,
  selectedEntryId,
  yearsWithErrors,
  suggestedYear,
  onSelect,
  onAdd,
  onMove,
}: EntryListProps) {
  const [year, setYear] = useState<number | undefined>(undefined);
  const yearToAdd = year ?? suggestedYear;
  const groups = groupEditorEntriesByYear(entries);

  return (
    <nav aria-labelledby="entries-heading" className="flex flex-col gap-4">
      <h2 id="entries-heading" className="text-lg font-bold">
        Years
      </h2>
      <form
        className="flex items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (Number.isInteger(yearToAdd)) onAdd(yearToAdd);
        }}
      >
        <NumberField
          label="New entry in year"
          value={year}
          placeholder={String(suggestedYear)}
          integer
          className="flex-1"
          onChange={setYear}
        />
        <button
          type="submit"
          className={buttonClass('default')}
          aria-label={`Add an entry in ${yearToAdd}`}
        >
          <Plus aria-hidden="true" className="size-4" />
          Add
        </button>
      </form>

      {groups.length === 0 && (
        <p className="text-sm text-muted-foreground">No entries yet.</p>
      )}

      <ol className="flex flex-col gap-3">
        {groups.map((group) => (
          <li key={group.year} className="flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-base font-bold">
                {group.year}
                {yearsWithErrors.has(group.year) && (
                  <span className="rounded-full bg-link px-2 text-sm font-normal text-card">
                    check
                  </span>
                )}
              </h3>
              <button
                type="button"
                className={buttonClass('ghost', 'icon')}
                aria-label={`Add another entry in ${group.year}`}
                title={`Add another entry in ${group.year}`}
                onClick={() => onAdd(group.year)}
              >
                <Plus aria-hidden="true" className="size-4" />
              </button>
            </div>
            <ol className="flex flex-col gap-1">
              {group.entries.map((item, index) => {
                const isSelected = item.id === selectedEntryId;
                const period = periodLabel(item);
                return (
                  <li key={item.id} className="flex items-stretch gap-1">
                    <button
                      type="button"
                      aria-current={isSelected ? 'true' : undefined}
                      onClick={() => onSelect(item.id)}
                      className={cn(
                        'flex min-w-0 flex-1 flex-col items-start gap-0.5 rounded-[calc(var(--radius)-4px)] px-3 py-2 text-left text-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:focus-ring',
                        isSelected && 'bg-accent text-accent-foreground',
                      )}
                    >
                      <span className="w-full truncate font-medium">
                        {item.entry.title?.trim() || '(no title)'}
                      </span>
                      <span className="flex items-center gap-1 text-muted-foreground">
                        <MapPin aria-hidden="true" className="size-3.5" />
                        {item.entry.locations.length}
                        {period && <span>· {period}</span>}
                      </span>
                    </button>
                    {group.entries.length > 1 && (
                      <div className="flex flex-col">
                        <button
                          type="button"
                          className={cn(buttonClass('ghost', 'icon'), 'size-7')}
                          aria-label={`Play "${item.entry.title || 'untitled'}" earlier in ${group.year}`}
                          title="Earlier in this year"
                          disabled={index === 0}
                          onClick={() => onMove(item.id, -1)}
                        >
                          <ArrowUp aria-hidden="true" className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          className={cn(buttonClass('ghost', 'icon'), 'size-7')}
                          aria-label={`Play "${item.entry.title || 'untitled'}" later in ${group.year}`}
                          title="Later in this year"
                          disabled={index === group.entries.length - 1}
                          onClick={() => onMove(item.id, 1)}
                        >
                          <ArrowDown aria-hidden="true" className="size-3.5" />
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
          </li>
        ))}
      </ol>
    </nav>
  );
}
