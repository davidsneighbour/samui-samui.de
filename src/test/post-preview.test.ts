import type { CollectionEntry } from 'astro:content';
import { getPostPreviewHtml } from '@utils/post-preview';
import { describe, expect, it } from 'vitest';

type PostEntry = CollectionEntry<'posts'>;

function post(html: string, data: Partial<PostEntry['data']> = {}): PostEntry {
  return {
    collection: 'posts',
    data: {
      date: new Date('2026-08-28T00:00:00+07:00'),
      title: 'Test post',
      ...data,
    },
    id: 'test-post',
    rendered: { html },
  } as PostEntry;
}

describe('getPostPreviewHtml', () => {
  it('omits footnotes and separators while preserving other inline content', () => {
    const article = post(
      '<p>A <strong>claim</strong>.<sup><a data-footnote-ref href="#fn-a">3</a>, </sup><sup><a data-footnote-ref href="#fn-b">1</a></sup> Read <a href="/more/">more</a>; m<sup>2</sup>.</p><section data-footnotes><h2>Fußnoten</h2><ol><li><p>Source text.</p></li></ol></section>',
    );
    expect(getPostPreviewHtml(article, 5)).toEqual([
      '<p>A <strong>claim</strong>. Read <a href="/more/">more</a>; m<sup>2</sup>.</p>',
    ]);
    expect(article.rendered?.html).toContain('data-footnote-ref');
    expect(article.rendered?.html).toContain('Source text.');
  });

  it('strips frontmatter markers and skips a marker-only summary', () => {
    expect(
      getPostPreviewHtml(post('', { summary: 'Claim.[^src-test]' }), 1),
    ).toEqual(['<p>Claim.</p>']);
    expect(
      getPostPreviewHtml(
        post('', { description: 'Details.[^other]', summary: '[^src-test]' }),
        1,
      ),
    ).toEqual(['<p>Details.</p>']);
  });

  it('skips media-only blocks and returns the first text block', () => {
    expect(
      getPostPreviewHtml(
        post(
          '<p><img src="/cover.jpg" alt=""></p><p><iframe src="/embed">Fallback</iframe></p><p>Preview text.</p>',
        ),
        1,
      ),
    ).toEqual(['<p>Preview text.</p>']);
  });

  it('escapes frontmatter fallback text', () => {
    expect(
      getPostPreviewHtml(
        post('', { summary: '<script>alert("x")</script> & weiter' }),
        1,
      ),
    ).toEqual([
      '<p>&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; weiter</p>',
    ]);
  });
});
