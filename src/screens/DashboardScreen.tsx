import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowUpDown,
  Bookmark,
  Bus,
  Clock,
  Compass,
  MapPin,
  Navigation,
  Search,
  User,
} from 'lucide-react';
import { ParkpalLogo } from '../components/ParkpalLogo';
import { SAMPLE_LOCATIONS } from '../data/sampleRoutes';
import type { RecentSearch, ScreenId, TravelStats, UserProfile } from '../types/parkpal';
import { formatRupees } from '../utils/fareCalculator';
import { validateRouteSearchInputs } from '../utils/validation';

interface DashboardScreenProps {
  profile: UserProfile;
  stats: TravelStats;
  recentSearches: RecentSearch[];
  onNavigate: (screen: Exclude<ScreenId, 'login'>) => void;
  onQuickSearch: (start: string, destination: string) => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  profile,
  stats,
  recentSearches,
  onNavigate,
  onQuickSearch,
}) => {
  const [startPoint, setStartPoint] = useState('');
  const [destination, setDestination] = useState('');
  const [searchError, setSearchError] = useState<string | undefined>();

  const firstName = profile.fullName.trim().split(/\s+/)[0] || 'Commuter';

  const handleSwap = () => {
    setStartPoint(destination);
    setDestination(startPoint);
    setSearchError(undefined);
  };

  const handleQuickSearchSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const validation = validateRouteSearchInputs(startPoint, destination);
    if (!validation.valid) {
      setSearchError(validation.error);
      return;
    }
    setSearchError(undefined);
    onQuickSearch(startPoint.trim(), destination.trim());
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="space-y-3">
        <div className="md:hidden">
          <ParkpalLogo size="sm" />
        </div>
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h1 className="font-display text-[22px] sm:text-[26px] font-bold text-[#202B2B] truncate">
              Hello, {firstName}!
            </h1>
            <p className="text-sm text-[#718080] mt-0.5">
              Where would you like to go today?
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('profile')}
            aria-label="Open profile screen"
            className="min-w-[46px] min-h-[46px] w-11 h-11 rounded-full bg-[#E6F5F3] border border-[#CBE5E2] text-[#006666] flex items-center justify-center hover:bg-[#008C8C] hover:text-white transition-colors shrink-0"
          >
            <User className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Responsive Grid: Quick Search + Travel Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Quick Search Card */}
        <section
          aria-labelledby="quick-search-heading"
          className="lg:col-span-7 bg-white rounded-3xl border border-[#D9E7E5] shadow-xs p-5 sm:p-6"
        >
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h2
                id="quick-search-heading"
                className="font-display text-lg font-bold text-[#202B2B]"
              >
                Quick Route Search
              </h2>
              <p className="text-xs text-[#718080] mt-0.5">
                Enter your starting stop and destination to find sample buses
              </p>
            </div>
            <span className="w-10 h-10 rounded-2xl bg-[#E6F5F3] text-[#008C8C] flex items-center justify-center shrink-0" aria-hidden="true">
              <Compass className="w-5 h-5" />
            </span>
          </div>

          <form onSubmit={handleQuickSearchSubmit} noValidate className="space-y-3">
            <div className="relative space-y-3">
              {/* Starting Point */}
              <div>
                <label
                  htmlFor="dash-start-input"
                  className="block text-xs font-semibold text-[#718080] mb-1"
                >
                  Starting Point
                </label>
                <div className="relative">
                  <Navigation
                    className="w-4 h-4 text-[#008C8C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="dash-start-input"
                    list="parkpal-location-suggestions"
                    value={startPoint}
                    onChange={(e) => {
                      setStartPoint(e.target.value);
                      if (searchError) setSearchError(undefined);
                    }}
                    placeholder="e.g. Central Bus Stand"
                    className="w-full min-h-[46px] pl-10 pr-12 py-2.5 rounded-2xl bg-[#F7FAFA] border border-[#D9E7E5] text-sm text-[#202B2B] placeholder:text-[#718080]/70 focus:outline-none focus:border-[#008C8C] focus:ring-2 focus:ring-[#008C8C]/20"
                  />
                </div>
              </div>

              {/* Swap Button */}
              <div className="flex justify-end -my-1.5 relative z-10 pr-2">
                <button
                  type="button"
                  onClick={handleSwap}
                  aria-label="Swap starting point and destination"
                  className="min-w-[44px] min-h-[44px] w-11 h-11 rounded-full bg-white border border-[#CBE5E2] text-[#008C8C] hover:bg-[#E6F5F3] flex items-center justify-center shadow-xs transition-colors"
                >
                  <ArrowUpDown className="w-4 h-4" />
                </button>
              </div>

              {/* Destination */}
              <div>
                <label
                  htmlFor="dash-dest-input"
                  className="block text-xs font-semibold text-[#718080] mb-1"
                >
                  Destination
                </label>
                <div className="relative">
                  <MapPin
                    className="w-4 h-4 text-[#006666] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="dash-dest-input"
                    list="parkpal-location-suggestions"
                    value={destination}
                    onChange={(e) => {
                      setDestination(e.target.value);
                      if (searchError) setSearchError(undefined);
                    }}
                    placeholder="e.g. Tech Park"
                    className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-2xl bg-[#F7FAFA] border border-[#D9E7E5] text-sm text-[#202B2B] placeholder:text-[#718080]/70 focus:outline-none focus:border-[#008C8C] focus:ring-2 focus:ring-[#008C8C]/20"
                  />
                </div>
              </div>
            </div>

            <datalist id="parkpal-location-suggestions">
              {SAMPLE_LOCATIONS.map((loc) => (
                <option key={loc} value={loc} />
              ))}
            </datalist>

            {searchError && (
              <p role="alert" className="text-xs font-medium text-[#E05252]">
                {searchError}
              </p>
            )}

            <button
              type="submit"
              className="w-full min-h-[48px] mt-1 rounded-2xl bg-[#008C8C] hover:bg-[#006666] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-xs cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>Search Routes</span>
            </button>
          </form>
        </section>

        {/* Travel Summary */}
        <section
          aria-labelledby="travel-summary-heading"
          className="lg:col-span-5 bg-white rounded-3xl border border-[#D9E7E5] shadow-xs p-5 sm:p-6 space-y-4"
        >
          <h2
            id="travel-summary-heading"
            className="font-display text-lg font-bold text-[#202B2B]"
          >
            Travel Summary
          </h2>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-[#F7FAFA] border border-[#E6F0EE] p-3.5 flex flex-col items-center justify-start text-center">
              <p className="font-mono tabular-nums text-2xl font-bold text-[#008C8C]">
                {stats.totalSearches}
              </p>
              <p className="text-xs font-medium text-[#718080] mt-1">Total Searches</p>
            </div>
            <div className="rounded-2xl bg-[#F7FAFA] border border-[#E6F0EE] p-3.5 flex flex-col items-center justify-start text-center">
              <p className="font-mono tabular-nums text-2xl font-bold text-[#006666]">
                {stats.savedRoutesCount}
              </p>
              <p className="text-xs font-medium text-[#718080] mt-1">Saved Routes</p>
            </div>
            <div className="rounded-2xl bg-[#F7FAFA] border border-[#E6F0EE] p-3.5 flex flex-col items-center justify-start text-center">
              <p className="font-mono tabular-nums text-2xl font-bold text-[#202B2B]">
                {stats.recentJourneysCount}
              </p>
              <p className="text-xs font-medium text-[#718080] mt-1">Recent Journeys</p>
            </div>
          </div>

          <div className="pt-2">
            <h3 className="text-xs font-semibold text-[#718080] mb-3">Quick Actions</h3>
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('search')}
                className="min-h-[82px] rounded-2xl bg-[#E6F5F3]/70 hover:bg-[#E6F5F3] border border-[#CBE5E2] p-3 flex flex-col items-center justify-center gap-2 text-center transition-colors cursor-pointer"
              >
                <Search className="w-5 h-5 text-[#008C8C]" />
                <span className="text-xs font-semibold text-[#202B2B]">Search Routes</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('saved')}
                className="min-h-[82px] rounded-2xl bg-[#E6F5F3]/70 hover:bg-[#E6F5F3] border border-[#CBE5E2] p-3 flex flex-col items-center justify-center gap-2 text-center transition-colors cursor-pointer"
              >
                <Bookmark className="w-5 h-5 text-[#008C8C]" />
                <span className="text-xs font-semibold text-[#202B2B]">Saved Routes</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('profile')}
                className="min-h-[82px] rounded-2xl bg-[#E6F5F3]/70 hover:bg-[#E6F5F3] border border-[#CBE5E2] p-3 flex flex-col items-center justify-center gap-2 text-center transition-colors cursor-pointer"
              >
                <User className="w-5 h-5 text-[#008C8C]" />
                <span className="text-xs font-semibold text-[#202B2B]">My Profile</span>
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Recent Searches */}
      <section
        aria-labelledby="recent-searches-heading"
        className="bg-white rounded-3xl border border-[#D9E7E5] shadow-xs p-5 sm:p-6"
      >
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2
            id="recent-searches-heading"
            className="font-display text-lg font-bold text-[#202B2B]"
          >
            Recent Searches
          </h2>
          {recentSearches.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('search')}
              className="min-h-[40px] px-3 text-xs font-semibold text-[#008C8C] hover:text-[#006666] whitespace-nowrap"
            >
              Plan another
            </button>
          )}
        </div>

        {recentSearches.length === 0 ? (
          <div className="rounded-2xl bg-[#F7FAFA] border border-dashed border-[#CBE5E2] py-10 px-6 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#E6F5F3] text-[#008C8C] flex items-center justify-center mx-auto mb-3">
              <Clock className="w-6 h-6" />
            </div>
            <p className="text-sm font-semibold text-[#202B2B]">No recent searches yet</p>
            <p className="text-xs text-[#718080] mt-1 max-w-sm mx-auto">
              Search between any starting stop and destination above to see your journey history
              here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {recentSearches.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onQuickSearch(item.startingPoint, item.destination)}
                className="w-full text-left rounded-2xl bg-[#F7FAFA] hover:bg-[#E6F5F3]/60 border border-[#E6F0EE] p-4 flex items-center justify-between gap-4 transition-colors cursor-pointer"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#202B2B]">
                    <span className="truncate">{item.startingPoint}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#008C8C] shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.destination}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#718080]">
                    <span className="inline-flex items-center gap-1 font-medium text-[#006666]">
                      <Bus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{item.routeNumber ?? 'No direct sample route'}</span>
                    </span>
                    {item.estimatedMinutes !== null && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {item.estimatedMinutes} mins
                        </span>
                      </>
                    )}
                    {item.estimatedFare !== null && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums font-semibold text-[#202B2B]">
                          {formatRupees(item.estimatedFare)}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <span className="text-xs font-semibold text-[#008C8C] shrink-0 whitespace-nowrap">
                  View
                </span>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
