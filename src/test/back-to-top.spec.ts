import { expect, type Page, test } from '@playwright/test';

const scrollToY = (page: Page, y: number) =>
  page.evaluate((top) => window.scrollTo({ behavior: 'instant', top }), y);

const screens = (page: Page, count: number) =>
  page.evaluate((factor) => Math.round(innerHeight * factor), count);

test.describe('desktop', () => {
  test.use({ viewport: { height: 800, width: 1280 } });

  test('appears after 1.5 screens and returns to the top', async ({ page }) => {
    await page.goto('/');
    const button = page.getByRole('button', { name: 'Zum Seitenanfang' });

    await expect(button).toBeHidden();
    await scrollToY(page, await screens(page, 1.3));
    await expect(button).toBeHidden();

    await scrollToY(page, await screens(page, 1.6));
    await expect(button).toBeVisible();

    await button.click();
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
    await expect(button).toBeHidden();
    // Focus continues at the start of the page, not on a hidden button.
    await expect(page.locator('a[href="#main"]').first()).toBeFocused();
  });
});

test.describe('touch device', () => {
  test.use({
    hasTouch: true,
    isMobile: true,
    viewport: { height: 844, width: 390 },
  });

  test('shows only while scrolling up or near the end', async ({ page }) => {
    await page.goto('/');
    const button = page.getByRole('button', { name: 'Zum Seitenanfang' });
    const far = await screens(page, 2);

    for (const step of [0.5, 1, 1.5, 2]) {
      await scrollToY(page, await screens(page, step));
    }
    await expect(button).toBeHidden();

    await scrollToY(page, far - 100);
    await expect(button).toBeVisible();

    await scrollToY(page, far + 100);
    await expect(button).toBeHidden();

    await scrollToY(page, 1_000_000);
    await expect(button).toBeVisible();
  });

  test('always shows from "Weitere aktuelle Beiträge" downwards', async ({
    page,
  }) => {
    await page.goto('/');
    const button = page.getByRole('button', { name: 'Zum Seitenanfang' });
    const section = page.locator('[data-back-to-top-start]');
    const sectionTop = await section.evaluate(
      (node) => node.getBoundingClientRect().top + scrollY,
    );

    // Scrolling down would normally keep the button hidden on touch devices.
    await scrollToY(page, sectionTop - 200);
    await scrollToY(page, sectionTop);
    await expect(button).toBeVisible();

    await scrollToY(page, sectionTop + 400);
    await expect(button).toBeVisible();

    await scrollToY(page, 0);
    await expect(button).toBeHidden();
  });
});
