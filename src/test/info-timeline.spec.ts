import { expect, test } from '@playwright/test';

const route = '/info/premierminister-thailands/';
test('timeline navigation, proportional zoom, details, layers, and list', async ({
  page,
}) => {
  await page.setViewportSize({ height: 1000, width: 1440 });
  await page.goto(route);
  const root = page.locator('info-timeline');
  await expect(root.locator('.timeline-controls')).toBeVisible();
  await expect(
    page.locator('[data-navigation-links] a[href="/info/"]'),
  ).toHaveCount(0);
  await expect(root.locator('[data-card]')).toHaveCount(60);
  expect((await page.locator('main').boundingBox())!.width).toBeCloseTo(
    1440 * 0.9,
    0,
  );
  expect(
    (await root.locator('.timeline-scroll').boundingBox())!.width,
  ).toBeGreaterThan(1000);
  expect(
    await root
      .locator('[data-card]')
      .evaluateAll((cards) =>
        cards.every((card) => card.scrollHeight <= card.clientHeight),
      ),
  ).toBe(true);
  await expect(root.locator('[data-detail]')).toHaveCount(43);
  await root
    .locator('.timeline-scroll')
    .screenshot({ path: '.playwright/info-timeline-desktop.png' });
  const bar = root.locator('[data-range="thaksin-shinawatra-2001-02-09"] rect');
  const before = Number(await bar.getAttribute('width'));
  await root.locator('[data-zoom=in]').click();
  expect(Number(await bar.getAttribute('width'))).toBeCloseTo(before * 2, 5);
  await root.locator('[data-jump="thaksin-shinawatra"]').click();
  const card = root.locator('[data-card="thaksin-shinawatra-2001-02-09"]');
  await expect(card).toBeFocused();
  await card.click();
  await expect(root.locator('dialog')).toBeVisible();
  await expect(root.locator('dialog h3')).toContainText('Thaksin');
  await page.keyboard.press('Escape');
  await expect(root.locator('dialog')).not.toBeVisible();
  await expect(card).toBeFocused();
  await root.locator('[data-layer=family]').check();
  await expect(root).toHaveAttribute('data-family', '');
  await expect(root.locator('[data-layer-content=family]')).toBeVisible();
  await root.locator('[data-layer=party]').check();
  await expect(card.locator('.timeline-card-party')).toHaveText(
    'Thai Rak Thai',
  );
  await root.locator('[data-search]').fill('Shinawatra');
  await expect(root.locator('[data-results]')).toHaveText('3 Personen');
  await expect(root.locator('[data-detail]:visible')).toHaveCount(3);
  await root.locator('[data-search]').fill('');
  await expect(root.locator('[data-results]')).toHaveText('43 Personen');
  await root.locator('[data-decade]').selectOption('2000');
  expect(
    await root.locator('.timeline-scroll').evaluate((el) => el.scrollLeft),
  ).toBeGreaterThan(0);
});
test('mobile bottom sheet fits the viewport and returns focus', async ({
  page,
}) => {
  await page.setViewportSize({ height: 844, width: 390 });
  await page.goto(route);
  const root = page.locator('info-timeline');
  await root
    .locator('.timeline-scroll')
    .screenshot({ path: '.playwright/info-timeline-mobile.png' });
  const card = root.locator('[data-card]').first();
  await card.click();
  const dialog = root.locator('dialog');
  await expect(dialog).toBeVisible();
  const bounds = await dialog.boundingBox();
  expect(bounds!.x).toBeGreaterThanOrEqual(0);
  expect(bounds!.width).toBeLessThanOrEqual(390);
  expect(bounds!.y + bounds!.height).toBeCloseTo(844, 0);
  await root.locator('[data-close]').click();
  await expect(card).toBeFocused();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(390);
});
test('list and portraits remain available without JavaScript', async ({
  browser,
}) => {
  const context = await browser.newContext({
    ignoreHTTPSErrors: true,
    javaScriptEnabled: false,
  });
  const page = await context.newPage();
  await page.goto(`https://127.0.0.1:4327${route}`);
  await expect(page.locator('[data-detail]')).toHaveCount(43);
  await expect(
    page.getByRole('heading', { name: 'Listenansicht' }),
  ).toBeVisible();
  await expect(page.locator('.timeline-controls')).toBeHidden();
  expect(
    await page
      .locator('[data-detail] img')
      .first()
      .evaluate(
        (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
      ),
  ).toBe(true);
  await context.close();
});
test('controls reconnect after an Astro client navigation', async ({
  page,
}) => {
  await page.setViewportSize({ height: 1000, width: 1440 });
  await page.goto('/info/');
  expect((await page.locator('main').boundingBox())!.width).toBe(896);
  await page
    .getByRole('link', { name: 'Thailands Premierminister seit 1932' })
    .click();
  await expect(page.locator('.timeline-controls')).toBeVisible();
  await page.locator('[data-zoom=in]').click();
  await expect(page.locator('[data-scale]')).toHaveText('192 Pixel / Jahr');
  await page.goBack();
  await page
    .getByRole('link', { name: 'Thailands Premierminister seit 1932' })
    .click();
  await page.locator('[data-zoom=in]').click();
  await expect(page.locator('[data-scale]')).toHaveText('192 Pixel / Jahr');
});
