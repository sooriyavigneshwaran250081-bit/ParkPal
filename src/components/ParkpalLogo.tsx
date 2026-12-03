import React from 'react';

interface ParkpalLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  showWordmark?: boolean;
  inverted?: boolean;
}

export const ParkpalLogo: React.FC<ParkpalLogoProps> = ({
  size = 'md',
  showTagline = false,
  showWordmark = true,
  inverted = false,
}) => {
  const iconDimensions =
    size === 'sm' ? 'w-9 h-9' : size === 'lg' ? 'w-14 h-14' : 'w-11 h-11';
  const titleSize =
    size === 'sm'
      ? 'text-lg'
      : size === 'lg'
        ? 'text-[24px] leading-tight'
        : 'text-xl';

  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div
        className={`${iconDimensions} shrink-0 flex items-center justify-center rounded-2xl ${
          inverted ? 'bg-white text-[#008C8C]' : 'bg-[#008C8C] text-white'
        } shadow-sm`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-7/10 h-7/10"
        >
          {/* Location Pin Contour */}
          <path
            d="M24 4C14.611 4 7 11.611 7 21C7 32.25 21.37 42.68 23.22 43.98C23.69 44.31 24.31 44.31 24.78 43.98C26.63 42.68 41 32.25 41 21C41 11.611 33.389 4 24 4Z"
            fill={inverted ? '#008C8C' : '#FFFFFF'}
            fillOpacity={inverted ? '0.12' : '0.18'}
            stroke={inverted ? '#008C8C' : '#FFFFFF'}
            strokeWidth="2.4"
          />
          {/* Integrated Transit Bus Silhouette */}
          <rect
            x="14.5"
            y="12.5"
            width="19"
            height="16.5"
            rx="4"
            fill={inverted ? '#008C8C' : '#FFFFFF'}
          />
          {/* Bus Windshield */}
          <rect
            x="17"
            y="15.2"
            width="14"
            height="6.2"
            rx="1.8"
            fill={inverted ? '#FFFFFF' : '#006666'}
          />
          {/* Headlights */}
          <circle
            cx="18.5"
            cy="25"
            r="1.5"
            fill={inverted ? '#FFFFFF' : '#008C8C'}
          />
          <circle
            cx="29.5"
            cy="25"
            r="1.5"
            fill={inverted ? '#FFFFFF' : '#008C8C'}
          />
          {/* Route Bar */}
          <rect
            x="21.5"
            y="24.3"
            width="5"
            height="1.4"
            rx="0.7"
            fill={inverted ? '#FFFFFF' : '#006666'}
          />
        </svg>
      </div>

      {showWordmark && (
        <div className="min-w-0">
          <div
            className={`font-display font-extrabold tracking-tight whitespace-nowrap ${titleSize} ${
              inverted ? 'text-white' : 'text-[#202B2B]'
            }`}
          >
            PARKPAL
          </div>
          {showTagline && (
            <p
              className={`text-xs font-medium whitespace-nowrap ${
                inverted ? 'text-[#E6F5F3]' : 'text-[#718080]'
              }`}
            >
              Your Journey, Made Simple.
            </p>
          )}
        </div>
      )}
    </div>
  );
};
