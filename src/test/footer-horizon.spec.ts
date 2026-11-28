import { expect, test } from '@playwright/test';

const horizon = 'samui-footer-horizon';

test('enters once, settles, and initialises after client navigation', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator(horizon)).not.toHaveAttribute('data-entered');
  await page.locator(horizon).scrollIntoViewIfNeeded();
  await expect(page.locator(horizon)).toHaveAttribute('data-entered', '');
  await expect
    .poll(() =>
      page
        .locator(horizon)
        .evaluate((element) =>
          element
            .getAnimations({ subtree: true })
            .every((animation) => animation.playState === 'finished'),
        ),
    )
    .toBe(true);
  const starts = () =>
    page
      .locator(horizon)
      .evaluate((element) =>
        element
          .getAnimations({ subtree: true })
          .map((animation) => animation.startTime),
      );
  const first = await starts();
  expect(first.length).toBeGreaterThan(0);
  await page.evaluate(() => window.scrollTo({ behavior: 'instant', top: 0 }));
  await page.locator(horizon).scrollIntoViewIfNeeded();
  expect(await starts()).toEqual(first);
  await page.locator('footer a[href="/archiv/"]').click();
  await expect(page).toHaveURL(/\/archiv\/$/);
  await page.locator(horizon).scrollIntoViewIfNeeded();
  await expect(page.locator(horizon)).toHaveAttribute('data-entered', '');
});

for (const width of [320, 768, 1024, 1440]) {
  test(`keeps the centre clear and the artwork inside ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ height: 800, width });
    await page.goto('/');
    await page.locator(horizon).scrollIntoViewIfNeeded();
    for (const mode of ['light', 'dark']) {
      await page.evaluate(
        (theme) =>
          document.documentElement.classList.toggle('dark', theme === 'dark'),
        mode,
      );
      await expect(page.locator(`${horizon} .horizon-palm`)).toBeVisible();
      await expect(page.locator(`${horizon} .horizon-boat`)).toBeVisible();
      const bounds = await page.locator(horizon).evaluate((element) => ({
        overflow: element.scrollWidth > element.clientWidth,
        parts: [
          ...element.querySelectorAll('.horizon-palm, .horizon-boat'),
        ].map((part) => {
          const rect = part.getBoundingClientRect();
          return { left: rect.left, right: rect.right };
        }),
      }));
      expect(bounds.overflow).toBe(false);
      expect(bounds.parts[0]?.left).toBeGreaterThanOrEqual(0);
      expect(bounds.parts[0]?.right).toBeLessThan(width * 0.4);
      expect(bounds.parts[1]?.left).toBeGreaterThan(width * 0.6);
      expect(bounds.parts[1]?.right).toBeLessThanOrEqual(width);
      await expect(page.locator(`${horizon} .horizon-flower`)).toBeVisible({
        visible: width >= 640,
      });
    }
  });
}

test('reduced motion leaves all decoration static', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.locator(horizon).scrollIntoViewIfNeeded();
  await expect(page.locator(`${horizon} .horizon-palm`)).toBeVisible();
  expect(
    await page
      .locator(horizon)
      .evaluate((element) => element.getAnimations({ subtree: true }).length),
  ).toBe(0);
});

test('works without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({
    ignoreHTTPSErrors: true,
    javaScriptEnabled: false,
  });
  const page = await context.newPage();
  await page.goto('https://127.0.0.1:4327/');
  await page.locator(horizon).scrollIntoViewIfNeeded();
  await expect(page.locator(`${horizon} .horizon-palm`)).toBeVisible();
  await expect(page.locator(`${horizon} .horizon-boat`)).toBeVisible();
  await expect(page.locator(horizon)).toHaveAttribute('aria-hidden', 'true');
  await context.close();
});

test('works when viewport observation is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    Reflect.deleteProperty(window, 'IntersectionObserver');
  });
  await page.goto('/');
  await page.locator(horizon).scrollIntoViewIfNeeded();
  await expect(page.locator(`${horizon} .horizon-palm`)).toBeVisible();
  await expect(page.locator(horizon)).not.toHaveAttribute('data-entered');
});
