import { expect, type Page, test } from '@playwright/test';

/** Record every distinct scroll position for `duration` milliseconds. */
const recordScroll = (duration: number) => {
  const positions: number[] = [];
  const started = performance.now();
  const tick = () => {
    const y = Math.round(scrollY);
    if (positions.at(-1) !== y) positions.push(y);
    if (performance.now() - started < duration) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  (window as Window & { scrollPositions?: number[] }).scrollPositions =
    positions;
};

const scrollPositions = (page: Page) =>
  page.evaluate(
    () =>
      (window as Window & { scrollPositions?: number[] }).scrollPositions ?? [],
  );

test('same-page jump links glide to their target', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).not.toHaveAttribute('data-instant-scroll');

  await page.evaluate(recordScroll, 2500);
  await page.getByRole('link', { exact: true, name: 'Und sonst?' }).click();

  const heading = page.getByRole('heading', {
    exact: true,
    name: 'Und sonst?',
  });
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport();
  await page.waitForTimeout(2600);

  // An instant jump has one new position; a glide passes through many.
  expect((await scrollPositions(page)).length).toBeGreaterThan(10);
});

test('arriving on a page with a fragment jumps instantly', async ({ page }) => {
  await page.addInitScript(recordScroll, 3000);
  await page.goto(
    '/kleingedrucktes/datenschutzerklaerung/#einsatz-von-vimeo-komponenten',
  );
  await expect(page.locator('#einsatz-von-vimeo-komponenten')).toBeInViewport();
  await expect(page.locator('html')).not.toHaveAttribute('data-instant-scroll');
  await page.waitForTimeout(500);

  // Start position plus the target; late layout shifts may add one more.
  expect((await scrollPositions(page)).length).toBeLessThanOrEqual(3);
});

test('reduced motion keeps same-page jumps instant', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.evaluate(recordScroll, 1500);
  await page.getByRole('link', { exact: true, name: 'Und sonst?' }).click();
  await expect(
    page.getByRole('heading', { exact: true, name: 'Und sonst?' }),
  ).toBeFocused();
  await page.waitForTimeout(1600);

  expect((await scrollPositions(page)).length).toBeLessThanOrEqual(3);
});
