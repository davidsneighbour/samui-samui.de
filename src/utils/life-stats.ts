// Author life-stats for the "Lebenszeit, pedantisch aufgeteilt" footer graph
// (see src/content/sitewide/authorfooter/index.mdx). Both dates are fixed
// personal facts confirmed by Patrick, not editorial content -- do not infer
// or adjust them from other sources such as src/data/life-timeline.json,
// which is deliberately only year-precise for the map feature.
import { getPostDateParts, getYearDayDurationParts } from '@utils/dates';

const MS_PER_DAY = 86_400_000;

export const AUTHOR_BIRTH_DATE = new Date(Date.UTC(1975, 6, 5));
export const AUTHOR_SAMUI_MOVE_DATE = new Date(Date.UTC(2005, 0, 8));

function daysBetween(from: Date, to: Date): number {
  return Math.floor((to.getTime() - from.getTime()) / MS_PER_DAY);
}

/**
 * The day on Samui on which `date` falls, counted in Thailand calendar days
 * like every post date: 1 on the arrival day (8 January 2005), 2 on the day
 * after, 0 on the day before, and negative further back.
 */
export function getSamuiDayNumber(date: Date): number {
  const { year, monthIndex, day } = getPostDateParts(date);
  return (
    daysBetween(
      AUTHOR_SAMUI_MOVE_DATE,
      new Date(Date.UTC(year, monthIndex, day)),
    ) + 1
  );
}

/** German clause for the article author block, e.g. "Dieser Beitrag entstand an Tag 7.612 auf Samui" (no full stop). */
export function formatSamuiDayClause(samuiDay: number): string {
  if (samuiDay >= 1) {
    return `Dieser Beitrag entstand an Tag ${formatNumberDE(samuiDay)} auf Samui`;
  }
  const daysBefore = 1 - samuiDay;
  const amount =
    daysBefore === 1 ? 'einen Tag' : `${formatNumberDE(daysBefore)} Tage`;
  return `Dieser Beitrag entstand ${amount} vor der Ankunft auf Samui`;
}

/** German sentence for the article author block, e.g. "Dieser Beitrag entstand an Tag 7.612 auf Samui." */
export function formatSamuiDaySentence(samuiDay: number): string {
  return `${formatSamuiDayClause(samuiDay)}.`;
}

/** The post's Thailand calendar date as YYYY-MM-DD. */
export function getPostCalendarDate(date: Date): string {
  const { dayPadded, monthPadded, year } = getPostDateParts(date);
  return `${year}-${monthPadded}-${dayPadded}`;
}

/**
 * How long ago a post was written, in German: "heute", "gestern",
 * "vor 15 Tagen", "vor einem Jahr", or "vor 3 Jahren und 12 Tagen".
 * Both dates are Thailand calendar dates (YYYY-MM-DD). Returns undefined
 * for malformed input and when the post date lies after `today` (for
 * example a wrong device clock).
 */
export function formatPostAge(
  postDate: string,
  today: string,
): string | undefined {
  const calendarDate = /^\d{4}-\d{2}-\d{2}$/;
  if (!calendarDate.test(postDate) || !calendarDate.test(today))
    return undefined;
  if (postDate > today) return undefined;
  const { days, years } = getYearDayDurationParts(postDate, today);
  if (years === 0) {
    if (days === 0) return 'heute';
    if (days === 1) return 'gestern';
    return `vor ${formatNumberDE(days)} Tagen`;
  }
  const yearText =
    years === 1 ? 'einem Jahr' : `${formatNumberDE(years)} Jahren`;
  if (days === 0) return `vor ${yearText}`;
  const dayText = days === 1 ? 'einem Tag' : `${formatNumberDE(days)} Tagen`;
  return `vor ${yearText} und ${dayText}`;
}

export interface LifeStats {
  totalDays: number;
  preSamuiDays: number;
  samuiDays: number;
  samuiSharePercent: number;
  hasSamuiMajority: boolean;
  /** Days remaining until, or elapsed since, samuiDays first exceeds preSamuiDays. */
  daysUntilOrSinceSamuiMajority: number;
}

export function getLifeStats(referenceDate: Date = new Date()): LifeStats {
  const totalDays = daysBetween(AUTHOR_BIRTH_DATE, referenceDate);
  const preSamuiDays = daysBetween(AUTHOR_BIRTH_DATE, AUTHOR_SAMUI_MOVE_DATE);
  const samuiDays = totalDays - preSamuiDays;
  const samuiMajorityDay = preSamuiDays + 1;
  const hasSamuiMajority = samuiDays >= samuiMajorityDay;

  return {
    daysUntilOrSinceSamuiMajority: hasSamuiMajority
      ? samuiDays - samuiMajorityDay
      : samuiMajorityDay - samuiDays,
    hasSamuiMajority,
    preSamuiDays,
    samuiDays,
    samuiSharePercent: (samuiDays / totalDays) * 100,
    totalDays,
  };
}

export function formatNumberDE(value: number): string {
  return new Intl.NumberFormat('de-DE').format(value);
}

export function formatPercentDE(value: number, fractionDigits = 1): string {
  return new Intl.NumberFormat('de-DE', {
    maximumFractionDigits: fractionDigits,
    minimumFractionDigits: fractionDigits,
  }).format(value);
}
