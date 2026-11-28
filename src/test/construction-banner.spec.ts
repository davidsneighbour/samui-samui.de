import { expect, type Page, test } from '@playwright/test';

type Frame = { masthead: number | null; state: string | null };

// Record the banner state and the masthead position on every frame from the
// first moment the document exists. The window survives client-router swaps.
async function recordFrames(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const frames: Frame[] = [];
    (window as Window & { bannerFrames?: Frame[] }).bannerFrames = frames;
    const record = (): void => {
      frames.push({
        masthead:
          document.querySelector('.masthead')?.getBoundingClientRect().top ??
          null,
        state: document.documentElement.getAttribute(
          'data-construction-banner',
        ),
      });
      requestAnimationFrame(record);
    };
    requestAnimationFrame(record);
  });
}

const frames = (page: Page): Promise<Frame[]> =>
  page.evaluate(
    () => (window as Window & { bannerFrames?: Frame[] }).bannerFrames ?? [],
  );

const transform = (page: Page): Promise<string> =>
  page
    .locator('.construction-banner__inner')
    .evaluate((element) => getComputedStyle(element).transform);

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ height: 900, width: 1280 });
});

test('the banner slides in without moving the page', async ({ page }) => {
  await recordFrames(page);
  await page.goto('/kontakt/');
  await expect(page.locator('html')).toHaveAttribute(
    'data-construction-banner',
    'shown',
  );
  await expect.poll(() => transform(page)).toBe('none');
  await page.waitForTimeout(100);
  const recorded = (await frames(page)).filter((frame) => frame.state);
  const states = recorded.map((frame) => frame.state);
  expect(states[0]).toBe('pending');
  expect(states.at(-1)).toBe('shown');
  expect(states.lastIndexOf('pending')).toBeLessThan(states.indexOf('shown'));
  const tops = new Set(
    recorded.map((frame) => frame.masthead).filter((top) => top !== null),
  );
  expect(tops.size).toBe(1);
  await expect(page.locator('#construction-banner')).toBeVisible();
});

test('a dismissed banner is never rendered', async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem('construction-banner-dismissed', '1'),
  );
  await recordFrames(page);
  await page.goto('/kontakt/');
  await page.waitForTimeout(300);
  const states = new Set(
    (await frames(page)).map((frame) => frame.state).filter(Boolean),
  );
  expect([...states]).toEqual(['dismissed']);
  await expect(page.locator('#construction-banner')).toBeHidden();
});

test('a client-router swap keeps the banner in place without a new slide', async ({
  page,
}) => {
  await recordFrames(page);
  await page.goto('/kontakt/');
  await expect.poll(() => transform(page)).toBe('none');
  const before = (await frames(page)).length;
  await page.evaluate(() => {
    (window as Window & { swapMarker?: boolean }).swapMarker = true;
  });
  await page.locator('[data-navigation-links] a[href="/archiv/"]').click();
  await page.waitForURL('/archiv/');
  await page.waitForTimeout(300);
  expect(
    await page.evaluate(
      () => (window as Window & { swapMarker?: boolean }).swapMarker,
    ),
  ).toBe(true);
  const after = (await frames(page)).slice(before).map((frame) => frame.state);
  expect(after).not.toContain('pending');
  expect(after.at(-1)).toBe('shown');
  expect(await transform(page)).toBe('none');
});

test('a closed banner stays away after a client-router swap', async ({
  page,
}) => {
  await page.goto('/kontakt/');
  await page.getByRole('button', { name: 'Hinweis schließen' }).click();
  await expect(page.locator('#construction-banner')).toBeHidden();
  await page.locator('[data-navigation-links] a[href="/archiv/"]').click();
  await page.waitForURL('/archiv/');
  await expect(page.locator('html')).toHaveAttribute(
    'data-construction-banner',
    'dismissed',
  );
  await expect(page.locator('#construction-banner')).toBeHidden();
});

test('without JavaScript the banner shows', async ({ browser, baseURL }) => {
  if (!baseURL) throw new Error('Expected a configured test server URL.');
  const context = await browser.newContext({
    baseURL,
    ignoreHTTPSErrors: true,
    javaScriptEnabled: false,
  });
  try {
    const page = await context.newPage();
    await page.goto('/kontakt/');
    await expect(page.locator('#construction-banner')).toBeVisible();
    await expect(page.locator('.construction-banner__inner')).toBeInViewport();
  } finally {
    await context.close();
  }
});
