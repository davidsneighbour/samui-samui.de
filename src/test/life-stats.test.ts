import { formatSamuiDaySentence, getSamuiDayNumber } from '@utils/life-stats';
import { describe, expect, it } from 'vitest';

describe('Samui day number', () => {
  it('counts the arrival day (8 January 2005) as Tag 1', () => {
    expect(getSamuiDayNumber(new Date('2005-01-08T09:01:00+07:00'))).toBe(1);
    expect(getSamuiDayNumber(new Date('2005-01-10T12:00:00+07:00'))).toBe(3);
    expect(getSamuiDayNumber(new Date('2006-01-08T00:00:00+07:00'))).toBe(366);
  });

  it('counts in Thailand calendar days, not UTC', () => {
    // 17:30 UTC on 7 January is already 00:30 on 8 January in Bangkok.
    expect(getSamuiDayNumber(new Date('2005-01-07T17:30:00Z'))).toBe(1);
    expect(getSamuiDayNumber(new Date('2005-01-07T16:59:00Z'))).toBe(0);
  });

  it('gives 0 and below before the arrival', () => {
    expect(getSamuiDayNumber(new Date('2005-01-07T10:00:00+07:00'))).toBe(0);
    expect(getSamuiDayNumber(new Date('2005-01-01T10:00:00+07:00'))).toBe(-6);
  });
});

describe('Samui day sentence', () => {
  it('uses German number formatting for days on Samui', () => {
    expect(formatSamuiDaySentence(1)).toBe(
      'Dieser Beitrag entstand an Tag 1 auf Samui.',
    );
    expect(formatSamuiDaySentence(7612)).toBe(
      'Dieser Beitrag entstand an Tag 7.612 auf Samui.',
    );
  });

  it('describes posts before the arrival', () => {
    expect(formatSamuiDaySentence(0)).toBe(
      'Dieser Beitrag entstand einen Tag vor der Ankunft auf Samui.',
    );
    expect(formatSamuiDaySentence(-6)).toBe(
      'Dieser Beitrag entstand 7 Tage vor der Ankunft auf Samui.',
    );
  });
});
