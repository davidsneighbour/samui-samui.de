export function parseFilmTime(value: string): number | null {
  const text = value.trim();
  if (!/^\d+(?::[0-5]\d){0,2}$/.test(text)) return null;

  const seconds = text
    .split(':')
    .reduce((total, part) => total * 60 + Number(part), 0);
  return Number.isSafeInteger(seconds) ? seconds : null;
}
