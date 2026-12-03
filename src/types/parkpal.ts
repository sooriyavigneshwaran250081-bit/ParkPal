export type ScreenId = 'login' | 'dashboard' | 'search' | 'saved' | 'profile';

export interface BusRoute {
  id: string;
  routeNumber: string;
  startingPoint: string;
  destination: string;
  stops: string[];
  distanceKm: number;
  estimatedMinutes: number;
  frequencyMinutes: number;
  serviceType: 'Express' | 'City Link' | 'Airport Shuttle' | 'Metro Feeder';
}

export interface RouteSearchResult extends BusRoute {
  estimatedFare: number;
  matchedStart: string;
  matchedDestination: string;
  matchedStops: string[];
  isReverseDirection: boolean;
}

export interface SavedRoute {
  id: string;
  routeId: string;
  routeNumber: string;
  startingPoint: string;
  destination: string;
  stops: string[];
  distanceKm: number;
  estimatedMinutes: number;
  estimatedFare: number;
  savedAt: string;
}

export interface RecentSearch {
  id: string;
  startingPoint: string;
  destination: string;
  routeNumber: string | null;
  estimatedMinutes: number | null;
  estimatedFare: number | null;
  searchedAt: string;
}

export interface UserProfile {
  fullName: string;
  email: string;
  phone: string;
}

export interface TravelStats {
  totalSearches: number;
  savedRoutesCount: number;
  recentJourneysCount: number;
}

export interface PersistedAppState {
  isAuthenticated: boolean;
  profile: UserProfile;
  savedRoutes: SavedRoute[];
  recentSearches: RecentSearch[];
  totalSearches: number;
}
