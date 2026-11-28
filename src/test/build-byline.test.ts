import type { BuildInfo } from '@utils/build-info';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import BuildByline from '../components/layout/footer/BuildByline.astro';

const info = vi.hoisted(
  (): BuildInfo => ({
    version: '2.4.1',
    versionLabel: 'v2.4.1',
  }),
);
vi.mock('@utils/build-info', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@utils/build-info')>()),
  buildInfo: info,
}));

async function renderByline() {
  const container = await AstroContainer.create();
  return container.renderToString(BuildByline);
}

describe('footer build byline', () => {
  beforeEach(() => {
    info.versionLabel = 'v2.4.1';
    info.releaseTag = 'v2.4.1';
    info.commitHash = 'a7f3c2e1234567890123456789012345678901234';
    info.commitPublished = true;
  });

  it('renders public build destinations and accessible labels without a script', async () => {
    const html = await renderByline();
    const repo = 'https://github.com/davidsneighbour/samui-samui.de';
    expect(html).toContain('Auf Samui entwickelt.');
    expect(html).toContain('data-site-version="2.4.1"');
    expect(html).toContain(`href="${repo}/releases/tag/v2.4.1"`);
    expect(html).toContain(`href="${repo}/commit/${info.commitHash}"`);
    expect(html).toContain(`href="${repo}"`);
    expect(html).toContain('Versionshinweise zu 2.4.1 auf GitHub');
    expect(html).toContain('Quellcode dieses Builds auf GitHub');
    expect(html).toContain('Projekt auf GitHub');
    expect(html).toMatch(/>\s*a7f3c2e\s*<\/a>/);
    expect(html).not.toContain('<script');
  });

  it('keeps an unpublished development hash as text without broken links', async () => {
    delete info.releaseTag;
    info.commitPublished = false;
    info.versionLabel = 'v2.4.1-dev';
    const html = await renderByline();
    expect(html).toContain('v2.4.1-dev');
    expect(html).toContain('a7f3c2e');
    expect(html).not.toContain('/releases/tag/');
    expect(html).not.toContain('/commit/');
  });

  it('omits the hash and slash when Git metadata is unavailable', async () => {
    delete info.releaseTag;
    delete info.commitHash;
    const html = await renderByline();
    expect(html).toContain('v2.4.1');
    expect(html).not.toContain('/releases/tag/');
    expect(html).not.toContain('/commit/');
    expect(html).not.toMatch(/>\s*\/\s*</);
    expect(html).not.toContain('undefined');
  });
});
