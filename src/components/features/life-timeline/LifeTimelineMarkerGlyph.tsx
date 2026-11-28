// Draws one life-timeline marker from a resolved appearance. Used by the
// /timeline/ map and by the dev-only editor's preview. Tones use existing
// DESIGN.md tokens only; see DESIGN.md "Life-timeline marker styles".

import type {
  LifeTimelineMarkerIcon,
  LifeTimelineMarkerSize,
  LifeTimelineMarkerTone,
} from '@config/life-timeline-markers';
import { cn } from '@utils/cn';
import {
  Baby,
  Briefcase,
  Camera,
  CircleQuestionMark,
  Flag,
  GraduationCap,
  Heart,
  House,
  type LucideIcon,
  Plane,
  Star,
} from 'lucide-react';
import type { MarkerAppearance } from './marker-appearance';
import './life-timeline-markers.css';

const ICONS: Record<LifeTimelineMarkerIcon, LucideIcon> = {
  baby: Baby,
  briefcase: Briefcase,
  camera: Camera,
  flag: Flag,
  'graduation-cap': GraduationCap,
  heart: Heart,
  house: House,
  plane: Plane,
  question: CircleQuestionMark,
  star: Star,
};

interface ToneClasses {
  /** Fill of a plain dot. */
  fill: string;
  /** Fill behind an icon; full strength so the icon keeps its contrast. */
  iconFill: string;
  border: string;
  /** The small centre dot of a plain marker; unset for a hollow-free muted dot. */
  centre: string | undefined;
  icon: string;
  ring: string;
}

const TONES: Record<LifeTimelineMarkerTone, ToneClasses> = {
  card: {
    border: 'border-primary',
    centre: 'bg-primary',
    fill: 'bg-card',
    icon: 'text-primary',
    iconFill: 'bg-card',
    ring: 'bg-primary/40',
  },
  muted: {
    border: 'border-card',
    centre: undefined,
    fill: 'bg-muted-foreground/70',
    icon: 'text-card',
    iconFill: 'bg-muted-foreground',
    ring: 'bg-muted-foreground/40',
  },
  primary: {
    border: 'border-card',
    centre: 'bg-primary-foreground',
    fill: 'bg-primary',
    icon: 'text-primary-foreground',
    iconFill: 'bg-primary',
    ring: 'bg-primary/60',
  },
  secondary: {
    border: 'border-card',
    centre: 'bg-secondary-foreground',
    fill: 'bg-secondary',
    icon: 'text-secondary-foreground',
    iconFill: 'bg-secondary',
    ring: 'bg-secondary/60',
  },
};

const SIZES: Record<LifeTimelineMarkerSize, string> = {
  lg: 'size-6',
  md: 'size-4',
  sm: 'size-3',
};

const EFFECT_CLASSES = {
  blink: 'timeline-marker--blink',
  'fade-in': 'timeline-marker--fade-in',
  flicker: 'timeline-marker--flicker',
} as const;

interface LifeTimelineMarkerGlyphProps {
  appearance: MarkerAppearance;
  reducedMotion: boolean;
}

export function LifeTimelineMarkerGlyph({
  appearance,
  reducedMotion,
}: LifeTimelineMarkerGlyphProps) {
  const tone = TONES[appearance.tone];
  const Icon = appearance.icon ? ICONS[appearance.icon] : undefined;
  // Reduced motion shows the resting state. The global reduced-motion rule
  // in theme.css would cut the animations short anyway; leaving the classes
  // off also keeps the finale ping away.
  const effect = reducedMotion ? 'none' : appearance.effect;

  return (
    <span
      className={cn(
        'relative flex items-center justify-center rounded-full border-2',
        tone.border,
        Icon
          ? cn('size-7', tone.iconFill)
          : cn(SIZES[appearance.size], tone.fill),
        (effect === 'blink' || effect === 'fade-in' || effect === 'flicker') &&
          EFFECT_CLASSES[effect],
      )}
    >
      {(effect === 'pulse' || effect === 'finale') && (
        <span
          aria-hidden="true"
          className={cn(
            'absolute inline-flex size-full rounded-full',
            tone.ring,
            effect === 'finale'
              ? 'animate-ping'
              : 'timeline-marker__ring--pulse',
          )}
        />
      )}
      {Icon ? (
        <Icon
          aria-hidden="true"
          className={cn('relative size-4', tone.icon)}
          strokeWidth={2.25}
        />
      ) : (
        appearance.size !== 'sm' &&
        tone.centre && (
          <span className={cn('relative size-1.5 rounded-full', tone.centre)} />
        )
      )}
    </span>
  );
}
