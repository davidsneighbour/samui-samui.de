// Reusable marker styles for the /timeline/ map. Timeline data references a
// style by slug (`locations[].marker` in src/data/life-timeline.json); the
// look is defined here once. See documentation/features/life-timeline.md
// ("Marker styles") and DESIGN.md ("Life-timeline marker styles").
//
// To add a style, add one entry to LIFE_TIMELINE_MARKER_STYLES. It may only
// combine the building blocks below; a new tone, icon, size, or effect is a
// design decision that needs a DESIGN.md update and a renderer change.
//
// No imports: the validator and the dev-only editor endpoint load this file.

/** Fill colour, mapped to existing DESIGN.md tokens by the renderer. */
export type LifeTimelineMarkerTone = 'primary' | 'muted' | 'secondary' | 'card';

/** Dot diameter: sm 12px, md 16px (the default), lg 24px. Icon markers are always 28px. */
export type LifeTimelineMarkerSize = 'sm' | 'md' | 'lg';

/**
 * Display effect. All effects are finite and end in the resting state: the
 * longest runs about four seconds, inside WCAG 2.2.2 (blinking stops within
 * five seconds), and none flashes more than three times per second
 * (WCAG 2.3.1). Reduced motion shows the resting state at once.
 */
export type LifeTimelineMarkerEffect =
  | 'none'
  | 'pulse'
  | 'blink'
  | 'flicker'
  | 'fade-in';

/** Lucide icon names, mapped to components by the renderer. */
export type LifeTimelineMarkerIcon =
  | 'baby'
  | 'briefcase'
  | 'camera'
  | 'flag'
  | 'graduation-cap'
  | 'heart'
  | 'house'
  | 'plane'
  | 'question'
  | 'star';

export interface LifeTimelineMarkerStyle {
  /** Name shown in the dev-only editor. */
  label: string;
  /** When to use the style. Shown as a hint in the editor. */
  description: string;
  /** Unset parts fall back to the location's role (see the renderer). */
  tone?: LifeTimelineMarkerTone;
  size?: LifeTimelineMarkerSize;
  effect?: LifeTimelineMarkerEffect;
  icon?: LifeTimelineMarkerIcon;
}

export const LIFE_TIMELINE_MARKER_STYLES = {
  arrival: {
    description: 'Fades in slowly when the place first appears.',
    effect: 'fade-in',
    label: 'Arrival (slow fade-in)',
    size: 'lg',
    tone: 'primary',
  },
  highlight: {
    description: 'Draws attention for about four seconds, then stays still.',
    effect: 'blink',
    label: 'Highlight (blinks)',
    size: 'lg',
    tone: 'primary',
  },
  home: {
    description: 'A place where someone lives.',
    icon: 'house',
    label: 'Home',
    tone: 'primary',
  },
  important: {
    description: 'A key moment; a ring pulses out three times.',
    effect: 'pulse',
    icon: 'star',
    label: 'Important (pulses)',
    tone: 'primary',
  },
  quiet: {
    description: 'A place in the background of the story.',
    label: 'Quiet (small, muted)',
    size: 'sm',
    tone: 'muted',
  },
  travel: {
    description: 'A trip, a stopover, or a journey end.',
    icon: 'plane',
    label: 'Travel',
    tone: 'secondary',
  },
  uncertain: {
    description: 'A place that is uncertain or not documented yet.',
    effect: 'flicker',
    icon: 'question',
    label: 'Uncertain (flickers)',
    tone: 'muted',
  },
} as const satisfies Record<string, LifeTimelineMarkerStyle>;

export type LifeTimelineMarkerStyleSlug =
  keyof typeof LIFE_TIMELINE_MARKER_STYLES;

export const LIFE_TIMELINE_MARKER_STYLE_SLUGS = Object.keys(
  LIFE_TIMELINE_MARKER_STYLES,
) as LifeTimelineMarkerStyleSlug[];

export function isLifeTimelineMarkerStyleSlug(
  value: string,
): value is LifeTimelineMarkerStyleSlug {
  return Object.hasOwn(LIFE_TIMELINE_MARKER_STYLES, value);
}
