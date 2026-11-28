import type { ExpressionSpecification, Map as MapLibreMap } from 'maplibre-gl';

/**
 * Label text for German map names. OpenMapTiles vector data (served by
 * OpenFreeMap) carries `name:de` and `name_de`; the hosted "liberty" style
 * prefers `name_en` and adds the native script for non-Latin names. This
 * expression shows the German name, then the Latin-script name, then the
 * local name, so a visitor never sees a mix of English and German labels.
 */
export const GERMAN_LABEL_EXPRESSION: ExpressionSpecification = [
  'coalesce',
  ['get', 'name:de'],
  ['get', 'name_de'],
  ['get', 'name:latin'],
  ['get', 'name'],
];

/** True for a `text-field` value that shows a place or feature name (not, for example, a road number). */
function isNameLabel(textField: unknown): boolean {
  return JSON.stringify(textField ?? null).includes('"name');
}

/**
 * Switches every name label of the current style to German. Call it after
 * each style load (`style.load`), because `setStyle()` replaces the layers.
 */
export function localiseMapLabels(map: MapLibreMap): void {
  const style = map.getStyle();
  for (const layer of style?.layers ?? []) {
    if (layer.type !== 'symbol') continue;
    const textField = map.getLayoutProperty(layer.id, 'text-field');
    if (!isNameLabel(textField)) continue;
    map.setLayoutProperty(layer.id, 'text-field', GERMAN_LABEL_EXPRESSION);
  }
}
