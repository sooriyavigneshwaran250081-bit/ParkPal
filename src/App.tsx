import { useEffect, useState } from 'react';
import { NavigationBar } from './components/NavigationBar';
import { DashboardScreen } from './screens/DashboardScreen';
import { LoginScreen } from './screens/LoginScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { SavedRoutesScreen } from './screens/SavedRoutesScreen';
import { SearchRoutesScreen } from './screens/SearchRoutesScreen';
import type { PersistedAppState, RouteSearchResult, ScreenId, UserProfile } from './types/parkpal';
import { searchBusRoutes } from './utils/routeSearch';
import {
  addSavedRouteToList,
  computeTravelStats,
  DEFAULT_PROFILE,
  loadPersistedState,
  recordRecentSearch,
  removeSavedRouteFromList,
  savePersistedState,
} from './utils/storage';
import { deriveDisplayNameFromEmail } from './utils/validation';

function shouldAutostartFromUrl(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

export default function App() {
  const [appState, setAppState] = useState<PersistedAppState>(() => {
    const loaded = loadPersistedState();
    if (shouldAutostartFromUrl() && !loaded.isAuthenticated) {
      return { ...loaded, isAuthenticated: true };
    }
    return loaded;
  });

  const [activeScreen, setActiveScreen] = useState<ScreenId>(() => {
    const loaded = loadPersistedState();
    return loaded.isAuthenticated || shouldAutostartFromUrl() ? 'dashboard' : 'login';
  });

  const [pendingSearch, setPendingSearch] = useState<{
    start: string;
    destination: string;
    triggerId: number;
  }>({ start: '', destination: '', triggerId: 0 });

  useEffect(() => {
    savePersistedState(appState);
  }, [appState]);

  const stats = computeTravelStats(appState);

  const handleLoginSuccess = (email: string) => {
    setAppState((prev) => {
      const isDefaultUnchanged = prev.profile.email === DEFAULT_PROFILE.email;
      const shouldUpdateProfile =
        isDefaultUnchanged || prev.profile.email.toLowerCase() !== email.toLowerCase();

      return {
        ...prev,
        isAuthenticated: true,
        profile: shouldUpdateProfile
          ? {
              ...prev.profile,
              email,
              fullName:
                prev.profile.fullName === DEFAULT_PROFILE.fullName &&
                email.toLowerCase() !== DEFAULT_PROFILE.email.toLowerCase()
                  ? deriveDisplayNameFromEmail(email)
                  : prev.profile.fullName,
            }
          : prev.profile,
      };
    });
    setActiveScreen('dashboard');
  };

  const handleLogout = () => {
    setAppState((prev) => ({
      ...prev,
      isAuthenticated: false,
    }));
    setActiveScreen('login');
  };

  const handleRecordSearch = (
    start: string,
    destination: string,
    topResult: RouteSearchResult | null
  ) => {
    setAppState((prev) => ({
      ...prev,
      totalSearches: prev.totalSearches + 1,
      recentSearches: recordRecentSearch(prev.recentSearches, start, destination, topResult),
    }));
  };

  const handleQuickSearchFromDashboardOrHistory = (start: string, destination: string) => {
    const found = searchBusRoutes(start, destination);
    setPendingSearch((prev) => ({
      start,
      destination,
      triggerId: prev.triggerId + 1,
    }));
    handleRecordSearch(start, destination, found[0] ?? null);
    setActiveScreen('search');
  };

  const handleSaveRoute = (route: RouteSearchResult): { added: boolean } => {
    const { nextSavedRoutes, added } = addSavedRouteToList(appState.savedRoutes, route);
    if (added) {
      setAppState((prev) => ({
        ...prev,
        savedRoutes: addSavedRouteToList(prev.savedRoutes, route).nextSavedRoutes,
      }));
    }
    return { added };
  };

  const handleRemoveSavedRoute = (savedRouteId: string) => {
    setAppState((prev) => ({
      ...prev,
      savedRoutes: removeSavedRouteFromList(prev.savedRoutes, savedRouteId),
    }));
  };

  const handleSaveProfile = (updated: UserProfile) => {
    setAppState((prev) => ({
      ...prev,
      profile: updated,
    }));
  };

  if (!appState.isAuthenticated || activeScreen === 'login') {
    return (
      <LoginScreen
        defaultEmail={appState.profile.email === DEFAULT_PROFILE.email ? '' : appState.profile.email}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  const mainScreen: Exclude<ScreenId, 'login'> =
    activeScreen === 'dashboard' ||
    activeScreen === 'search' ||
    activeScreen === 'saved' ||
    activeScreen === 'profile'
      ? activeScreen
      : 'dashboard';

  return (
    <div className="min-h-screen bg-[#F7FAFA] text-[#202B2B] flex flex-col md:flex-row">
      <NavigationBar
        activeScreen={mainScreen}
        onNavigate={(screen) => setActiveScreen(screen)}
        savedCount={appState.savedRoutes.length}
        userName={appState.profile.fullName}
      />

      <main className="flex-1 min-w-0 pb-24 md:pb-10 pt-5 sm:pt-8 px-4 sm:px-6 lg:px-10">
        <div className="max-w-5xl mx-auto">
          {mainScreen === 'dashboard' && (
            <DashboardScreen
              profile={appState.profile}
              stats={stats}
              recentSearches={appState.recentSearches}
              onNavigate={(screen) => setActiveScreen(screen)}
              onQuickSearch={handleQuickSearchFromDashboardOrHistory}
            />
          )}

          {mainScreen === 'search' && (
            <SearchRoutesScreen
              initialStart={pendingSearch.start}
              initialDestination={pendingSearch.destination}
              searchTriggerId={pendingSearch.triggerId}
              savedRoutes={appState.savedRoutes}
              onRecordSearch={handleRecordSearch}
              onSaveRoute={handleSaveRoute}
            />
          )}

          {mainScreen === 'saved' && (
            <SavedRoutesScreen
              savedRoutes={appState.savedRoutes}
              onRemoveRoute={handleRemoveSavedRoute}
              onNavigate={(screen) => setActiveScreen(screen)}
            />
          )}

          {mainScreen === 'profile' && (
            <ProfileScreen
              profile={appState.profile}
              stats={stats}
              recentSearches={appState.recentSearches}
              onSaveProfile={handleSaveProfile}
              onSelectRecentSearch={handleQuickSearchFromDashboardOrHistory}
              onLogout={handleLogout}
            />
          )}
        </div>
      </main>
    </div>
  );
}
