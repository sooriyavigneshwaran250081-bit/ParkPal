import React from 'react';
import { Bookmark, Home, Search, User } from 'lucide-react';
import type { ScreenId } from '../types/parkpal';
import { ParkpalLogo } from './ParkpalLogo';

interface NavigationBarProps {
  activeScreen: Exclude<ScreenId, 'login'>;
  onNavigate: (screen: Exclude<ScreenId, 'login'>) => void;
  savedCount: number;
  userName: string;
}

interface NavItem {
  id: Exclude<ScreenId, 'login'>;
  label: string;
  ariaLabel: string;
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Home', ariaLabel: 'Home – Dashboard', Icon: Home },
  { id: 'search', label: 'Search', ariaLabel: 'Search – Search Routes', Icon: Search },
  { id: 'saved', label: 'Saved', ariaLabel: 'Saved – Saved Routes', Icon: Bookmark },
  { id: 'profile', label: 'Profile', ariaLabel: 'Profile – User Profile', Icon: User },
];

export const NavigationBar: React.FC<NavigationBarProps> = ({
  activeScreen,
  onNavigate,
  savedCount,
  userName,
}) => {
  return (
    <>
      {/* Desktop Material 3 Navigation Rail */}
      <aside
        aria-label="Primary navigation"
        className="hidden md:flex md:flex-col md:w-72 md:shrink-0 bg-white border-r border-[#D9E7E5] min-h-screen sticky top-0 h-screen px-5 py-6 justify-between"
      >
        <div className="space-y-8">
          <div className="px-2">
            <ParkpalLogo size="md" showTagline />
          </div>

          <nav className="space-y-1.5" aria-label="Main sections">
            {NAV_ITEMS.map(({ id, label, ariaLabel, Icon }) => {
              const isActive = activeScreen === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onNavigate(id)}
                  aria-label={ariaLabel}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full min-h-[46px] flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-sm font-semibold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#008C8C] ${
                    isActive
                      ? 'bg-[#E6F5F3] text-[#006666]'
                      : 'text-[#718080] hover:bg-[#F7FAFA] hover:text-[#202B2B]'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon
                      className={`w-5 h-5 shrink-0 ${
                        isActive ? 'text-[#008C8C]' : 'text-[#718080]'
                      }`}
                      strokeWidth={isActive ? 2.4 : 2}
                    />
                    <span>{label}</span>
                  </span>
                  {id === 'saved' && savedCount > 0 && (
                    <span className="text-xs font-mono tabular-nums text-[#006666] font-semibold">
                      {savedCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="px-3 pt-4 border-t border-[#E6F0EE]">
          <p className="text-xs text-[#718080]">Signed in as</p>
          <p className="text-sm font-semibold text-[#202B2B] truncate mt-0.5">{userName}</p>
        </div>
      </aside>

      {/* Mobile Fixed Bottom Navigation Bar (height 64px <= 15% of mobile viewport) */}
      <nav
        aria-label="Bottom navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#D9E7E5]"
      >
        <div className="grid grid-cols-4 items-center h-16 max-w-lg mx-auto px-1">
          {NAV_ITEMS.map(({ id, label, ariaLabel, Icon }) => {
            const isActive = activeScreen === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                aria-label={ariaLabel}
                aria-current={isActive ? 'page' : undefined}
                className="min-h-[48px] flex flex-col items-center justify-center gap-0.5 px-2 py-1 focus-visible:outline-2 focus-visible:outline-[#008C8C] rounded-xl"
              >
                <span
                  className={`flex items-center justify-center w-12 h-7 rounded-full transition-colors ${
                    isActive ? 'bg-[#E6F5F3] text-[#006666]' : 'text-[#718080]'
                  }`}
                >
                  <Icon className="w-[20px] h-[20px]" strokeWidth={isActive ? 2.4 : 2} />
                </span>
                <span
                  className={`text-[11px] leading-tight whitespace-nowrap ${
                    isActive ? 'font-bold text-[#006666]' : 'font-medium text-[#718080]'
                  }`}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
