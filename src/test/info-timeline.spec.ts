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
  await expect(root.locator('[data-card]')).toHaveCount(59);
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
  await expect(root.locator('[data-list-panel]')).toBeHidden();
  await expect(root.locator('[data-page]:visible')).toHaveCount(6);
  await root.locator('[data-search]').fill('Thaksin');
  await root.locator('.timeline-list [data-jump="thaksin-shinawatra"]').click();
  await expect(root.locator('[data-page="23"]')).toHaveAttribute(
    'aria-current',
    'true',
  );
  const card = root.locator('[data-card="thaksin-shinawatra-2001-02-09"]');
  await expect(card).toBeFocused();
  await root.locator('[data-search]').fill('');
  await card.click();
  await expect(root.locator('dialog')).toBeVisible();
  await expect(root.locator('dialog h3')).toContainText('Thaksin');
  await expect(root.locator('dialog [lang="th"]').first()).toHaveText(
    'ทักษิณ ชินวัตร',
  );
  await expect(
    root.getByRole('link', { name: 'Wikipedia (Deutsch)' }),
  ).toHaveAttribute('href', 'https://de.wikipedia.org/wiki/Thaksin_Shinawatra');
  await root.locator('[data-detail-step=next]').click();
  await expect(root.locator('dialog h3')).toContainText('Chitchai');
  await expect(root.locator('[data-dialog-period]')).toContainText(
    'Vertretung',
  );
  await root.locator('[data-detail-step=previous]').click();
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
  await expect(root.locator('[data-list-panel]')).toBeHidden();
  await root.locator('[data-search]').fill('ชินวัตร');
  await expect(root.locator('[data-results]')).toHaveText('3 Personen');
  expect(
    (await root.locator('[data-list-panel]').boundingBox())!.height,
  ).toBeLessThanOrEqual(500);
  await root.locator('[data-search]').fill('no-such-person');
  await expect(root.locator('[data-results]')).toHaveText(
    'Keine Personen gefunden.',
  );
  await root.locator('[data-search]').fill('');
  await root.locator('[data-show-list]').click();
  await expect(root.locator('[data-results]')).toHaveText('43 Personen');
  await root.locator('[data-show-list]').click();
  await expect(root.locator('[data-list-panel]')).toBeHidden();
  await root.locator('[data-edge=last]').click();
  const current = root.locator('[data-card="anutin-charnvirakul-2025-09-07"]');
  await expect(current).toBeFocused();
  await expect(
    root.locator('[data-card][data-person="anutin-charnvirakul"]'),
  ).toHaveCount(1);
  await current.click();
  await expect(root.locator('[data-detail-step=next]')).toBeDisabled();
  await root.locator('[data-detail-step=previous]').click();
  await expect(root.locator('dialog h3')).toContainText('Phumtham');
  await page.keyboard.press('Escape');
  await expect(
    root.locator('[data-card="phumtham-wechayachai-2025-07-03"]'),
  ).toBeFocused();
  await root.locator('[data-edge=first]').click();
  await root.locator('[data-card]').first().click();
  await expect(root.locator('[data-detail-step=previous]')).toBeDisabled();
  await page.keyboard.press('Escape');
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
  await expect(page.locator('[data-detail]:visible')).toHaveCount(43);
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

test('modal traversal includes every range and print restores all biographies', async ({
  page,
}) => {
  await page.goto(route);
  const root = page.locator('info-timeline');
  const cards = await root
    .locator('[data-card]')
    .evaluateAll((elements) =>
      elements.map((el) => el.getAttribute('data-card')),
    );
  await root.locator('[data-card]').first().click();
  for (let index = 0; index < cards.length; index++) {
    await expect(root.locator('[data-dialog-period]')).toContainText(
      `Eintrag ${index + 1} von ${cards.length}:`,
    );
    const ids = await root
      .locator('[id]')
      .evaluateAll((elements) => elements.map((el) => el.id));
    expect(new Set(ids).size).toBe(ids.length);
    if (index < cards.length - 1)
      await root.locator('[data-detail-step=next]').click();
  }
  await page.keyboard.press('Escape');
  await page.emulateMedia({ media: 'print' });
  await expect(root.locator('[data-list-panel]')).toBeVisible();
  await expect(root.locator('[data-detail]:visible')).toHaveCount(43);
  await expect(root.locator('.timeline-person-body:visible')).toHaveCount(43);
});
