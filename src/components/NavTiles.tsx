import React from 'react';
import { Home as HomeIcon, Tv, LayoutGrid, Film, Clapperboard, Star, CircleDot, Search, Settings } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { NavIcon } from './NavIcon';

export type PageType = 'livetv' | 'multiview' | 'movies' | 'series' | 'favorites' | 'recordings' | 'search' | 'settings' | 'home';

interface NavItem {
  id: PageType;
  label: string;
  icon: LucideIcon;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', icon: HomeIcon },
  { id: 'livetv', label: 'Live', icon: Tv },
  { id: 'movies', label: 'Movies', icon: Film },
  { id: 'series', label: 'Series', icon: Clapperboard },
  { id: 'favorites', label: 'Favorites', icon: Star },
  { id: 'recordings', label: 'Recordings', icon: CircleDot },
  { id: 'multiview', label: 'Multi-View', icon: LayoutGrid },
  { id: 'search', label: 'Search', icon: Search },
  { id: 'settings', label: 'Settings', icon: Settings },
];

interface NavTilesProps {
  current: PageType;
  onNavigate: (page: PageType) => void;
  isPlaylist: boolean;
  updateAvailable?: boolean;
  // large: the Home screen row; compact: the top bar shown on every other page
  variant: 'large' | 'compact';
}

export const NavTiles = ({ current, onNavigate, isPlaylist, updateAvailable, variant }: NavTilesProps) => {
  const large = variant === 'large';
  const items = NAV_ITEMS.filter((item) => {
    if (large && item.id === 'home') return false;
    return !(isPlaylist && (item.id === 'movies' || item.id === 'series'));
  });

  return (
    <div className={`flex min-w-0 ${large ? 'gap-4 w-full' : 'gap-2'}`}>
      {items.map((item) => {
        const active = item.id === current;
        return (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            title={item.label}
            className={`app-no-drag relative flex items-center justify-center min-w-0 border rounded-tv-tile font-medium whitespace-nowrap
              transition-all duration-200 hover:scale-[1.04] hover:border-tv-accent hover:shadow-tv-glow active:scale-[0.98]
              focus-visible:scale-[1.04]
              ${large ? 'flex-1 h-[76px] gap-3 text-[19px]' : 'h-11 px-3 gap-2 text-sm'}
              ${
                active
                  ? 'bg-tv-primary text-white border-transparent'
                  : 'bg-tv-tile text-tv-text border-tv-tile-border'
              }`}
          >
            <NavIcon icon={item.icon} active={active} size={large ? 28 : 20} />
            <span className={`truncate ${large ? '' : 'hidden xl:inline'}`}>{item.label}</span>
            {item.id === 'settings' && updateAvailable && (
              <span className="absolute -top-1.5 -right-1.5 text-[10px] font-bold uppercase tracking-wide bg-emerald-500 text-white rounded-full px-1.5 py-0.5">
                Update
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
