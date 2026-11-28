import { MapMarker, MarkerContent, MarkerPopup } from '@components/ui/map';
import type { ResolvedLifeTimelineLocation } from '@data/life-timeline';
import { LifeTimelineMarkerGlyph } from './LifeTimelineMarkerGlyph';
import {
  type MarkerAppearance,
  resolveMarkerAppearance,
} from './marker-appearance';

interface LifeTimelineMarkersProps {
  locations: readonly ResolvedLifeTimelineLocation[];
  previousLocations: readonly ResolvedLifeTimelineLocation[];
  showPrevious: boolean;
  isFinale: boolean;
  reducedMotion: boolean;
}

const PREVIOUS_APPEARANCE: MarkerAppearance = {
  effect: 'none',
  icon: undefined,
  size: 'md',
  tone: 'muted',
};

export function LifeTimelineMarkers({
  locations,
  previousLocations,
  showPrevious,
  isFinale,
  reducedMotion,
}: LifeTimelineMarkersProps) {
  return (
    <>
      {showPrevious &&
        previousLocations.map((location) => (
          <MapMarker
            key={`previous-${location.point}`}
            latitude={location.latitude}
            longitude={location.longitude}
            iconAnchor={[8, 8]}
          >
            <MarkerContent>
              <span aria-hidden="true">
                <LifeTimelineMarkerGlyph
                  appearance={PREVIOUS_APPEARANCE}
                  reducedMotion={reducedMotion}
                />
              </span>
            </MarkerContent>
          </MapMarker>
        ))}
      {locations.map((location) => {
        const appearance = resolveMarkerAppearance(location, { isFinale });
        return (
          <MapMarker
            key={location.point}
            latitude={location.latitude}
            longitude={location.longitude}
            iconAnchor={[16, 16]}
          >
            <MarkerContent>
              <button
                type="button"
                aria-label={location.label ?? location.pointTitle}
                className="relative flex size-8 items-center justify-center rounded-full transition-transform hover:scale-105 focus-visible:focus-ring"
              >
                <LifeTimelineMarkerGlyph
                  appearance={appearance}
                  reducedMotion={reducedMotion}
                />
              </button>
            </MarkerContent>
            <MarkerPopup>
              <div className="rounded-[calc(var(--radius)-4px)] border border-border bg-card p-3 pr-9 text-card-foreground">
                <strong className="block text-sm leading-tight">
                  {location.label ?? location.pointTitle}
                </strong>
              </div>
            </MarkerPopup>
          </MapMarker>
        );
      })}
    </>
  );
}
