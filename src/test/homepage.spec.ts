import { expect, test } from '@playwright/test';

test('keeps the full lead and continues into ten previews and archive pages', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('main article')).toHaveCount(11);
  await expect(
    page.locator('section[aria-labelledby="weitere-beitraege"] article'),
  ).toHaveCount(10);

  const lead = page.locator('main article').first();
  const articleHref = await lead.locator('h2 a').first().getAttribute('href');
  if (!articleHref) throw new Error('Expected a canonical lead article link.');
  const fullText = await lead.locator('.prose-reading').innerText();
  const bodyImages = lead.locator('.prose-reading img');
  await expect(lead.locator('img[__astro_image_]')).toHaveCount(0);
  const imageAlts = await bodyImages.evaluateAll((images) =>
    images.map((image) => image.getAttribute('alt')),
  );
  for (const image of await bodyImages.all()) {
    await expect(image).toHaveAttribute('src', /\S/);
    await image.scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        image.evaluate((node) => (node as HTMLImageElement).naturalWidth),
      )
      .toBeGreaterThan(0);
  }
  const homepageLinks = await page
    .locator('main article h2 > a')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href')));

  await page.goto(articleHref);
  await expect(page.locator('.prose-reading')).toHaveText(fullText);
  expect(
    await page
      .locator('.prose-reading img')
      .evaluateAll((images) =>
        images.map((image) => image.getAttribute('alt')),
      ),
  ).toEqual(imageAlts);
  await expect(
    page.getByRole('navigation', { name: 'Breadcrumb' }),
  ).toBeVisible();

  await page.goto('/seite/2/');
  await expect(page.locator('main article')).toHaveCount(20);
  const nextLinks = await page
    .locator('main article h2 > a')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href')));
  expect(new Set([...homepageLinks, ...nextLinks]).size).toBe(31);
  await expect(page.locator('#und-sonst')).toHaveCount(0);
});

test('discovery offers six working internal destinations and historical context', async ({
  page,
}) => {
  await page.goto('/');
  const discovery = page.getByRole('region', {
    exact: true,
    name: 'Und sonst?',
  });
  await expect(discovery.getByRole('link')).toHaveCount(6);
  await expect(discovery).toContainText('heute überholt');
  await expect(discovery).toContainText('Januar 2005');
  const hrefs = await discovery
    .getByRole('link')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href')));
  for (const href of hrefs) {
    expect(href).toMatch(/^\//);
    const response = await page.request.get(href ?? '');
    expect(response.status(), href ?? 'missing href').toBe(200);
  }
});

for (const width of [390, 768, 1440]) {
  for (const theme of ['dark', 'light']) {
    test(`homepage reflows and keyboard jumps work at ${width}px in ${theme} mode`, async ({
      page,
    }) => {
      await page.setViewportSize({ height: 844, width });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.addInitScript(
        (value) => localStorage.setItem('samui-theme', value),
        theme,
      );
      await page.goto('/');
      await expect(page.locator('html')).toHaveClass(
        theme === 'dark' ? /dark/ : /^(?!.*dark)/,
      );
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);

      await page
        .getByRole('link', { exact: true, name: 'Weitere Beiträge' })
        .focus();
      await page.keyboard.press('Enter');
      const recent = page.getByRole('heading', {
        name: 'Weitere aktuelle Beiträge',
      });
      await expect(recent).toBeFocused();
      await expect
        .poll(async () => (await recent.boundingBox())?.y ?? -1)
        .toBeGreaterThanOrEqual(0);
      const navigationHeight = await page
        .locator('[data-header-navigation]')
        .evaluate((node) => node.getBoundingClientRect().height);
      expect((await recent.boundingBox())?.y).toBeGreaterThanOrEqual(
        navigationHeight - 1,
      );

      await page.getByRole('link', { exact: true, name: 'Und sonst?' }).focus();
      await page.keyboard.press('Enter');
      await expect(
        page.getByRole('heading', { exact: true, name: 'Und sonst?' }),
      ).toBeFocused();
      const columns = await page
        .locator('section[aria-labelledby="und-sonst"] > div')
        .evaluate(
          (node) =>
            getComputedStyle(node).gridTemplateColumns.split(' ').length,
        );
      expect(columns).toBe(width < 768 ? 1 : 3);

      await page
        .getByRole('link', { exact: true, name: 'Über Patrick' })
        .last()
        .click();
      await page.locator('.masthead__link').click();
      await page
        .getByRole('link', { exact: true, name: 'Weitere Beiträge' })
        .focus();
      await page.keyboard.press('Enter');
      await expect(
        page.getByRole('heading', { name: 'Weitere aktuelle Beiträge' }),
      ).toBeFocused();
    });
  }
}

test('preview media widths are balanced again after returning by a client-router swap', async ({
  page,
}) => {
  await page.setViewportSize({ height: 900, width: 1280 });
  await page.goto('/');
  const widths = () =>
    page
      .locator('[data-balanced-media]')
      .evaluateAll((cards) =>
        cards.map((card) =>
          (card as HTMLElement).style.getPropertyValue(
            '--balanced-media-width',
          ),
        ),
      );
  await expect
    .poll(async () => (await widths()).filter(Boolean).length)
    .toBeGreaterThan(0);
  const first = await widths();

  await page.evaluate(() => {
    (window as Window & { swapMarker?: boolean }).swapMarker = true;
  });
  await page.locator('[data-navigation-links] a[href="/kontakt/"]').click();
  await page.waitForURL('/kontakt/');
  await page.locator('.masthead__link').click();
  await page.waitForURL('/');
  expect(
    await page.evaluate(
      () => (window as Window & { swapMarker?: boolean }).swapMarker,
    ),
  ).toBe(true);
  await expect.poll(widths).toEqual(first);
});
