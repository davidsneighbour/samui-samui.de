import { z } from 'zod';

const id = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => {
    const date = new Date(`${value}T00:00:00Z`);
    return (
      !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value
    );
  }, 'Use a real ISO calendar date.');
const lifeDate = z.union([isoDate, z.string().regex(/^\d{4}$/)]);
const term = z
  .object({
    end: isoDate.nullable(),
    note: z.string().optional(),
    party: z.string().min(1),
    source: z.url().optional(),
    start: isoDate,
    status: z.enum(['regular', 'acting', 'military']),
  })
  .strict();
const portrait = z
  .object({
    author: z.string().min(1),
    checked: isoDate,
    commons: z
      .url()
      .refine((value) => new URL(value).hostname === 'commons.wikimedia.org'),
    credit: z.string(),
    licence: z.string().min(1),
    licenceUrl: z.url(),
    modified: z.string().min(1),
    src: z.string().regex(/^\/assets\/info\/prime-ministers\/[a-z-]+\.webp$/),
  })
  .strict();
export const primeMinistersSchema = z
  .object({
    checkedThrough: isoDate,
    people: z
      .array(
        z
          .object({
            born: lifeDate,
            died: lifeDate.nullable(),
            id,
            leute: id,
            name: z.string().min(1),
            nameThai: z.string().regex(/[\u0E00-\u0E7F]/),
            nameThaiSource: z
              .url()
              .refine(
                (value) => new URL(value).hostname === 'th.wikipedia.org',
              ),
            note: z.string().optional(),
            number: z.number().int().min(1).max(32).nullable(),
            portrait,
            source: z.url(),
            terms: z.array(term).min(1),
            wikipediaDe: z
              .url()
              .refine((value) => new URL(value).hostname === 'de.wikipedia.org')
              .nullable(),
          })
          .strict(),
      )
      .min(32),
    source: z.url(),
  })
  .strict()
  .superRefine((data, ctx) => {
    const ids = new Set<string>();
    const numbers = new Set<number>();
    const integrations = new Set<string>();
    const fail = (message: string) => ctx.addIssue({ code: 'custom', message });
    for (const p of data.people) {
      if (ids.has(p.id) || integrations.has(p.leute))
        fail(`Duplicate person: ${p.id}`);
      ids.add(p.id);
      integrations.add(p.leute);
      if (p.number !== null) {
        if (numbers.has(p.number))
          fail(`Duplicate official number: ${p.number}`);
        numbers.add(p.number);
      }
      if (p.died && p.died < p.born.slice(0, p.died.length))
        fail(`Life dates reversed: ${p.id}`);
      let previousEnd = '';
      for (const t of p.terms) {
        if (t.start < previousEnd || (t.end && t.end <= t.start))
          fail(`Reversed or overlapping terms: ${p.id}`);
        if (
          t.start > data.checkedThrough ||
          (t.end && t.end > data.checkedThrough)
        )
          fail(`Term beyond snapshot: ${p.id}`);
        if (t.status === 'regular' && p.number === null)
          fail(`Regular PM lacks number: ${p.id}`);
        previousEnd = t.end ?? '9999-12-31';
      }
    }
    for (let number = 1; number <= 32; number++)
      if (!numbers.has(number)) fail(`Missing official number: ${number}`);
  });
export const relationshipsSchema = z.array(
  z
    .object({
      label: z.string().min(1),
      reference: z.url(),
      source: id,
      target: id,
      type: z.enum(['sibling', 'child', 'sibling-in-law']),
    })
    .strict(),
);
export type PrimeMinister = z.infer<
  typeof primeMinistersSchema
>['people'][number];
export const statusLabels = {
  acting: 'Amtierend (Vertretung)',
  military: 'Militärführung (kein reguläres PM-Amt)',
  regular: 'Premierminister',
} as const;
export function formatHistoricalDate(value: string): string {
  return value.length === 4
    ? value
    : new Intl.DateTimeFormat('de-DE', {
        day: '2-digit',
        month: '2-digit',
        timeZone: 'UTC',
        year: 'numeric',
      }).format(new Date(`${value}T00:00:00Z`));
}
