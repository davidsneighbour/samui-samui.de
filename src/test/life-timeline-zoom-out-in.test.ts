import {
  type CameraTarget,
  planZoomOutIn,
  ZOOM_OUT_IN_MIN_PHASE_DURATION,
} from '@components/features/life-timeline/zoom-out-in';
import { GERMAN_LABEL_EXPRESSION } from '@components/ui/map-language';
import type { LifeTimelineEntry } from '@config/life-timeline';
import { getLifeTimelineValidationErrors } from '@utils/life-timeline-validation';
import { describe, expect, it } from 'vitest';

const padding = { bottom: 0, left: 0, right: 0, top: 0 };

function target(zoom: number): CameraTarget {
  return { bearing: 0, center: [12.47, 50.72], padding, pitch: 0, zoom };
}

describe('zoom-out-in camera transition', () => {
  it('from the world view: skips zooming out, moves, then zooms in', () => {
    const phases = planZoomOutIn({
      current: { center: [10, 15], zoom: 0.55 },
      duration: 4000,
      moveDistanceInViewports: 0.1,
      overviewZoom: 2,
      target: target(16),
    });
    expect(phases.map((phase) => phase.kind)).toEqual(['move', 'in']);
    expect(phases[0]?.options.zoom).toBe(0.55);
    expect(phases[1]?.options.zoom).toBe(16);
  });

  it('between two close-up places: zooms out, moves, and zooms in', () => {
    const phases = planZoomOutIn({
      current: { center: [9.99, 53.55], zoom: 12 },
      duration: 4000,
      moveDistanceInViewports: 0.6,
      overviewZoom: 6,
      target: target(14),
    });
    expect(phases.map((phase) => phase.kind)).toEqual(['out', 'move', 'in']);
    expect(phases[0]?.options.zoom).toBe(6);
    expect(phases[1]?.options).toMatchObject({
      center: [12.47, 50.72],
      zoom: 6,
    });
    // Shared by amount of change: 6 levels out, 2.4 for the move, 8 levels in.
    const total = phases.reduce((sum, phase) => sum + phase.duration, 0);
    expect(Math.abs(total - 4000)).toBeLessThanOrEqual(3);
    expect(phases[2]?.duration).toBeGreaterThan(phases[0]?.duration ?? 0);
  });

  it('never uses an overview zoom closer than the current or the target zoom', () => {
    const phases = planZoomOutIn({
      current: { center: [0, 0], zoom: 5 },
      duration: 3000,
      moveDistanceInViewports: 1,
      overviewZoom: 12,
      target: target(4),
    });
    expect(phases.find((phase) => phase.kind === 'move')?.options.zoom).toBe(4);
  });

  it('keeps every phase visible', () => {
    const phases = planZoomOutIn({
      current: { center: [10, 15], zoom: 0.55 },
      duration: 2000,
      moveDistanceInViewports: 0.03,
      overviewZoom: 2,
      target: target(18),
    });
    for (const phase of phases) {
      expect(phase.duration).toBeGreaterThanOrEqual(
        ZOOM_OUT_IN_MIN_PHASE_DURATION,
      );
    }
  });

  it('validates the overview zoom', () => {
    const entry: LifeTimelineEntry = {
      locations: [{ point: 'home' }],
      title: 'Umzug',
      transition: { overviewZoom: 40, type: 'zoom-out-in' },
      year: 1990,
    };
    const errors = getLifeTimelineValidationErrors([entry], {
      currentYear: 2026,
      knownPointSlugs: new Set(['home']),
      startYear: 1974,
    });
    expect(errors).toEqual([
      'life-timeline entry (year 1990): "transition.overviewZoom" (40) is out of range.',
    ]);
  });
});

describe('German map labels', () => {
  it('prefers German names, then Latin script, then the local name', () => {
    expect(GERMAN_LABEL_EXPRESSION).toEqual([
      'coalesce',
      ['get', 'name:de'],
      ['get', 'name_de'],
      ['get', 'name:latin'],
      ['get', 'name'],
    ]);
  });
});
