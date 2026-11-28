import { useReducedMotion } from '@components/features/life-timeline/useReducedMotion';
import {
  MapCanvas,
  MapControls,
  MapMarker,
  type MapViewport,
  MarkerContent,
  useMap,
} from '@components/ui/map';
import { LIFE_TIMELINE_CONFIG } from '@config/life-timeline';
import { MAP_CONFIG } from '@config/maps';
import { cn } from '@utils/cn';
import type { MapMouseEvent } from 'maplibre-gl';
import { useEffect, useRef } from 'react';
import type { EditorPoint } from './editor-state';

export interface EditorCoordinate {
  latitude: number;
  longitude: number;
}

export interface EditorMapFocus extends EditorCoordinate {
  zoom?: number | undefined;
  /** Changes on every request, so focusing the same point twice still moves the camera. */
  token: number;
}

interface EditorMapProps {
  points: readonly EditorPoint[];
  activeSlugs: ReadonlySet<string>;
  selectedPointId: string | undefined;
  picked: EditorCoordinate | undefined;
  focus: EditorMapFocus | undefined;
  onPick: (coordinate: EditorCoordinate) => void;
  onSelectPoint: (id: string) => void;
  onViewportChange: (viewport: MapViewport) => void;
}

const WORLD_CENTER: [number, number] = [10, 15];

function ClickPicker({ onPick }: { onPick: EditorMapProps['onPick'] }) {
  const { map } = useMap();
  const onPickRef = useRef(onPick);
  onPickRef.current = onPick;

  useEffect(() => {
    if (!map) return;
    const handler = (event: MapMouseEvent) => {
      // A click on a marker button selects that point; it is not a new pick.
      const target = event.originalEvent.target;
      if (target instanceof Element && target.closest('.maplibregl-marker')) {
        return;
      }
      onPickRef.current({
        latitude: Number(event.lngLat.lat.toFixed(6)),
        longitude: Number(event.lngLat.lng.toFixed(6)),
      });
    };
    map.on('click', handler);
    map.getCanvas().style.cursor = 'crosshair';
    return () => {
      map.off('click', handler);
    };
  }, [map]);

  return null;
}

function FocusController({ focus }: { focus: EditorMapFocus | undefined }) {
  const { map } = useMap();
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!map || !focus) return;
    map.easeTo({
      center: [focus.longitude, focus.latitude],
      duration: reducedMotion ? 0 : 600,
      zoom: Math.max(
        map.getZoom(),
        focus.zoom ?? LIFE_TIMELINE_CONFIG.countryZoom,
      ),
    });
    // `focus.token` is the trigger; the other fields come with it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, focus?.token]);

  return null;
}

export function EditorMap({
  points,
  activeSlugs,
  selectedPointId,
  picked,
  focus,
  onPick,
  onSelectPoint,
  onViewportChange,
}: EditorMapProps) {
  return (
    <div className="relative h-full w-full">
      {/* See LifeTimelineMap.tsx: the absolute wrapper avoids MapLibre's own `position: relative`. */}
      <div className="absolute inset-0">
        <MapCanvas
          center={WORLD_CENTER}
          zoom={1}
          minZoom={LIFE_TIMELINE_CONFIG.minZoom}
          maxZoom={LIFE_TIMELINE_CONFIG.maxZoom}
          styles={{ dark: MAP_CONFIG.styleUrl, light: MAP_CONFIG.styleUrl }}
          className="mapcn-samui h-full w-full"
          onViewportChange={onViewportChange}
        >
          <MapControls position="top-right" />
          <ClickPicker onPick={onPick} />
          <FocusController focus={focus} />
          {points.map(({ id, point }) => {
            const isActive = activeSlugs.has(point.slug);
            const isSelected = id === selectedPointId;
            return (
              <MapMarker
                key={id}
                latitude={point.latitude}
                longitude={point.longitude}
                iconAnchor={[10, 10]}
              >
                <MarkerContent>
                  <button
                    type="button"
                    title={`${point.title} (${point.slug})`}
                    aria-label={`Select map point ${point.title}`}
                    aria-pressed={isSelected}
                    onClick={() => onSelectPoint(id)}
                    className={cn(
                      'flex size-5 items-center justify-center rounded-full border-2 border-card focus-visible:focus-ring',
                      isActive ? 'bg-primary' : 'bg-muted-foreground/70',
                      isSelected &&
                        'ring-2 ring-ring ring-offset-2 ring-offset-card',
                    )}
                  >
                    {isActive && (
                      <span className="size-1.5 rounded-full bg-primary-foreground" />
                    )}
                  </button>
                </MarkerContent>
              </MapMarker>
            );
          })}
          {picked && (
            <MapMarker
              key="picked"
              latitude={picked.latitude}
              longitude={picked.longitude}
              iconAnchor={[10, 10]}
            >
              <MarkerContent>
                <span
                  aria-hidden="true"
                  className="block size-5 rounded-full border-2 border-dashed border-primary bg-card/60"
                />
              </MarkerContent>
            </MapMarker>
          )}
        </MapCanvas>
      </div>
    </div>
  );
}
