// Form primitives for the dev-only timeline editor. The class strings reuse
// the token utilities of src/components/ui/input.astro, label.astro, and
// button.astro: those are Astro components and cannot render inside a React
// island. Keep them in step when the Astro primitives change.

import { cn } from '@utils/cn';
import { type ReactNode, useEffect, useId, useState } from 'react';

const BUTTON_BASE =
  'relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-(--radius) text-sm font-medium transition-[background-color,color,transform] duration-150 focus-visible:focus-ring active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50';

const BUTTON_VARIANTS = {
  default: 'bg-primary text-primary-foreground hover:bg-primary/90',
  ghost: 'hover:bg-accent hover:text-accent-foreground',
  outline:
    'border border-border bg-transparent text-current hover:bg-accent hover:text-accent-foreground',
  secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/90',
} as const;

const BUTTON_SIZES = {
  default: 'h-10 px-4 py-2',
  icon: 'size-9 rounded-[calc(var(--radius)-4px)]',
  sm: 'h-9 rounded-[calc(var(--radius)-4px)] px-3',
} as const;

export function buttonClass(
  variant: keyof typeof BUTTON_VARIANTS = 'default',
  size: keyof typeof BUTTON_SIZES = 'default',
): string {
  return cn(BUTTON_BASE, BUTTON_VARIANTS[variant], BUTTON_SIZES[size]);
}

export const INPUT_CLASS =
  'flex h-10 w-full min-w-0 rounded-(--radius) border border-border bg-transparent px-3 py-2 text-base text-card-foreground transition-[color,box-shadow] placeholder:text-muted-foreground focus-visible:border-ring focus-visible:focus-ring disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-link';

const LABEL_CLASS = 'text-sm leading-none font-medium select-none';

interface FieldShellProps {
  label: string;
  hint?: string | undefined;
  id: string;
  className?: string | undefined;
  children: ReactNode;
}

function FieldShell({ label, hint, id, className, children }: FieldShellProps) {
  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <label htmlFor={id} className={LABEL_CLASS}>
        {label}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="text-sm text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
}

interface TextFieldProps {
  label: string;
  value: string | undefined;
  onChange: (value: string) => void;
  hint?: string | undefined;
  placeholder?: string;
  lang?: string;
  className?: string;
  invalid?: boolean;
}

