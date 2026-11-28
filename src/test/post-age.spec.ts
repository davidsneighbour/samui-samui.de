import { expect, test } from '@playwright/test';

const post = '/2026/11/flughafen-samui-ausbau-2027/';
const sentence = (page: import('@playwright/test').Page) =>
  page.locator('[data-post-clause]');

test('the post-day sentence adds how long ago the post was written', async ({
  page,
}) => {
  // 12 December 2026, 06:30 in Thailand; the post is from 27 November 2026.
  await page.clock.setFixedTime(new Date('2026-12-12T06:30:00+07:00'));
  await page.goto(post);
  await expect(sentence(page)).toHaveText(
    /^Dieser Beitrag entstand an Tag [\d.]+ auf Samui, also vor 15 Tagen\.$/,
  );
  await expect(sentence(page).locator('time')).toHaveAttribute(
    'datetime',
    '2026-11-27',
  );
});

test('years and days, counted in Thailand calendar days', async ({ page }) => {
  // 23:30 UTC on 28 November 2029 is already 29 November in Thailand.
  await page.clock.setFixedTime(new Date('2029-11-28T23:30:00Z'));
  await page.goto(post);
  await expect(sentence(page)).toHaveText(/, also vor 3 Jahren und 2 Tagen\.$/);
});

test('a client-router swap fills in the sentence on the new page', async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date('2026-12-12T06:30:00+07:00'));
  await page.goto('/kontakt/');
  await page.evaluate(() => {
    (window as Window & { swapMarker?: boolean }).swapMarker = true;
  });
  await page.evaluate((href) => {
    const link = document.createElement('a');
    link.href = href;
    document.body.append(link);
    link.click();
  }, post);
  await page.waitForURL(post);
  expect(
    await page.evaluate(
      () => (window as Window & { swapMarker?: boolean }).swapMarker,
    ),
  ).toBe(true);
  await expect(sentence(page)).toHaveText(/, also vor 15 Tagen\.$/);
});

test('without JavaScript the plain sentence stays', async ({
  browser,
  baseURL,
}) => {
  if (!baseURL) throw new Error('Expected a configured test server URL.');
  const context = await browser.newContext({
    baseURL,
    ignoreHTTPSErrors: true,
    javaScriptEnabled: false,
  });
  try {
    const page = await context.newPage();
    await page.goto(post);
    await expect(sentence(page)).toHaveText(
      /^\s*Dieser Beitrag entstand an Tag [\d.]+ auf Samui\.\s*$/,
    );
  } finally {
    await context.close();
  }
});
