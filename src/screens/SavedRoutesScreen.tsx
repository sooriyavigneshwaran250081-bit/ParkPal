import React, { useState } from 'react';
import { Bookmark, Bus, Calendar, Clock, Eye, MapPin, Search, Trash2 } from 'lucide-react';
import { DialogModal } from '../components/DialogModal';
import { RouteTimeline } from '../components/RouteTimeline';
import type { SavedRoute, ScreenId } from '../types/parkpal';
import { formatRupees } from '../utils/fareCalculator';
import { formatSavedDate } from '../utils/storage';

interface SavedRoutesScreenProps {
  savedRoutes: SavedRoute[];
  onRemoveRoute: (savedRouteId: string) => void;
  onNavigate: (screen: Exclude<ScreenId, 'login'>) => void;
}

export const SavedRoutesScreen: React.FC<SavedRoutesScreenProps> = ({
  savedRoutes,
  onRemoveRoute,
  onNavigate,
}) => {
  const [selectedRoute, setSelectedRoute] = useState<SavedRoute | null>(null);
  const [routePendingDelete, setRoutePendingDelete] = useState<SavedRoute | null>(null);

  const handleConfirmDelete = () => {
    if (!routePendingDelete) return;
    onRemoveRoute(routePendingDelete.id);
    if (selectedRoute?.id === routePendingDelete.id) {
      setSelectedRoute(null);
    }
    setRoutePendingDelete(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-[22px] sm:text-[26px] font-bold text-[#202B2B]">
            Saved Routes
          </h1>
          <p className="text-sm text-[#718080] mt-0.5">
            {savedRoutes.length === 0
              ? 'Your saved bus routes appear here for quick offline access'
              : `${savedRoutes.length} saved bus ${savedRoutes.length === 1 ? 'route' : 'routes'}`}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('search')}
          className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#E6F5F3] hover:bg-[#008C8C] text-[#006666] hover:text-white text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap"
        >
          <Search className="w-4 h-4" />
          <span>Find More Routes</span>
        </button>
      </header>

      {/* Empty State vs Saved Route Cards */}
      {savedRoutes.length === 0 ? (
        <section
          aria-label="No saved routes"
          className="bg-white rounded-3xl border border-[#D9E7E5] shadow-xs py-14 px-6 text-center"
        >
          <div className="w-20 h-20 rounded-3xl bg-[#E6F5F3] text-[#008C8C] flex items-center justify-center mx-auto mb-5">
            <svg
              viewBox="0 0 64 64"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-12 h-12"
              aria-hidden="true"
            >
              <rect x="14" y="12" width="36" height="32" rx="8" stroke="#008C8C" strokeWidth="3" />
              <rect x="20" y="18" width="24" height="12" rx="3" fill="#008C8C" fillOpacity="0.18" stroke="#008C8C" strokeWidth="2" />
              <circle cx="22" cy="37" r="2.5" fill="#006666" />
              <circle cx="42" cy="37" r="2.5" fill="#006666" />
              <path d="M22 48L20 53M42 48L44 53" stroke="#006666" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </div>
          <h2 className="font-display text-xl font-bold text-[#202B2B]">No saved routes yet!</h2>
          <p className="text-sm text-[#718080] mt-1.5 max-w-sm mx-auto">
            Find your favourite bus routes and save them here.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('search')}
            className="mt-6 min-h-[48px] px-6 py-3 rounded-2xl bg-[#008C8C] hover:bg-[#006666] text-white font-semibold text-sm inline-flex items-center gap-2 transition-colors shadow-xs cursor-pointer"
          >
            <Search className="w-4 h-4" />
            <span>Search Routes</span>
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {savedRoutes.map((route) => (
            <article
              key={route.id}
              className="bg-white rounded-3xl border border-[#D9E7E5] shadow-xs p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-11 h-11 rounded-2xl bg-[#E6F5F3] text-[#008C8C] flex items-center justify-center shrink-0">
                      <Bus className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="font-display text-base font-bold text-[#202B2B]">
                        {route.routeNumber}
                      </h2>
                      <p className="text-xs text-[#718080] flex items-center gap-1.5 mt-0.5">
                        <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Saved {formatSavedDate(route.savedAt)}</span>
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="font-mono tabular-nums text-lg font-bold text-[#006666]">
                      {formatRupees(route.estimatedFare)}
                    </p>
                    <p className="text-[11px] text-[#718080]">Sample fare</p>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#F7FAFA] border border-[#E6F0EE] p-3.5 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#202B2B]">
                    <MapPin className="w-4 h-4 text-[#008C8C] shrink-0" aria-hidden="true" />
                    <span className="truncate">{route.startingPoint}</span>
                    <span className="text-[#718080]" aria-hidden="true">→</span>
                    <span className="truncate">{route.destination}</span>
                  </div>

                  <p className="text-xs text-[#718080] leading-relaxed">
                    Stops: {route.stops.join(' → ')}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#718080] pt-1">
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-[#008C8C]" aria-hidden="true" />
                      <span>{route.estimatedMinutes} mins</span>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{route.distanceKm} km</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{route.stops.length} stops</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setSelectedRoute(route)}
                  aria-label={`View stops for ${route.routeNumber}`}
                  className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#E6F5F3] hover:bg-[#D4ECE8] text-[#006666] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  <span>View Stops</span>
                </button>

                <button
                  type="button"
                  onClick={() => setRoutePendingDelete(route)}
                  aria-label={`Remove ${route.routeNumber}`}
                  className="min-h-[44px] px-4 py-2 rounded-2xl bg-[#FDF2F2] hover:bg-[#FCE4E4] text-[#E05252] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Remove</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Route Details Bottom Sheet / Dialog */}
      <DialogModal
        open={Boolean(selectedRoute)}
        onClose={() => setSelectedRoute(null)}
        title={selectedRoute ? `${selectedRoute.routeNumber} Details` : 'Route Details'}
        subtitle={
          selectedRoute
            ? `${selectedRoute.startingPoint} → ${selectedRoute.destination}`
            : undefined
        }
        footer={
          <button
            type="button"
            onClick={() => setSelectedRoute(null)}
            className="min-h-[44px] px-5 py-2 rounded-2xl bg-[#008C8C] hover:bg-[#006666] text-white text-sm font-semibold transition-colors"
          >
            Close
          </button>
        }
      >
        {selectedRoute && (
          <div className="space-y-5">
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-2xl bg-[#F7FAFA] border border-[#E6F0EE] p-3 text-center">
                <p className="text-[11px] text-[#718080]">Sample Time</p>
                <p className="font-mono tabular-nums text-base font-bold text-[#202B2B] mt-0.5">
                  {selectedRoute.estimatedMinutes} mins
                </p>
              </div>
              <div className="rounded-2xl bg-[#F7FAFA] border border-[#E6F0EE] p-3 text-center">
                <p className="text-[11px] text-[#718080]">Sample Fare</p>
                <p className="font-mono tabular-nums text-base font-bold text-[#006666] mt-0.5">
                  {formatRupees(selectedRoute.estimatedFare)}
                </p>
              </div>
              <div className="rounded-2xl bg-[#F7FAFA] border border-[#E6F0EE] p-3 text-center">
                <p className="text-[11px] text-[#718080]">Distance</p>
                <p className="font-mono tabular-nums text-base font-bold text-[#202B2B] mt-0.5">
                  {selectedRoute.distanceKm} km
                </p>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-[#718080] mb-3">
                Bus Stops ({selectedRoute.stops.length})
              </h3>
              <RouteTimeline stops={selectedRoute.stops} />
            </div>

            <p className="text-xs text-[#718080] flex items-center gap-1.5">
              <Bookmark className="w-3.5 h-3.5 text-[#008C8C]" aria-hidden="true" />
              <span>Saved on {formatSavedDate(selectedRoute.savedAt)} · Sample estimates</span>
            </p>
          </div>
        )}
      </DialogModal>

      {/* Delete Confirmation Dialog */}
      <DialogModal
        open={Boolean(routePendingDelete)}
        onClose={() => setRoutePendingDelete(null)}
        title="Remove Saved Route?"
        subtitle={
          routePendingDelete
            ? `${routePendingDelete.routeNumber}: ${routePendingDelete.startingPoint} → ${routePendingDelete.destination}`
            : undefined
        }
        footer={
          <>
            <button
              type="button"
              onClick={() => setRoutePendingDelete(null)}
              className="min-h-[44px] px-4 py-2 rounded-2xl bg-white border border-[#D9E7E5] text-sm font-semibold text-[#202B2B] hover:bg-[#F7FAFA]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmDelete}
              className="min-h-[44px] px-5 py-2 rounded-2xl bg-[#E05252] hover:bg-[#c83f3f] text-sm font-semibold text-white"
            >
              Remove Route
            </button>
          </>
        }
      >
        <p className="text-sm text-[#394A4A]">
          This route will be removed from your Saved Routes list. You can always search and save it
          again later.
        </p>
      </DialogModal>
    </div>
  );
};
