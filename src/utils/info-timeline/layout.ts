/** A linear UTC day scale. Card packing never changes range positions. */
export const DAY = 86_400_000;
export const CARD_WIDTH = 240;
export const CARD_HEIGHT = 208;
export const GAP = 16;
export const PADDING = 144;
export interface TimelineRange {
  id: string;
  person: string;
  title: string;
  start: string;
  end: string | null;
  status: string;
}
export function day(value: string): number {
  return Date.parse(`${value}T00:00:00Z`) / DAY;
}
export function layoutTimeline<T extends TimelineRange>(
  ranges: T[],
  through: string,
  pixelsPerYear = 96,
) {
  if (!ranges.length || !Number.isFinite(pixelsPerYear) || pixelsPerYear <= 0) {
    throw new Error('A timeline needs ranges and a positive scale.');
  }
  const ordered = [...ranges].sort(
    (a, b) => a.start.localeCompare(b.start) || a.id.localeCompare(b.id),
  );
  const first = day(ordered[0]!.start);
  const position = (date: string) =>
    PADDING + ((day(date) - first) / 365.2425) * pixelsPerYear;
  const occupied: [number, number] = [-Infinity, -Infinity];
  const packed = ordered.map((range, index) => {
    const startX = position(range.start);
    const endX = position(range.end ?? through);
    const anchorX = (startX + endX) / 2;
    const side = (index % 2) as 0 | 1;
    const desired = Math.max(GAP, anchorX - CARD_WIDTH / 2);
    // Shift cards, never dates. Two fixed rows keep the axis visible on mobile.
    const x = Math.max(desired, occupied[side]);
    occupied[side] = x + CARD_WIDTH + GAP;
    return { ...range, anchorX, endX, side, startX, x };
  });
  const axisY = CARD_HEIGHT + GAP + 64;
  const cards = packed.map((range) => {
    const y = range.side === 0 ? axisY - 64 - CARD_HEIGHT : axisY + 64;
    const edgeY = range.side === 0 ? y + CARD_HEIGHT : y;
    const bendY = range.side === 0 ? edgeY + GAP : edgeY - GAP;
    const rangeY =
      axisY +
      (range.status === 'acting' ? 12 : range.status === 'military' ? 24 : 0);
    return {
      ...range,
      path: `M ${range.anchorX} ${rangeY} V ${bendY} H ${range.x + CARD_WIDTH / 2} V ${edgeY}`,
      rangeY,
      y,
    };
  });
  return {
    axisY,
    cards,
    height: axisY + 64 + (CARD_HEIGHT + GAP),
    position,
    width: Math.max(
      position(through) + PADDING,
      ...cards.map((c) => c.x + CARD_WIDTH + GAP),
    ),
  };
}
