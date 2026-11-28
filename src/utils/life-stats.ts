// Author life-stats for the "Lebenszeit, pedantisch aufgeteilt" footer graph
// (see src/content/sitewide/authorfooter/index.mdx). Both dates are fixed
// personal facts confirmed by Patrick, not editorial content -- do not infer
// or adjust them from other sources such as src/data/life-timeline.json,
// which is deliberately only year-precise for the map feature.
import { getPostDateParts } from '@utils/dates';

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

/** German sentence for the article author block, e.g. "Dieser Beitrag entstand an Tag 7.612 auf Samui." */
export function formatSamuiDaySentence(samuiDay: number): string {
  if (samuiDay >= 1) {
    return `Dieser Beitrag entstand an Tag ${formatNumberDE(samuiDay)} auf Samui.`;
  }
  const daysBefore = 1 - samuiDay;
  const amount =
    daysBefore === 1 ? 'einen Tag' : `${formatNumberDE(daysBefore)} Tage`;
  return `Dieser Beitrag entstand ${amount} vor der Ankunft auf Samui.`;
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
