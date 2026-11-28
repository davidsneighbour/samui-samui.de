import type { LifeTimelineLocation } from '@config/life-timeline';
import {
  isLifeTimelineMarkerStyleSlug,
  LIFE_TIMELINE_MARKER_STYLES,
  type LifeTimelineMarkerEffect,
  type LifeTimelineMarkerIcon,
  type LifeTimelineMarkerSize,
  type LifeTimelineMarkerStyle,
  type LifeTimelineMarkerTone,
} from '@config/life-timeline-markers';

/**
 * `finale` is the long-standing endless ping of the present-day finale marker.
 * It is not a registry effect, so data cannot pick it for other markers.
 */
export type MarkerAppearanceEffect = LifeTimelineMarkerEffect | 'finale';

export interface MarkerAppearance {
  tone: LifeTimelineMarkerTone;
  size: LifeTimelineMarkerSize;
  effect: MarkerAppearanceEffect;
  icon: LifeTimelineMarkerIcon | undefined;
}

export function getMarkerStyle(
  slug: string | undefined,
): LifeTimelineMarkerStyle | undefined {
  if (!slug || !isLifeTimelineMarkerStyleSlug(slug)) return undefined;
  return LIFE_TIMELINE_MARKER_STYLES[slug];
}

/**
 * Combines a location's marker style with its role. Every part the style
 * leaves unset keeps the look markers had before styles existed: a coral
 * 16px dot, muted for `context`, with the finale ping on the present-day
 * finale. An effect set by the style replaces the finale ping.
 */
export function resolveMarkerAppearance(
  location: Pick<LifeTimelineLocation, 'marker' | 'role'>,
  { isFinale }: { isFinale: boolean },
): MarkerAppearance {
  const style = getMarkerStyle(location.marker);
  const isContext = location.role === 'context';
  return {
    effect: style?.effect ?? (isFinale && !isContext ? 'finale' : 'none'),
    icon: style?.icon,
    size: style?.size ?? 'md',
    tone: style?.tone ?? (isContext ? 'muted' : 'primary'),
  };
}
