import type {
  PersistedAppState,
  RecentSearch,
  RouteSearchResult,
  SavedRoute,
  TravelStats,
  UserProfile,
} from '../types/parkpal';

export const STORAGE_KEY = 'parkpal_app_state_v1';

export const DEFAULT_PROFILE: UserProfile = {
  fullName: 'Aarav Mehta',
  email: 'commuter@parkpal.app',
  phone: '+91 98765 43210',
};

export function createInitialPersistedState(): PersistedAppState {
  return {
    isAuthenticated: false,
    profile: { ...DEFAULT_PROFILE },
    savedRoutes: [],
    recentSearches: [],
    totalSearches: 0,
  };
}

export function loadPersistedState(storage?: Storage): PersistedAppState {
  const targetStorage =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!targetStorage) {
    return createInitialPersistedState();
  }

  try {
    const raw = targetStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialPersistedState();
    }
    const parsed = JSON.parse(raw) as Partial<PersistedAppState>;
    return {
      isAuthenticated: Boolean(parsed.isAuthenticated),
      profile: {
        fullName: parsed.profile?.fullName || DEFAULT_PROFILE.fullName,
        email: parsed.profile?.email || DEFAULT_PROFILE.email,
        phone: parsed.profile?.phone || DEFAULT_PROFILE.phone,
      },
      savedRoutes: Array.isArray(parsed.savedRoutes) ? parsed.savedRoutes : [],
      recentSearches: Array.isArray(parsed.recentSearches) ? parsed.recentSearches : [],
      totalSearches: typeof parsed.totalSearches === 'number' ? parsed.totalSearches : 0,
    };
  } catch {
    return createInitialPersistedState();
  }
}

export function savePersistedState(state: PersistedAppState, storage?: Storage): void {
  const targetStorage =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!targetStorage) return;

  try {
    targetStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function buildSavedRouteSignature(
  routeNumber: string,
  startingPoint: string,
  destination: string
): string {
  return `${routeNumber.trim().toLowerCase()}::${startingPoint.trim().toLowerCase()}::${destination
    .trim()
    .toLowerCase()}`;
}

export function isRouteAlreadySaved(
  savedRoutes: SavedRoute[],
  route: Pick<RouteSearchResult, 'routeNumber' | 'matchedStart' | 'matchedDestination'>
): boolean {
  const targetSig = buildSavedRouteSignature(
    route.routeNumber,
    route.matchedStart,
    route.matchedDestination
  );
  return savedRoutes.some(
    (item) =>
      buildSavedRouteSignature(item.routeNumber, item.startingPoint, item.destination) === targetSig
  );
}

export function addSavedRouteToList(
  savedRoutes: SavedRoute[],
  route: RouteSearchResult,
  nowIso: string = new Date().toISOString()
): { nextSavedRoutes: SavedRoute[]; added: boolean } {
  if (isRouteAlreadySaved(savedRoutes, route)) {
    return { nextSavedRoutes: savedRoutes, added: false };
  }

  const newSaved: SavedRoute = {
    id: `${route.id}-${route.matchedStart.toLowerCase().replace(/\s+/g, '-')}-${route.matchedDestination
      .toLowerCase()
      .replace(/\s+/g, '-')}`,
    routeId: route.id,
    routeNumber: route.routeNumber,
    startingPoint: route.matchedStart,
    destination: route.matchedDestination,
    stops: route.matchedStops,
    distanceKm: route.distanceKm,
    estimatedMinutes: route.estimatedMinutes,
    estimatedFare: route.estimatedFare,
    savedAt: nowIso,
  };

  return {
    nextSavedRoutes: [newSaved, ...savedRoutes],
    added: true,
  };
}

export function removeSavedRouteFromList(
  savedRoutes: SavedRoute[],
  savedRouteId: string
): SavedRoute[] {
  return savedRoutes.filter((route) => route.id !== savedRouteId);
}

export function recordRecentSearch(
  recentSearches: RecentSearch[],
  startingPoint: string,
  destination: string,
  topResult: RouteSearchResult | null,
  nowIso: string = new Date().toISOString()
): RecentSearch[] {
  const cleanStart = startingPoint.trim();
  const cleanDest = destination.trim();

  const deduped = recentSearches.filter(
    (entry) =>
      !(
        entry.startingPoint.toLowerCase() === cleanStart.toLowerCase() &&
        entry.destination.toLowerCase() === cleanDest.toLowerCase()
      )
  );

  const newEntry: RecentSearch = {
    id: `search-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    startingPoint: topResult?.matchedStart ?? cleanStart,
    destination: topResult?.matchedDestination ?? cleanDest,
    routeNumber: topResult?.routeNumber ?? null,
    estimatedMinutes: topResult?.estimatedMinutes ?? null,
    estimatedFare: topResult?.estimatedFare ?? null,
    searchedAt: nowIso,
  };

  return [newEntry, ...deduped].slice(0, 8);
}

export function computeTravelStats(state: PersistedAppState): TravelStats {
  return {
    totalSearches: state.totalSearches,
    savedRoutesCount: state.savedRoutes.length,
    recentJourneysCount: state.recentSearches.length,
  };
}

export function formatSavedDate(isoString: string): string {
  try {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return 'Recently saved';
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date);
  } catch {
    return 'Recently saved';
  }
}
