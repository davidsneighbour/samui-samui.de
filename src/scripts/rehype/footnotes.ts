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
// Crop unused horizontal canvas, retaining one unit beyond each music path
// for its stroke. Keep the original vertical scale and library geometry.
const headingIcons: [IconNode, number, number][] = [
  [Footprints, 0, 24],
  [ClefTreble, 6, 12],
  [EighthNote, 4, 16],
  [HalfNote, 7, 10],
];

/** Render a Lucide icon as a decorative 16px inline SVG element. */
function lucideSvg(icon: IconNode, x = 0, canvasWidth = 24): Element {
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
      viewBox: `${x} 0 ${canvasWidth} 24`,
      width: (16 * canvasWidth) / 24,
    },
    tagName: 'svg',
    type: 'element',
  };
}

function isFootnoteReference(
  node: Element['children'][number] | undefined,
): node is Element {
  return (
    node?.type === 'element' &&
    node.tagName === 'sup' &&
    node.children.some(
      (child) =>
        child.type === 'element' &&
        child.tagName === 'a' &&
        'dataFootnoteRef' in child.properties,
    )
  );
}

/** Give generated Markdown footnotes a visible heading and accessible returns. */
export function rehypeFootnotes() {
  return (tree: Root) => {
    visit(tree, 'element', (node) => {
      for (let index = 1; index < node.children.length; index += 1) {
        const previous = node.children[index - 1];
        const current = node.children[index];
        if (isFootnoteReference(previous) && isFootnoteReference(current)) {
          previous.children.push({ type: 'text', value: ', ' });
        }
      }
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
                children: headingIcons.map(([icon, x, width]) =>
                  lucideSvg(icon, x, width),
                ),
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
