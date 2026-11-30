import { z } from 'zod';
/** An explicit editorial opt-in; strings such as "true" are invalid. */
export const wideLayoutSchema = z.boolean().default(false);
export function pageMainClasses(wideLayout = false): string {
  return wideLayout
    ? 'mx-auto w-full max-w-none px-4 py-8 xl:w-[90%]'
    : 'mx-auto max-w-4xl px-4 py-8';
}
