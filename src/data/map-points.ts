import { type MapPoint } from '@config/maps';
import { isMapPoint } from '@utils/map-validation';
import rawMapPoints from './map-points.json';

function parseMapPoints(value: unknown): MapPoint[] {
  if (!Array.isArray(value) || !value.every(isMapPoint)) {
    throw new Error('Map point data must match the MapPoint schema.');
  }

  return value;
}

export const mapPoints = parseMapPoints(rawMapPoints);

export function getMapPointBySlug(slug: string): MapPoint {
  const point = mapPoints.find((item) => item.slug === slug);
  if (!point) {
    throw new Error(`Map point not found: ${slug}`);
  }
  return point;
}
