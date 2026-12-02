import { toHtml } from 'hast-util-to-html';
import { ClefTreble, EighthNote, Footprints, HalfNote } from 'lucide';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import { describe, expect, it } from 'vitest';
import { rehypeFootnotes } from '../scripts/rehype/footnotes';

async function render(markdown: string) {
  const processor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeFootnotes);
  return toHtml(await processor.run(processor.parse(markdown)));
}

describe('post footnotes', () => {
  it('separates adjacent references without changing links or explicit punctuation', async () => {
    const html = await render(
      'First.[^a] Second.[^b] Third.[^c] Together.[^c][^a][^b] Explicit.[^a], [^b]\n\n[^a]: Alpha.\n[^b]: Beta.\n[^c]: Gamma.',
    );
    expect(html).toMatch(
      /Together\.<sup><a [^>]*>3<\/a>, <\/sup><sup><a [^>]*>1<\/a>, <\/sup><sup><a [^>]*>2<\/a><\/sup>/,
    );
    expect(html).toMatch(
      /Explicit\.<sup><a [^>]*>1<\/a><\/sup>, <sup><a [^>]*>2<\/a><\/sup>/,
    );
    expect(html).toContain('href="#user-content-fn-c"');
    expect(html).toContain('href="#user-content-fn-a"');
    expect(html.match(/<li id=/g)).toHaveLength(3);
  });

  it('labels the section and preserves both returns for a shared source', async () => {
    const html = await render(
      'First.[^src-example] Again.[^src-example]\n\n[^src-example]: [Source](https://example.com/article).',
    );
    expect(html).toContain('aria-labelledby="footnote-label"');
    expect(html).toMatch(
      /class="footnotes__heading" id="footnote-label"><span aria-hidden="true" class="footnotes__icons">(<svg [^>]*>.*?<\/svg>){4}<\/span>Fußnoten<\/h2>/,
    );
    const heading = html.slice(0, html.indexOf('</h2>'));
    const rendered = [...heading.matchAll(/<svg [^>]*>(.*?)<\/svg>/g)].map(
      (match) => match[1],
    );
    const expected = [Footprints, ClefTreble, EighthNote, HalfNote].map(
      (icon) =>
        toHtml(
          icon.map(([tagName, properties]) => ({
            children: [],
            properties,
            tagName,
            type: 'element' as const,
          })),
        ),
    );
    expect(rendered).toEqual(expected);
    expect(html).not.toContain('sr-only');
    expect(html).toContain('href="https://example.com/article"');
    expect(html.match(/<li id=/g)).toHaveLength(1);
    expect(html).toContain('href="#user-content-fnref-src-example"');
    expect(html).toContain('href="#user-content-fnref-src-example-2"');
    expect(html).toContain('aria-label="Zurück zur Textstelle 1"');
    expect(html).toContain('aria-label="Zurück zur Textstelle 1-2"');
    // Four heading icons and two return icons.
    expect(html.match(/<svg /g)).toHaveLength(6);
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('d="M14 9 9 4 4 9"');
    expect(html).toContain('d="M20 20h-7a4 4 0 0 1-4-4V4"');
    expect(html).not.toContain('↵');
  });

  it('leaves posts without footnotes and ordinary ordered lists unchanged', async () => {
    const html = await render('A paragraph.\n\n1. First\n2. Second');
    expect(html).not.toContain('Fußnoten');
    expect(html).not.toContain('data-footnotes');
    expect(html).toContain('<ol>');
  });
});
