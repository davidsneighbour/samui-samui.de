import { expect, test } from '@playwright/test';

const widths = [
  320, 375, 390, 430, 575, 576, 768, 992, 1024, 1200, 1400, 1920, 2560, 3840,
];

for (const width of widths) {
  test(`masthead clips one photo through the island and two words at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ height: 500, width });
    await page.goto('/tests/masthead-frame');
    const homeLink = page.locator('.masthead__link');
    await expect(homeLink).toHaveText('Samui? Samui!');
    await expect(homeLink.locator('span.sr-only')).toHaveText('Samui? Samui!');
    expect(await homeLink.getAttribute('aria-label')).toBeNull();
    const artwork = page.locator('.masthead__artwork');
    await expect(artwork).toHaveAttribute('aria-hidden', 'true');
    await expect(artwork.locator('image.masthead__photo')).toHaveCount(1);
    await expect(artwork.locator('mask > .masthead__word')).toHaveCount(2);
    await expect(artwork.locator('image.masthead__photo')).toHaveAttribute(
      'href',
      '/assets/header/header-201906.jpg',
    );
    await expect(artwork.locator('g:has(> image)')).toHaveAttribute(
      'mask',
      'url(#masthead-photo-cutout)',
    );
    await expect(
      artwork.locator(
        width >= 768
          ? '.masthead__island--detail'
          : '.masthead__island--simple',
      ),
    ).toHaveAttribute('fill-rule', 'evenodd');
    await expect(page.locator('.masthead__link')).toHaveAccessibleName(
      'Samui? Samui!',
    );
    const metrics = await artwork.evaluate((node) => {
      const paths = [
        ...node.querySelectorAll<SVGPathElement>('mask path'),
      ].filter(
        (path) =>
          getComputedStyle(path).display !== 'none' &&
          !path.classList.contains('masthead__exclamation') &&
          !path.classList.contains('masthead__question-mark'),
      );
      const boxes = paths.map((path) => {
        const box = path.getBBox();
        if (path.classList.contains('masthead__word')) {
          const punctuation = node
            .querySelector<SVGPathElement>(
              path.classList.contains('masthead__word--answer')
                ? '.masthead__exclamation'
                : '.masthead__question-mark',
            )!
            .getBBox();
          const right = Math.max(
            box.x + box.width,
            punctuation.x + punctuation.width,
          );
          const bottom = Math.max(
            box.y + box.height,
            punctuation.y + punctuation.height,
          );
          box.x = Math.min(box.x, punctuation.x);
          box.y = Math.min(box.y, punctuation.y);
          box.width = right - box.x;
          box.height = bottom - box.y;
        }
        const screenMatrix = path.getScreenCTM();
        const rootMatrix = (node as SVGSVGElement).getScreenCTM();
        const matrix =
          screenMatrix && rootMatrix
            ? rootMatrix.inverse().multiply(screenMatrix)
            : null;
        if (!matrix) throw new Error('Expected a transformed artwork path.');
        const topLeft = new DOMPoint(box.x, box.y).matrixTransform(matrix);
        const bottomRight = new DOMPoint(
          box.x + box.width,
          box.y + box.height,
        ).matrixTransform(matrix);
        return {
          bottom: bottomRight.y,
          left: topLeft.x,
          right: bottomRight.x,
          top: topLeft.y,
        };
      });
      const dots = paths.slice(1).map((path) => {
        const contours = (
          path.classList.contains('masthead__word--answer')
            ? (node
                .querySelector('.masthead__exclamation')!
                .getAttribute('d') ?? '')
            : (node
                .querySelector('.masthead__question-mark')!
                .getAttribute('d') ?? '')
        )
          .split(/(?=M)/)
          .slice(-2);
        const probe = document.createElementNS(
          'http://www.w3.org/2000/svg',
          'path',
        );
        probe.style.visibility = 'hidden';
        node.append(probe);
        const candidates = contours.map((d) => {
          probe.setAttribute('d', d);
          return probe.getBBox();
        });
        probe.remove();
        const dot = candidates.sort((a, b) => a.height - b.height)[0];
        const screenMatrix = path.getScreenCTM();
        const rootMatrix = (node as SVGSVGElement).getScreenCTM();
        if (!dot || !screenMatrix || !rootMatrix)
          throw new Error('Expected punctuation dot bounds.');
        return new DOMPoint(
          dot.x + dot.width / 2,
          dot.y + dot.height / 2,
        ).matrixTransform(rootMatrix.inverse().multiply(screenMatrix)).x;
      });
      const canvas = (node as SVGSVGElement).viewBox.baseVal;
      const divider = document
        .querySelector('.masthead__divider')
        ?.getBoundingClientRect();
      const rootMatrix = (node as SVGSVGElement).getScreenCTM();
      if (!divider || !rootMatrix)
        throw new Error('Expected divider and artwork.');
      const blockCentre =
        (Math.min(...boxes.map((box) => box.left)) +
          Math.max(...boxes.map((box) => box.right))) /
        2;
      return {
        artworkWidth: node.getBoundingClientRect().width,
        boxes,
        canvasCentre: canvas.x + canvas.width / 2,
        dividerCentre: divider.left + divider.width / 2,
        documentWidth: document.documentElement.scrollWidth,
        dots,
        viewport: innerWidth,
        visibleCentre: new DOMPoint(blockCentre, 0).matrixTransform(rootMatrix)
          .x,
      };
    });
    const [island, question, answer] = metrics.boxes;
    if (!island || !question || !answer)
      throw new Error('Expected three clipping shapes.');
    expect(island.right).toBeLessThan(question.left);
    expect(question.left - island.right).toBeCloseTo(25.98, 2);
    expect(question.bottom).toBeLessThan(answer.top);
    expect(metrics.dots[0]).toBeCloseTo(metrics.dots[1] ?? 0, 2);
    expect((question.top + answer.bottom) / 2).toBeCloseTo(
      (island.top + island.bottom) / 2,
      2,
    );
    expect(Math.abs(question.left - answer.left)).toBeLessThanOrEqual(1);
    for (const box of metrics.boxes) {
      expect(box.left).toBeGreaterThanOrEqual(0);
      expect(box.right).toBeLessThanOrEqual(900);
      expect(box.top).toBeGreaterThanOrEqual(0);
      expect(box.bottom).toBeLessThanOrEqual(300);
    }
    expect(
      (Math.min(...metrics.boxes.map((box) => box.left)) +
        Math.max(...metrics.boxes.map((box) => box.right))) /
        2,
    ).toBeCloseTo(metrics.canvasCentre, 2);
    expect(metrics.visibleCentre).toBeCloseTo(metrics.dividerCentre, 2);
    expect(metrics.documentWidth).toBeLessThanOrEqual(metrics.viewport + 1);
    expect(metrics.artworkWidth).toBeCloseTo(Math.min(width - 32, 1200), 0);
  });
}

test('the site name exists as link text in the initial HTML without JavaScript', async ({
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
    const response = await page.goto('/tests/masthead-frame');
    expect(await response?.text()).toMatch(
      /<span\b[^>]*class="sr-only"[^>]*>Samui\? Samui!<\/span>/,
    );
    await expect(page.locator('.masthead__link')).toHaveText('Samui? Samui!');
    await expect(page.locator('.masthead__link')).toHaveAccessibleName(
      'Samui? Samui!',
    );
  } finally {
    await context.close();
  }
});

test('the prototype exclamation spans both lines on hover and keyboard focus', async ({
  page,
}) => {
  await page.goto('/tests/masthead-frame');
  const punctuation = page.locator('.masthead__exclamation');
  const dimensions = () =>
    punctuation.evaluate((element) => {
      const path = element as SVGPathElement;
      const box = path.getBBox();
      const matrix = path.getScreenCTM()!;
      const centre = new DOMPoint(
        box.x + box.width / 2,
        box.y + box.height / 2,
      ).matrixTransform(matrix);
      return {
        height: box.height * matrix.d,
        width: box.width * matrix.a,
        x: centre.x,
        y: centre.y,
      };
    });
  const before = await dimensions();
  const wordBounds = await page
    .locator('.masthead__word, .masthead__question-mark')
    .evaluateAll((elements) =>
      elements.map((element) => {
        const path = element as SVGPathElement;
        const box = path.getBBox();
        const matrix = path.getScreenCTM()!;
        return {
          bottom: (box.y + box.height) * matrix.d + matrix.f,
          right: (box.x + box.width) * matrix.a + matrix.e,
          top: box.y * matrix.d + matrix.f,
        };
      }),
    );
  const top = Math.min(...wordBounds.map((bounds) => bounds.top));
  const bottom = Math.max(...wordBounds.map((bounds) => bounds.bottom));
  const letters = await page
    .locator('.masthead__word--answer')
    .getAttribute('transform');
  await page.locator('.masthead__link').hover();
  await expect
    .poll(async () => (await dimensions()).height / before.height)
    .toBeCloseTo(4.56773 / 2, 2);
  await expect
    .poll(() =>
      page
        .locator('.masthead__question-mark')
        .evaluate((node) => getComputedStyle(node).opacity),
    )
    .toBe('0');
  const letterGap = await page
    .locator('.masthead__word--answer')
    .evaluate((element) => {
      const path = element as SVGPathElement;
      const contours = path.getAttribute('d')!.split(/(?=M)/);
      const probe = document.createElementNS(
        'http://www.w3.org/2000/svg',
        'path',
      );
      probe.style.visibility = 'hidden';
      path.ownerSVGElement!.append(probe);
      probe.setAttribute('d', contours.at(-2)!);
      const u = probe.getBBox();
      probe.setAttribute('d', contours.at(-1)!);
      const i = probe.getBBox();
      probe.remove();
      const matrix = path.getScreenCTM()!;
      return {
        gap: (i.x - u.x - u.width) * matrix.a,
        right: (i.x + i.width) * matrix.a + matrix.e,
      };
    });
  const after = await dimensions();
  expect(after.x - after.width / 2 - letterGap.right).toBeCloseTo(
    letterGap.gap,
    2,
  );
  expect(after.y - after.height / 2).toBeCloseTo(top, 1);
  expect(after.y + after.height / 2).toBeCloseTo(bottom, 1);
  expect(after.x - after.width / 2).toBeGreaterThan(
    Math.max(
      ...wordBounds
        .slice(0, 1)
        .concat(wordBounds.slice(2))
        .map((bounds) => bounds.right),
    ),
  );
  expect(after.width / before.width).toBeCloseTo(
    after.height / before.height,
    2,
  );
  await expect(page.locator('.masthead__word--answer')).toHaveAttribute(
    'transform',
    letters!,
  );
  await page.mouse.move(0, 0);
  await expect
    .poll(() =>
      page
        .locator('.masthead__question-mark')
        .evaluate((node) => getComputedStyle(node).opacity),
    )
    .toBe('1');
  await expect
    .poll(async () => (await dimensions()).height / before.height)
    .toBeCloseTo(1, 2);
  await page.locator('.masthead__link').focus();
  await expect
    .poll(async () => (await dimensions()).height / before.height)
    .toBeCloseTo(4.56773 / 2, 2);
  await expect
    .poll(() =>
      page
        .locator('.masthead__question-mark')
        .evaluate((node) => getComputedStyle(node).opacity),
    )
    .toBe('0');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect
    .poll(async () => (await dimensions()).height / before.height)
    .toBeCloseTo(1, 2);
  await expect
    .poll(() =>
      page
        .locator('.masthead__question-mark')
        .evaluate((node) => getComputedStyle(node).opacity),
    )
    .toBe('1');
});

test('the first line grows to the second line size on hover and keyboard focus', async ({
  page,
}) => {
  await page.goto('/tests/masthead-frame');
  const bounds = (selector: string) =>
    page.locator(selector).evaluate((element) => {
      const shape = element as SVGGraphicsElement;
      const box = shape.getBBox();
      const matrix = shape.getScreenCTM()!;
      const topLeft = new DOMPoint(box.x, box.y).matrixTransform(matrix);
      const bottomRight = new DOMPoint(
        box.x + box.width,
        box.y + box.height,
      ).matrixTransform(matrix);
      return {
        bottom: bottomRight.y,
        left: topLeft.x,
        right: bottomRight.x,
        top: topLeft.y,
      };
    });
  const height = (box: { bottom: number; top: number }) => box.bottom - box.top;
  const question = '.masthead__word--question';
  const answer = await bounds('.masthead__word--answer');
  const before = await bounds(question);
  expect(height(before) / height(answer)).toBeCloseTo(1.92645 / 2, 3);

  await page.locator('.masthead__link').hover();
  await expect
    .poll(async () => height(await bounds(question)) / height(answer))
    .toBeCloseTo(1, 3);
  const grown = await bounds(question);
  expect(grown.left).toBeCloseTo(answer.left, 1);
  expect(grown.right).toBeCloseTo(answer.right, 1);
  expect(grown.top).toBeCloseTo(before.top, 1);
  expect(grown.bottom).toBeLessThan(answer.top);
  await expect
    .poll(async () => (await bounds('.masthead__exclamation')).left)
    .toBeGreaterThan(grown.right);
  const veil = await bounds('.masthead__question-veil');
  for (const edge of ['bottom', 'left', 'right', 'top'] as const) {
    expect(veil[edge]).toBeCloseTo(grown[edge], 1);
  }

  await page.mouse.move(0, 0);
  await expect
    .poll(async () => height(await bounds(question)) / height(before))
    .toBeCloseTo(1, 3);
  await page.locator('.masthead__link').focus();
  await expect
    .poll(async () => height(await bounds(question)) / height(answer))
    .toBeCloseTo(1, 3);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect
    .poll(async () => height(await bounds(question)) / height(before))
    .toBeCloseTo(1, 3);
  const veilAtRest = await bounds('.masthead__question-veil');
  expect(veilAtRest.left).toBeCloseTo(before.left, 1);
  expect(height(veilAtRest)).toBeCloseTo(height(before), 1);
});

test('a page load under a still cursor plays the masthead hover response', async ({
  page,
}) => {
  await page.setViewportSize({ height: 900, width: 1280 });
  await page.goto('/kontakt/');
  const link = page.locator('.masthead__link');
  const scale = () =>
    page
      .locator('.masthead__word--question')
      .evaluate(
        (element) => new DOMMatrix(getComputedStyle(element).transform).a,
      );
  const box = await link.boundingBox();
  if (!box) throw new Error('Expected a visible masthead link.');
  const point = { x: box.x + box.width * 0.6, y: box.y + box.height / 2 };

  // Client-router swap: Chromium may update :hover itself, or the script
  // marks the link. Either way the response plays without a movement.
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  await page.mouse.up();
  await page.waitForURL('/');
  await expect.poll(scale).toBeCloseTo(2, 3);
  await page.mouse.move(0, 0);
  await expect(link).not.toHaveAttribute('data-pointer-over');
  await expect.poll(scale).toBeCloseTo(1.92645, 3);

  // A reload is a full page load: only the position kept in sessionStorage
  // tells the new document where the cursor is.
  await page.mouse.move(point.x, point.y);
  await expect.poll(scale).toBeCloseTo(2, 3);
  await page.reload();
  await expect(link).toHaveAttribute('data-pointer-over', '');
  await expect.poll(scale).toBeCloseTo(2, 3);
  await page.mouse.move(0, 0);
  await expect(link).not.toHaveAttribute('data-pointer-over');
  await expect.poll(scale).toBeCloseTo(1.92645, 3);

  await page.locator('[data-navigation-links] a[href="/kontakt/"]').click();
  await page.waitForURL('/kontakt/');
  await page.waitForTimeout(300);
  await expect(link).not.toHaveAttribute('data-pointer-over');
  expect(await scale()).toBeCloseTo(1.92645, 3);
});

test('a quick left-right scrub shows the whole painting until the pointer leaves', async ({
  page,
}) => {
  await page.setViewportSize({ height: 900, width: 1280 });
  const imageRequests: string[] = [];
  page.on('request', (request) => {
    if (request.url().includes('/assets/header/header-201906.jpg'))
      imageRequests.push(request.url());
  });
  await page.goto('/kontakt/');
  const link = page.locator('.masthead__link');
  const opacity = (selector: string) =>
    page
      .locator(selector)
      .evaluate((element) => Number(getComputedStyle(element).opacity));
  const box = await link.boundingBox();
  if (!box) throw new Error('Expected a visible masthead link.');
  const y = box.y + box.height / 2;
  const left = box.x + box.width * 0.4;
  const right = box.x + box.width * 0.6;
  await page.mouse.move(left, y);

  // Slow back-and-forth: the direction changes are too far apart.
  for (const x of [right, left, right]) {
    await page.mouse.move(x, y, { steps: 5 });
    await page.waitForTimeout(450);
  }
  await expect(link).not.toHaveAttribute('data-painting');

  for (const x of [left, right, left, right, left]) {
    await page.mouse.move(x, y, { steps: 4 });
  }
  await expect(link).toHaveAttribute('data-painting', '');
  await expect.poll(() => opacity('.masthead__painting')).toBe(1);
  await expect.poll(() => opacity('.masthead__cutout')).toBe(0);
  await expect.poll(() => opacity('.masthead__question-veil')).toBe(0);
  const painting = await page
    .locator('.masthead__painting')
    .evaluate((element) => {
      const image = element as SVGImageElement;
      return {
        height: image.height.baseVal.value,
        width: image.width.baseVal.value,
        x: image.x.baseVal.value,
      };
    });
  expect(painting.height).toBe(300);
  expect(painting.width).toBe(750);
  expect(painting.x).toBeCloseTo(31.76094, 4);

  await page.mouse.move(box.x + box.width / 2, box.y + box.height + 200);
  await expect(link).not.toHaveAttribute('data-painting');
  await expect.poll(() => opacity('.masthead__painting')).toBe(0);
  await expect.poll(() => opacity('.masthead__cutout')).toBe(1);
  expect(imageRequests).toHaveLength(1);
});

test('the tagline links to the homepage without a second tab stop', async ({
  page,
}) => {
  await page.goto('/kontakt/');
  const tagline = page.locator('a.masthead__tagline');
  await expect(tagline).toHaveAttribute('href', '/');
  await expect(tagline).toHaveAttribute('tabindex', '-1');
  await expect(
    page.getByRole('link', { name: /^Samui\? Samui!$/ }),
  ).toBeVisible();
  const decoration = await tagline.evaluate(
    (element) => getComputedStyle(element).textDecorationLine,
  );
  expect(decoration).toBe('none');

  await page.locator('.masthead__link').focus();
  await page.keyboard.press('Tab');
  await expect(tagline).not.toBeFocused();
  await expect(page.locator('.masthead__tagline-info')).toBeFocused();

  await tagline.click();
  await page.waitForURL('/');
  await expect(page.locator('h1.masthead')).toHaveCount(1);
});

test('only the homepage uses the unchanged masthead as its main heading', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('h1.masthead')).toHaveCount(1);
  const heading = page.locator('h1.masthead');
  await expect(heading.locator('.masthead__link')).toHaveText('Samui? Samui!');
  await expect(heading.locator('.masthead__tagline')).not.toBeEmpty();

  for (const width of [375, 1200]) {
    await page.setViewportSize({ height: 900, width });
    await page.evaluate(() => document.fonts.ready);
    const metrics = await heading.evaluate((node) => {
      const measure = () =>
        [
          node,
          ...node.querySelectorAll(
            '.masthead__link, .masthead__tagline-wrap, .masthead__tagline',
          ),
        ].map((element) => {
          const { x, y, width, height } = element.getBoundingClientRect();
          const style = getComputedStyle(element);
          return {
            colour: style.color,
            height,
            size: style.fontSize,
            weight: style.fontWeight,
            width,
            x,
            y,
          };
        });
      const headingMetrics = measure();
      // Simulate the previous div wrapper, including its inherited font weight.
      node.style.fontWeight = 'inherit';
      const wrapper = document.createElement('div');
      for (const attribute of node.attributes)
        wrapper.setAttribute(attribute.name, attribute.value);
      wrapper.append(...node.childNodes);
      node.replaceWith(wrapper);
      const divMetrics = [
        wrapper,
        ...wrapper.querySelectorAll(
          '.masthead__link, .masthead__tagline-wrap, .masthead__tagline',
        ),
      ].map((element) => {
        const { x, y, width, height } = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        return {
          colour: style.color,
          height,
          size: style.fontSize,
          weight: style.fontWeight,
          width,
          x,
          y,
        };
      });
      node.append(...wrapper.childNodes);
      node.style.removeProperty('font-weight');
      wrapper.replaceWith(node);
      return { divMetrics, headingMetrics };
    });
    expect(metrics.headingMetrics).toEqual(metrics.divMetrics);
  }

  await page.goto('/archiv/');
  await expect(page.locator('h1.masthead')).toHaveCount(0);
  await expect(page.locator('div.masthead')).toHaveCount(1);
});
