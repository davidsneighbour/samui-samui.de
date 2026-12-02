import type { Element, Root } from 'hast';
import { fromHtml } from 'hast-util-from-html';

/** Remove citations only from derived excerpts, never from the article source. */
export function parseWithoutFootnotes(html: string): Root {
  const tree = fromHtml(html, { fragment: true });

  function clean(parent: Root | Element): void {
    parent.children = parent.children.filter((node) => {
      if (node.type !== 'element') return true;
      if (
        'dataFootnotes' in node.properties ||
        'dataFootnoteRef' in node.properties ||
        'dataFootnoteBackref' in node.properties ||
        (node.tagName === 'sup' &&
          node.children.some(
            (child) =>
              child.type === 'element' && 'dataFootnoteRef' in child.properties,
          ))
      ) {
        return false;
      }
      clean(node);
      return true;
    });
  }

  clean(tree);
  return tree;
}

export function withoutFootnoteMarkers(text: string): string {
  return text.replace(/\[\^[^\]\r\n]+\]/gu, '').trim();
}
