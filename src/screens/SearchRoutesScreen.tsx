import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowUpDown,
  Bookmark,
  BookmarkCheck,
  Bus,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  MapPin,
  Navigation,
  Route,
  Search,
} from 'lucide-react';
import { RouteTimeline } from '../components/RouteTimeline';
import { SAMPLE_BUS_ROUTES, SAMPLE_LOCATIONS } from '../data/sampleRoutes';
import type { RouteSearchResult, SavedRoute } from '../types/parkpal';
import {
  calculateSampleFare,
  estimateTravelMinutes,
  formatRupees,
  getFareTierLabel,
  SAMPLE_FARE_TIERS,
} from '../utils/fareCalculator';
import { formatRouteAsResult, searchBusRoutes } from '../utils/routeSearch';
import { isRouteAlreadySaved } from '../utils/storage';
import { validateRouteSearchInputs } from '../utils/validation';

interface SearchRoutesScreenProps {
  initialStart?: string;
  initialDestination?: string;
  searchTriggerId: number;
  savedRoutes: SavedRoute[];
  onRecordSearch: (start: string, destination: string, topResult: RouteSearchResult | null) => void;
  onSaveRoute: (route: RouteSearchResult) => { added: boolean };
}

export const SearchRoutesScreen: React.FC<SearchRoutesScreenProps> = ({
  initialStart = '',
  initialDestination = '',
  searchTriggerId,
  savedRoutes,
  onRecordSearch,
  onSaveRoute,
}) => {
  const [startInput, setStartInput] = useState(initialStart);
  const [destInput, setDestInput] = useState(initialDestination);
  const [activeField, setActiveField] = useState<'start' | 'dest'>('start');
  const [hasSearched, setHasSearched] = useState(false);
  const [results, setResults] = useState<RouteSearchResult[]>([]);
  const [validationError, setValidationError] = useState<string | undefined>();
  const [expandedRouteId, setExpandedRouteId] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<{
    type: 'success' | 'info';
    text: string;
  } | null>(null);

  // Sample Fare Calculator state
  const [calcDistanceKm, setCalcDistanceKm] = useState<number>(8);
  const [calcSourceLabel, setCalcSourceLabel] = useState<string>('Custom sample distance');

  // Respond when navigated here from Dashboard Quick Search or Recent Searches
  useEffect(() => {
    if (searchTriggerId > 0 && initialStart.trim() && initialDestination.trim()) {
      setStartInput(initialStart);
      setDestInput(initialDestination);
      setValidationError(undefined);
      setFeedbackMessage(null);
      const found = searchBusRoutes(initialStart, initialDestination);
      setResults(found);
      setHasSearched(true);
      if (found.length > 0) {
        setExpandedRouteId(found[0].id);
        setCalcDistanceKm(found[0].distanceKm);
        setCalcSourceLabel(`${found[0].routeNumber} (${found[0].matchedStart} → ${found[0].matchedDestination})`);
      } else {
        setExpandedRouteId(null);
      }
    }
  }, [searchTriggerId, initialStart, initialDestination]);

  const executeSearch = (startVal: string, destVal: string) => {
    const validation = validateRouteSearchInputs(startVal, destVal);
    if (!validation.valid) {
      setValidationError(validation.error);
      return;
    }

    setValidationError(undefined);
    setFeedbackMessage(null);

    const found = searchBusRoutes(startVal, destVal);
    setResults(found);
    setHasSearched(true);
    onRecordSearch(startVal.trim(), destVal.trim(), found[0] ?? null);

    if (found.length > 0) {
      setExpandedRouteId(found[0].id);
      setCalcDistanceKm(found[0].distanceKm);
      setCalcSourceLabel(
        `${found[0].routeNumber} (${found[0].matchedStart} → ${found[0].matchedDestination})`
      );
    } else {
      setExpandedRouteId(null);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    executeSearch(startInput, destInput);
  };

  const handleSwap = () => {
    setStartInput(destInput);
    setDestInput(startInput);
    setValidationError(undefined);
  };

  const handleSuggestionClick = (location: string) => {
    setValidationError(undefined);
    if (activeField === 'start') {
      setStartInput(location);
      if (!destInput.trim()) {
        setActiveField('dest');
      }
    } else {
      setDestInput(location);
    }
  };

  const handleSave = (route: RouteSearchResult) => {
    const { added } = onSaveRoute(route);
    if (added) {
      setFeedbackMessage({
        type: 'success',
        text: `${route.routeNumber} saved to your Saved Routes.`,
      });
    } else {
      setFeedbackMessage({
        type: 'info',
        text: `${route.routeNumber} is already in your Saved Routes.`,
      });
    }
  };

  const handleSelectRouteForFare = (route: RouteSearchResult) => {
    setCalcDistanceKm(route.distanceKm);
    setCalcSourceLabel(`${route.routeNumber} (${route.matchedStart} → ${route.matchedDestination})`);
  };

  const displayedRoutes: RouteSearchResult[] = hasSearched
    ? results
    : SAMPLE_BUS_ROUTES.slice(0, 3).map(formatRouteAsResult);

  const calculatedFare = calculateSampleFare(calcDistanceKm);
  const calculatedMinutes = estimateTravelMinutes(calcDistanceKm);
  const calculatedBand = getFareTierLabel(calcDistanceKm);

  return (
    <div className="space-y-6">
      {/* Header */}
      <header>
        <h1 className="font-display text-[22px] sm:text-[26px] font-bold text-[#202B2B]">
          Search Bus Routes
        </h1>
        <p className="text-sm text-[#718080] mt-0.5">
          Search sample city bus routes, view stops, and estimate ticket fares
        </p>
      </header>

      {/* Search Form Card */}
      <section
        aria-label="Route search controls"
        className="bg-white rounded-3xl border border-[#D9E7E5] shadow-xs p-5 sm:p-6 space-y-5"
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr_auto] gap-3 items-end">
            {/* Starting Point */}
            <div>
              <label
                htmlFor="search-start-input"
                className="block text-xs font-semibold text-[#718080] mb-1.5"
              >
                Starting Point
              </label>
              <div className="relative">
                <Navigation
                  className="w-4 h-4 text-[#008C8C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="search-start-input"
                  value={startInput}
                  onFocus={() => setActiveField('start')}
                  onChange={(e) => {
                    setStartInput(e.target.value);
                    if (validationError) setValidationError(undefined);
                  }}
                  placeholder="Enter starting location"
                  className="w-full min-h-[48px] pl-10 pr-4 py-2.5 rounded-2xl bg-[#F7FAFA] border border-[#D9E7E5] text-sm text-[#202B2B] placeholder:text-[#718080]/70 focus:outline-none focus:border-[#008C8C] focus:ring-2 focus:ring-[#008C8C]/20"
                />
              </div>
            </div>

            {/* Swap Locations */}
            <div className="flex justify-center">
              <button
                type="button"
                onClick={handleSwap}
                aria-label="Swap starting point and destination"
                className="min-w-[46px] min-h-[46px] w-11 h-11 rounded-2xl bg-[#E6F5F3] hover:bg-[#CBE5E2] text-[#006666] flex items-center justify-center transition-colors"
              >
                <ArrowUpDown className="w-4 h-4" />
              </button>
            </div>

            {/* Destination */}
            <div>
              <label
                htmlFor="search-dest-input"
                className="block text-xs font-semibold text-[#718080] mb-1.5"
              >
                Destination
              </label>
              <div className="relative">
                <MapPin
                  className="w-4 h-4 text-[#006666] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="search-dest-input"
                  value={destInput}
                  onFocus={() => setActiveField('dest')}
                  onChange={(e) => {
                    setDestInput(e.target.value);
                    if (validationError) setValidationError(undefined);
                  }}
                  placeholder="Enter destination"
                  className="w-full min-h-[48px] pl-10 pr-4 py-2.5 rounded-2xl bg-[#F7FAFA] border border-[#D9E7E5] text-sm text-[#202B2B] placeholder:text-[#718080]/70 focus:outline-none focus:border-[#008C8C] focus:ring-2 focus:ring-[#008C8C]/20"
                />
              </div>
            </div>

            {/* Search Button */}
            <div>
              <button
                type="submit"
                className="w-full md:w-auto min-h-[48px] px-6 rounded-2xl bg-[#008C8C] hover:bg-[#006666] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-xs whitespace-nowrap cursor-pointer"
              >
                <Search className="w-4 h-4" />
                <span>Search</span>
              </button>
            </div>
          </div>

          {validationError && (
            <p
              role="alert"
              className="flex items-center gap-1.5 text-xs font-medium text-[#E05252]"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{validationError}</span>
            </p>
          )}
        </form>

        {/* Sample Location Suggestions */}
        <div className="pt-3 border-t border-[#E6F0EE] space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#718080]">
              Sample Location Suggestions
            </span>
            <div className="inline-flex items-center gap-1 p-1 bg-[#F7FAFA] border border-[#E6F0EE] rounded-xl">
              <button
                type="button"
                onClick={() => setActiveField('start')}
                className={`min-h-[32px] px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  activeField === 'start'
                    ? 'bg-[#008C8C] text-white'
                    : 'text-[#718080] hover:text-[#202B2B]'
                }`}
              >
                Fill Start
              </button>
              <button
                type="button"
                onClick={() => setActiveField('dest')}
                className={`min-h-[32px] px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  activeField === 'dest'
                    ? 'bg-[#008C8C] text-white'
                    : 'text-[#718080] hover:text-[#202B2B]'
                }`}
              >
                Fill Destination
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {SAMPLE_LOCATIONS.map((loc) => (
              <button
                key={loc}
                type="button"
                onClick={() => handleSuggestionClick(loc)}
                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#F7FAFA] hover:bg-[#E6F5F3] border border-[#D9E7E5] text-xs font-medium text-[#202B2B] hover:text-[#006666] transition-colors cursor-pointer"
              >
                {loc}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Feedback Banner */}
      {feedbackMessage && (
        <div
          role="status"
          className={`rounded-2xl px-4 py-3 border flex items-center gap-2.5 text-sm font-medium ${
            feedbackMessage.type === 'success'
              ? 'bg-[#EAF7F1] border-[#BCE3CF] text-[#1C7D53]'
              : 'bg-[#E6F5F3] border-[#B9DDD8] text-[#006666]'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{feedbackMessage.text}</span>
        </div>
      )}

      {/* Main Content Split: Search Results + Sample Fare Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Route Results Column */}
        <section aria-labelledby="results-heading" className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 id="results-heading" className="font-display text-lg font-bold text-[#202B2B]">
              {hasSearched
                ? `Matching Routes (${results.length})`
                : 'Featured Sample Bus Routes'}
            </h2>
            {hasSearched && (
              <button
                type="button"
                onClick={() => {
                  setHasSearched(false);
                  setResults([]);
                  setStartInput('');
                  setDestInput('');
                  setValidationError(undefined);
                  setFeedbackMessage(null);
                }}
                className="min-h-[40px] px-3 text-xs font-semibold text-[#008C8C] hover:text-[#006666]"
              >
                Show all sample routes
              </button>
            )}
          </div>

          {hasSearched && results.length === 0 ? (
            <div className="bg-white rounded-3xl border border-[#D9E7E5] shadow-xs py-12 px-6 text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-[#E6F5F3] text-[#008C8C] flex items-center justify-center mx-auto">
                <Route className="w-7 h-7" />
              </div>
              <h3 className="font-display text-lg font-bold text-[#202B2B]">
                No routes found. Try different locations.
              </h3>
              <p className="text-xs text-[#718080] max-w-sm mx-auto">
                Sample routes connect Central Bus Stand, City Railway Station, Tech Park, Airport,
                Market Road, Main Junction, College Road, and Highway Stop.
              </p>
              <button
                type="button"
                onClick={() => {
                  setStartInput('Central Bus Stand');
                  setDestInput('City Railway Station');
                  executeSearch('Central Bus Stand', 'City Railway Station');
                }}
                className="min-h-[44px] px-5 py-2 rounded-2xl bg-[#008C8C] hover:bg-[#006666] text-white text-xs font-semibold transition-colors"
              >
                Try Central Bus Stand → City Railway Station
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {displayedRoutes.map((route) => {
                const isSaved = isRouteAlreadySaved(savedRoutes, route);
                const isExpanded = expandedRouteId === route.id;
                const intermediateStops = route.matchedStops.slice(1, -1);

                return (
                  <article
                    key={route.id}
                    className="bg-white rounded-3xl border border-[#D9E7E5] shadow-xs p-5 space-y-4"
                  >
                    {/* Card Top Row */}
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-11 h-11 rounded-2xl bg-[#008C8C] text-white flex items-center justify-center shrink-0">
                          <Bus className="w-5 h-5" />
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <h3 className="font-display text-base font-bold text-[#202B2B]">
                              {route.routeNumber}
                            </h3>
                            <span className="text-xs text-[#718080]">· {route.serviceType}</span>
                          </div>
                          <p className="text-sm font-semibold text-[#006666] mt-0.5">
                            {route.matchedStart} → {route.matchedDestination}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="font-mono tabular-nums text-xl font-bold text-[#008C8C]">
                          {formatRupees(route.estimatedFare)}
                        </p>
                        <p className="text-[11px] text-[#718080]">Sample estimate</p>
                      </div>
                    </div>

                    {/* Metrics & Stops Summary */}
                    <div className="rounded-2xl bg-[#F7FAFA] border border-[#E6F0EE] p-3.5 space-y-2">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#202B2B]">
                        <span className="inline-flex items-center gap-1 font-semibold font-mono tabular-nums">
                          <Clock className="w-3.5 h-3.5 text-[#008C8C]" aria-hidden="true" />
                          <span>{route.estimatedMinutes} mins</span>
                        </span>
                        <span aria-hidden="true" className="text-[#718080]">·</span>
                        <span className="font-mono tabular-nums font-medium">
                          {route.distanceKm} km sample distance
                        </span>
                        <span aria-hidden="true" className="text-[#718080]">·</span>
                        <span className="font-mono tabular-nums font-medium">
                          {route.matchedStops.length} total stops
                        </span>
                      </div>

                      <p className="text-xs text-[#718080]">
                        {intermediateStops.length > 0
                          ? `Intermediate stops: ${intermediateStops.join(', ')}`
                          : 'Direct connection with no intermediate stops'}
                      </p>
                    </div>

                    {/* Expandable Vertical Timeline */}
                    {isExpanded && (
                      <div className="pt-1 pb-1 px-1">
                        <RouteTimeline stops={route.matchedStops} compact />
                      </div>
                    )}

                    {/* Action Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedRouteId(isExpanded ? null : route.id)
                          }
                          aria-expanded={isExpanded}
                          className="min-h-[42px] px-3.5 py-2 rounded-2xl bg-[#F7FAFA] hover:bg-[#E6F5F3] border border-[#D9E7E5] text-xs font-semibold text-[#202B2B] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          {isExpanded ? (
                            <>
                              <ChevronUp className="w-4 h-4 text-[#008C8C]" />
                              <span>Hide Stops</span>
                            </>
                          ) : (
                            <>
                              <ChevronDown className="w-4 h-4 text-[#008C8C]" />
                              <span>View Stops ({route.matchedStops.length})</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSelectRouteForFare(route)}
                          className="min-h-[42px] px-3.5 py-2 rounded-2xl bg-[#F7FAFA] hover:bg-[#E6F5F3] border border-[#D9E7E5] text-xs font-semibold text-[#006666] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Calculator className="w-3.5 h-3.5" />
                          <span>Check Fare</span>
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSave(route)}
                        aria-label={
                          isSaved ? `${route.routeNumber} Saved` : `Save ${route.routeNumber}`
                        }
                        className={`min-h-[44px] px-4 py-2 rounded-2xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                          isSaved
                            ? 'bg-[#EAF7F1] text-[#22A06B] border border-[#BCE3CF]'
                            : 'bg-[#008C8C] hover:bg-[#006666] text-white shadow-xs'
                        }`}
                      >
                        {isSaved ? (
                          <>
                            <BookmarkCheck className="w-4 h-4" />
                            <span>Saved</span>
                          </>
                        ) : (
                          <>
                            <Bookmark className="w-4 h-4" />
                            <span>Save Route</span>
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Sample Fare Calculator Column */}
        <aside
          aria-labelledby="fare-calc-heading"
          className="lg:col-span-5 bg-white rounded-3xl border border-[#D9E7E5] shadow-xs p-5 sm:p-6 space-y-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="fare-calc-heading" className="font-display text-lg font-bold text-[#202B2B]">
                Sample Fare Calculator
              </h2>
              <p className="text-xs text-[#718080] mt-0.5">
                All figures below are sample estimates for demonstration
              </p>
            </div>
            <span className="w-10 h-10 rounded-2xl bg-[#E6F5F3] text-[#008C8C] flex items-center justify-center shrink-0">
              <Calculator className="w-5 h-5" />
            </span>
          </div>

          {/* Calculated Readout */}
          <div className="rounded-2xl bg-gradient-to-br from-[#008C8C] to-[#006666] text-white p-4 space-y-3">
            <p className="text-xs font-medium text-[#E6F5F3] truncate">{calcSourceLabel}</p>
            <div className="grid grid-cols-3 gap-2 pt-1">
              <div>
                <p className="text-[11px] text-[#E6F5F3]">Est. Distance</p>
                <p className="font-mono tabular-nums text-lg font-bold mt-0.5">
                  {calcDistanceKm} km
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#E6F5F3]">Est. Fare</p>
                <p className="font-mono tabular-nums text-lg font-bold mt-0.5">
                  {formatRupees(calculatedFare)}
                </p>
              </div>
              <div>
                <p className="text-[11px] text-[#E6F5F3]">Est. Time</p>
                <p className="font-mono tabular-nums text-lg font-bold mt-0.5">
                  {calculatedMinutes} mins
                </p>
              </div>
            </div>
            <p className="text-[11px] text-[#E6F5F3] pt-1 border-t border-white/15">
              Sample fare tier: {calculatedBand} · Demonstration estimate only
            </p>
          </div>

          {/* Distance Slider & Preset Buttons */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="fare-distance-slider"
                className="text-xs font-semibold text-[#202B2B]"
              >
                Adjust Sample Distance (km)
              </label>
              <span className="font-mono tabular-nums text-xs font-bold text-[#008C8C]">
                {calcDistanceKm} km
              </span>
            </div>
            <input
              id="fare-distance-slider"
              type="range"
              min={1}
              max={35}
              value={calcDistanceKm}
              onChange={(e) => {
                setCalcDistanceKm(Number(e.target.value));
                setCalcSourceLabel('Custom sample distance');
              }}
              className="w-full accent-[#008C8C] cursor-pointer"
            />
            <div className="flex flex-wrap gap-2">
              {[4, 8, 12, 16, 24].map((km) => (
                <button
                  key={km}
                  type="button"
                  onClick={() => {
                    setCalcDistanceKm(km);
                    setCalcSourceLabel(`Sample ${km} km trip`);
                  }}
                  className={`min-h-[36px] px-3 py-1 rounded-xl text-xs font-mono tabular-nums font-semibold border transition-colors cursor-pointer ${
                    calcDistanceKm === km
                      ? 'bg-[#E6F5F3] border-[#008C8C] text-[#006666]'
                      : 'bg-[#F7FAFA] border-[#E6F0EE] text-[#718080] hover:text-[#202B2B]'
                  }`}
                >
                  {km} km
                </button>
              ))}
            </div>
          </div>

          {/* Sample Fare Structure Table */}
          <div className="pt-2 border-t border-[#E6F0EE] space-y-2">
            <h3 className="text-xs font-semibold text-[#718080]">Sample Fare Structure</h3>
            <div className="divide-y divide-[#E6F0EE]">
              {SAMPLE_FARE_TIERS.map((tier) => {
                const isActiveTier = calculatedBand === tier.label;
                return (
                  <div
                    key={tier.label}
                    className={`py-2 px-2.5 rounded-xl flex items-center justify-between text-xs ${
                      isActiveTier ? 'bg-[#E6F5F3] font-semibold text-[#006666]' : 'text-[#394A4A]'
                    }`}
                  >
                    <span>{tier.label}</span>
                    <span className="font-mono tabular-nums font-semibold">
                      {tier.fareDescription}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
