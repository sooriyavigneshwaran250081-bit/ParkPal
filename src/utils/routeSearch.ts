import { SAMPLE_BUS_ROUTES } from '../data/sampleRoutes';
import type { BusRoute, RouteSearchResult } from '../types/parkpal';
import { calculateSampleFare } from './fareCalculator';

function normalizeLocation(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

function stopMatches(stopName: string, query: string): boolean {
  const normStop = normalizeLocation(stopName);
  const normQuery = normalizeLocation(query);
  if (!normQuery) return false;
  return normStop === normQuery || normStop.includes(normQuery) || normQuery.includes(normStop);
}

export function searchBusRoutes(
  startingPoint: string,
  destination: string,
  routes: BusRoute[] = SAMPLE_BUS_ROUTES
): RouteSearchResult[] {
  const cleanStart = normalizeLocation(startingPoint);
  const cleanDest = normalizeLocation(destination);

  if (!cleanStart || !cleanDest || cleanStart === cleanDest) {
    return [];
  }

  const results: RouteSearchResult[] = [];

  for (const route of routes) {
    const startIdx = route.stops.findIndex((stop) => stopMatches(stop, cleanStart));
    const destIdx = route.stops.findIndex((stop) => stopMatches(stop, cleanDest));

    if (startIdx === -1 || destIdx === -1 || startIdx === destIdx) {
      continue;
    }

    const isReverseDirection = startIdx > destIdx;
    const low = Math.min(startIdx, destIdx);
    const high = Math.max(startIdx, destIdx);
    const segmentStops = route.stops.slice(low, high + 1);
    const orderedStops = isReverseDirection ? [...segmentStops].reverse() : segmentStops;

    const totalSegments = Math.max(1, route.stops.length - 1);
    const matchedSegments = Math.max(1, orderedStops.length - 1);
    const ratio = matchedSegments / totalSegments;

    const segmentDistanceKm = Math.max(2, Math.round(route.distanceKm * ratio));
    const segmentMinutes = Math.max(8, Math.round(route.estimatedMinutes * ratio));
    const estimatedFare = calculateSampleFare(segmentDistanceKm);

    results.push({
      ...route,
      distanceKm: segmentDistanceKm,
      estimatedMinutes: segmentMinutes,
      estimatedFare,
      matchedStart: orderedStops[0],
      matchedDestination: orderedStops[orderedStops.length - 1],
      matchedStops: orderedStops,
      isReverseDirection,
    });
  }

  // Sort exact full-route matches first, then shorter travel time
  return results.sort((a, b) => {
    const aDirect = a.isReverseDirection ? 1 : 0;
    const bDirect = b.isReverseDirection ? 1 : 0;
    if (aDirect !== bDirect) return aDirect - bDirect;
    return a.estimatedMinutes - b.estimatedMinutes;
  });
}

export function formatRouteAsResult(route: BusRoute): RouteSearchResult {
  return {
    ...route,
    estimatedFare: calculateSampleFare(route.distanceKm),
    matchedStart: route.startingPoint,
    matchedDestination: route.destination,
    matchedStops: route.stops,
    isReverseDirection: false,
  };
}

export function extractAllStops(routes: BusRoute[] = SAMPLE_BUS_ROUTES): string[] {
  const stopSet = new Set<string>();
  for (const route of routes) {
    for (const stop of route.stops) {
      stopSet.add(stop);
    }
  }
  return Array.from(stopSet);
}
