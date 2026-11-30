import { describe, expect, it } from 'vitest';
import { getPostUrlFromFrontmatter } from '../utils/post-source-url';

describe('getPostUrlFromFrontmatter', () => {
  it('prefers an explicit url and adds a trailing slash', () => {
    expect(
      getPostUrlFromFrontmatter(
        { date: '2005-01-01T00:00:00+07:00', url: ' /original-url ' },
        'src/content/posts/2005/01/example/index.md',
      ),
    ).toBe('/original-url/');
  });

  it('builds the path from the Bangkok date and folder slug', () => {
    expect(
      getPostUrlFromFrontmatter(
        { date: '2012-01-31T20:00:00+00:00' },
        'src/content/posts/2012/01/late-night/index.md',
      ),
    ).toBe('/2012/02/late-night/');
  });

  it('uses a frontmatter slug before the folder slug', () => {
    expect(
      getPostUrlFromFrontmatter(
        { date: '2017-01-16T20:32:23+07:00', slug: 'custom' },
        '2017/01/folder/index.md',
      ),
    ).toBe('/2017/01/custom/');
  });
});
