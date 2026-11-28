import type { Element, Root } from 'hast';
import {
  ClefTreble,
  CornerLeftUp,
  EighthNote,
  Footprints,
  HalfNote,
  type IconNode,
} from 'lucide';
import { visit } from 'unist-util-visit';

/** "Fuß-Noten": a footprint, then a clef and two notes. */
const headingIcons: IconNode[] = [Footprints, ClefTreble, EighthNote, HalfNote];

/** Render a Lucide icon as a decorative 16px inline SVG element. */
function lucideSvg(icon: IconNode): Element {
  return {
    children: icon.map(
      ([tagName, properties]): Element => ({
        children: [],
        properties,
        tagName,
        type: 'element',
      }),
    ),
    properties: {
      ariaHidden: 'true',
      fill: 'none',
      focusable: 'false',
      height: 16,
      stroke: 'currentColor',
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      strokeWidth: '2',
      viewBox: '0 0 24 24',
      width: 16,
    },
    tagName: 'svg',
    type: 'element',
  };
}

/** Give generated Markdown footnotes a visible heading and accessible returns. */
export function rehypeFootnotes() {
  return (tree: Root) => {
    visit(tree, 'element', (node) => {
      if (node.tagName === 'section' && 'dataFootnotes' in node.properties) {
        node.properties.ariaLabelledBy = ['footnote-label'];
        for (const child of node.children) {
          if (
            child.type === 'element' &&
            child.properties.id === 'footnote-label'
          ) {
            child.properties.className = ['footnotes__heading'];
            child.children = [
              {
                children: headingIcons.map(lucideSvg),
                properties: {
                  ariaHidden: 'true',
                  className: ['footnotes__icons'],
                },
                tagName: 'span',
                type: 'element',
              },
              { type: 'text', value: 'Fußnoten' },
            ];
          }
        }
      }
      if (node.tagName === 'a' && 'dataFootnoteBackref' in node.properties) {
        const label = node.properties.ariaLabel;
        node.properties.ariaLabel =
          typeof label === 'string'
            ? label.replace('Back to reference', 'Zurück zur Textstelle')
            : 'Zurück zur Textstelle';
        node.children = [lucideSvg(CornerLeftUp)];
      }
    });
  };
}