export function TextField({
  label,
  value,
  onChange,
  hint,
  placeholder,
  lang,
  className,
  invalid,
}: TextFieldProps) {
  const id = useId();
  return (
    <FieldShell label={label} hint={hint} id={id} className={className}>
      <input
        id={id}
        type="text"
        className={INPUT_CLASS}
        value={value ?? ''}
        placeholder={placeholder}
        lang={lang}
        aria-invalid={invalid || undefined}
        aria-describedby={hint ? `${id}-hint` : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
    </FieldShell>
  );
}

interface TextAreaFieldProps {
  label: string;
  value: string | undefined;
  onChange: (value: string) => void;
  hint?: string | undefined;
  lang?: string;
  rows?: number;
}

export function TextAreaField({
  label,
  value,
  onChange,
  hint,
  lang,
  rows = 5,
}: TextAreaFieldProps) {
  const id = useId();
  return (
    <FieldShell label={label} hint={hint} id={id}>
      <textarea
        id={id}
        className={cn(INPUT_CLASS, 'h-auto min-h-24 resize-y')}
        value={value ?? ''}
        rows={rows}
        lang={lang}
        aria-describedby={hint ? `${id}-hint` : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
    </FieldShell>
  );
}

function parseNumber(text: string): number | undefined {
  const trimmed = text.trim().replace(',', '.');
  if (trimmed === '') return undefined;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

interface NumberFieldProps {
  label: string;
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  hint?: string | undefined;
  placeholder?: string;
  className?: string;
  integer?: boolean;
}

/**
 * A text input that holds its own draft text, so intermediate states such as
 * "-" or "9." can be typed. It reports `undefined` for an empty field and
 * only reports a number once the text parses.
 */
export function NumberField({
  label,
  value,
  onChange,
  hint,
  placeholder,
  className,
  integer = false,
}: NumberFieldProps) {
  const id = useId();
  const [text, setText] = useState(value === undefined ? '' : String(value));
  const parsed = parseNumber(text);
  const invalid =
    Number.isNaN(parsed) ||
    (integer && parsed !== undefined && !Number.isInteger(parsed));

  useEffect(() => {
    const current = parseNumber(text);
    if (current !== value && !(value === undefined && Number.isNaN(current))) {
      setText(value === undefined ? '' : String(value));
    }
    // Only react to outside changes of `value`, not to typing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <FieldShell label={label} hint={hint} id={id} className={className}>
      <input
        id={id}
        type="text"
        inputMode={integer ? 'numeric' : 'decimal'}
        className={INPUT_CLASS}
        value={text}
        placeholder={placeholder}
        aria-invalid={invalid || undefined}
        aria-describedby={hint ? `${id}-hint` : undefined}
        onChange={(event) => {
          setText(event.target.value);
          const next = parseNumber(event.target.value);
          if (next === undefined || !Number.isNaN(next)) onChange(next);
        }}
      />
    </FieldShell>
  );
}

interface SelectFieldProps<T extends string> {
  label: string;
  value: T | undefined;
  options: readonly { value: T; label: string }[];
  onChange: (value: T | undefined) => void;
  /** Label of the "not set" option. Leave out to make a value required. */
  emptyLabel?: string;
  hint?: string | undefined;
  className?: string;
  invalid?: boolean;
}

export function SelectField<T extends string>({
  label,
  value,
  options,
  onChange,
  emptyLabel,
  hint,
  className,
  invalid,
}: SelectFieldProps<T>) {
  const id = useId();
  return (
    <FieldShell label={label} hint={hint} id={id} className={className}>
      <select
        id={id}
        className={cn(INPUT_CLASS, 'bg-card')}
        value={value ?? ''}
        aria-invalid={invalid || undefined}
        aria-describedby={hint ? `${id}-hint` : undefined}
        onChange={(event) =>
          onChange(
            event.target.value === '' ? undefined : (event.target.value as T),
          )
        }
      >
        {emptyLabel !== undefined && <option value="">{emptyLabel}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}

interface CheckboxFieldProps {
  label: string;
  checked: boolean | undefined;
  onChange: (checked: boolean) => void;
  hint?: string | undefined;
}

export function CheckboxField({
  label,
  checked,
  onChange,
  hint,
}: CheckboxFieldProps) {
  const id = useId();
  return (
    <div className="flex items-start gap-2">
      <input
        id={id}
        type="checkbox"
        className="mt-0.5 size-4 shrink-0 accent-primary focus-visible:focus-ring"
        checked={Boolean(checked)}
        aria-describedby={hint ? `${id}-hint` : undefined}
        onChange={(event) => onChange(event.target.checked)}
      />
      <div className="flex flex-col gap-1">
        <label htmlFor={id} className={LABEL_CLASS}>
          {label}
        </label>
        {hint && (
          <p id={`${id}-hint`} className="text-sm text-muted-foreground">
            {hint}
          </p>
        )}
      </div>
    </div>
  );
}

interface SectionProps {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}

/** A collapsible group of fields. */
export function FieldSection({
  title,
  children,
  defaultOpen = true,
}: SectionProps) {
  return (
    <details
      open={defaultOpen}
      className="group rounded-(--radius) border border-border"
    >
      <summary className="cursor-pointer rounded-(--radius) px-4 py-3 text-base font-bold select-none focus-visible:focus-ring">
        {title}
      </summary>
      <div className="flex flex-col gap-4 border-t border-border p-4">
        {children}
      </div>
    </details>
  );
}
