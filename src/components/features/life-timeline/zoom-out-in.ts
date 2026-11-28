// The `zoom-out-in` camera transition of the /timeline/ map: zoom out until
// both places fit, move across, then zoom in on the new place. Three visible
// phases instead of one blended curve, so a viewer can follow a move. From
// the opening world view, the "out" phase is already done, so the camera
// pans to the place and zooms in. See documentation/features/life-timeline.md
// ("Zoom-out-in transitions").

import type {
  EaseToOptions,
  LngLatBoundsLike,
  Map as MapLibreMap,
  PaddingOptions,
} from 'maplibre-gl';

export interface CameraTarget {
  /** MapLibre order: [longitude, latitude]. */
  center: [number, number];
  zoom: number;
  pitch: number;
  bearing: number;
  padding: PaddingOptions;
}

export interface ZoomOutInPhase {
  kind: 'out' | 'move' | 'in';
  duration: number;
  options: EaseToOptions;
}

export interface PlanZoomOutInInput {
  current: { center: [number, number]; zoom: number };
  target: CameraTarget;
  /** Zoom level for the "move" phase. Higher values are capped at the current and target zoom. */
  overviewZoom: number;
  /** Distance of the move at overview zoom, in viewport widths. */
  moveDistanceInViewports: number;
  /** Total time for all phases, in ms. */
  duration: number;
}

/** Shortest phase, so a small step is still visible as a step. */
export const ZOOM_OUT_IN_MIN_PHASE_DURATION = 300;
const ZOOM_EPSILON = 0.1;
const MOVE_EPSILON = 0.02;

/**
 * Splits the transition into phases and shares `duration` by the amount of
 * change in each: one zoom level counts 1, one viewport width of travel
 * counts 4 (at least 1, at most 6), so zooming and moving feel equally fast.
 * Phases without change are left out; the "in" phase always runs, because it
 * also settles pitch, bearing, and padding.
 */
export function planZoomOutIn({
  current,
  target,
  overviewZoom,
  moveDistanceInViewports,
  duration,
}: PlanZoomOutInInput): ZoomOutInPhase[] {
  const overview = Math.min(current.zoom, target.zoom, overviewZoom);
  const steps: {
    kind: ZoomOutInPhase['kind'];
    weight: number;
    options: EaseToOptions;
  }[] = [];

  if (current.zoom - overview > ZOOM_EPSILON) {
    steps.push({
      kind: 'out',
      options: { padding: target.padding, zoom: overview },
      weight: current.zoom - overview,
    });
  }
  if (moveDistanceInViewports > MOVE_EPSILON) {
    steps.push({
      kind: 'move',
      options: {
        center: target.center,
        padding: target.padding,
        zoom: overview,
      },
      weight: Math.min(6, Math.max(1, moveDistanceInViewports * 4)),
    });
  }
  steps.push({
    kind: 'in',
    options: {
      bearing: target.bearing,
      center: target.center,
      padding: target.padding,
      pitch: target.pitch,
      zoom: target.zoom,
    },
    weight: Math.max(target.zoom - overview, ZOOM_EPSILON),
  });

  const totalWeight = steps.reduce((sum, step) => sum + step.weight, 0);
  return steps.map((step) => ({
    duration: Math.max(
      ZOOM_OUT_IN_MIN_PHASE_DURATION,
      Math.round((duration * step.weight) / totalWeight),
    ),
    kind: step.kind,
    options: step.options,
  }));
}

export interface ZoomOutInHandle {
  cancel: () => void;
}

interface RunZoomOutInOptions {
  map: MapLibreMap;
  target: CameraTarget;
  /** Fixed overview zoom; unset: the zoom that fits the current and the target centre. */
  overviewZoom: number | undefined;
  duration: number;
  onDone: () => void;
}

/** Runs the phases one after another with `easeTo`. `cancel()` stops after the current phase. */
export function runZoomOutIn({
  map,
  target,
  overviewZoom,
  duration,
  onDone,
}: RunZoomOutInOptions): ZoomOutInHandle {
  const centre = map.getCenter();
  const currentCenter: [number, number] = [centre.lng, centre.lat];
  const bounds: LngLatBoundsLike = [
    [
      Math.min(currentCenter[0], target.center[0]),
      Math.min(currentCenter[1], target.center[1]),
    ],
    [
      Math.max(currentCenter[0], target.center[0]),
      Math.max(currentCenter[1], target.center[1]),
    ],
  ];
  const fitted = map.cameraForBounds(bounds, { padding: target.padding });
  const resolvedOverview = Math.max(
    map.getMinZoom(),
    overviewZoom ?? fitted?.zoom ?? map.getZoom(),
  );

  // Distance at overview zoom: project both centres at the current zoom and
  // scale by 2^(overview - current).
  const from = map.project(currentCenter);
  const to = map.project(target.center);
  const scale =
    2 ** (Math.min(resolvedOverview, map.getZoom()) - map.getZoom());
  const distance = Math.hypot(to.x - from.x, to.y - from.y) * scale;
  const viewportWidth = map.getContainer().clientWidth || 1;

  const phases = planZoomOutIn({
    current: { center: currentCenter, zoom: map.getZoom() },
    duration,
    moveDistanceInViewports: distance / viewportWidth,
    overviewZoom: resolvedOverview,
    target,
  });

  let cancelled = false;
  let index = 0;
  const runNext = () => {
    if (cancelled) return;
    const phase = phases[index];
    index += 1;
    if (!phase) {
      onDone();
      return;
    }
    map.once('moveend', runNext);
    if (phase.kind === 'in') {
      // `easeTo` moves centre and zoom linearly at the same time, so a centre
      // that is still a little off (MapLibre cannot centre on high latitudes
      // at world zoom) swings across the screen while zooming in. `flyTo`
      // scales the centre movement with the zoom: the place converges
      // smoothly and the camera never passes over unloaded areas.
      map.flyTo({
        ...phase.options,
        duration: phase.duration,
        essential: true,
      });
    } else {
      map.easeTo({ ...phase.options, duration: phase.duration });
    }
  };
  runNext();

  return {
    cancel: () => {
      cancelled = true;
      map.off('moveend', runNext);
    },
  };
}
