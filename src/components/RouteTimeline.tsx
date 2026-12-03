import React from 'react';
import { CircleDot, MapPin, Navigation } from 'lucide-react';

interface RouteTimelineProps {
  stops: string[];
  compact?: boolean;
}

export const RouteTimeline: React.FC<RouteTimelineProps> = ({ stops, compact = false }) => {
  if (!stops || stops.length === 0) return null;

  return (
    <ol className="relative space-y-0" aria-label="Bus route stops timeline">
      {stops.map((stop, index) => {
        const isFirst = index === 0;
        const isLast = index === stops.length - 1;
        const roleText = isFirst ? 'Starting Point' : isLast ? 'Destination' : `Stop ${index + 1}`;

        return (
          <li
            key={`${stop}-${index}`}
            className={`relative flex items-start gap-3 ${
              isLast ? 'pb-0' : compact ? 'pb-3' : 'pb-4'
            }`}
          >
            {/* Vertical connector line */}
            {!isLast && (
              <span
                aria-hidden="true"
                className="absolute left-[13px] top-7 bottom-0 w-[2px] bg-[#CBE5E2]"
              />
            )}

            {/* Node Icon */}
            <span
              aria-hidden="true"
              className={`relative z-10 flex items-center justify-center w-7 h-7 rounded-full shrink-0 ${
                isFirst
                  ? 'bg-[#008C8C] text-white'
                  : isLast
                    ? 'bg-[#006666] text-white'
                    : 'bg-[#E6F5F3] text-[#008C8C] border border-[#B9DDD8]'
              }`}
            >
              {isFirst ? (
                <Navigation className="w-3.5 h-3.5" />
              ) : isLast ? (
                <MapPin className="w-3.5 h-3.5" />
              ) : (
                <CircleDot className="w-3.5 h-3.5" />
              )}
            </span>

            {/* Stop Label */}
            <div className="min-w-0 pt-0.5 flex-1 flex flex-wrap items-baseline justify-between gap-x-3">
              <span
                className={`text-sm ${
                  isFirst || isLast ? 'font-semibold text-[#202B2B]' : 'font-medium text-[#394A4A]'
                }`}
              >
                {stop}
              </span>
              <span className="text-xs text-[#718080]">{roleText}</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
};
