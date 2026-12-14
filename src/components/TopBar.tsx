import React from 'react';
import { Lock, Unlock, User } from 'lucide-react';
import { NavIcon } from './NavIcon';
import { NavTiles, PageType } from './NavTiles';
import { useParental } from './ParentalContext';
import { WindowControls } from './WindowChrome';
import logo from '../../assets/kntvlogo.png';

interface TopBarProps {
  profile: { name: string; accountInfo?: any };
  currentPage: PageType;
  onNavigate: (page: PageType) => void;
  onSwitchProfile: () => void;
  isPlaylist: boolean;
  updateAvailable?: boolean;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit: () => void;
  // The window buttons fade in while the pointer is near the top
  controlsVisible: boolean;
}

const iconButtonClass =
  'app-no-drag h-10 px-3 flex items-center justify-center gap-2 rounded-tv-btn bg-tv-btn-secondary border border-tv-btn-secondary-border text-sm text-tv-text ' +
  'hover:scale-[1.04] hover:shadow-tv-glow active:scale-[0.98] transition-all duration-200';

// Slim navigation bar for every page except Home (Home shows the large tile row instead).
// The empty parts of the bar drag the window, since the window has no title bar of its own.
export const TopBar = ({
  profile,
  currentPage,
  onNavigate,
  onSwitchProfile,
  isPlaylist,
  updateAvailable,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  controlsVisible,
}: TopBarProps) => {
  const { hasPin, unlocked, lockNow, requestUnlock } = useParental();
  const info = profile.accountInfo;
  const accountTitle = [
    profile.name,
    info?.status || (info ? 'Active' : ''),
    info?.exp_date ? `expires ${new Date(info.exp_date * 1000).toLocaleDateString()}` : '',
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <header className="app-drag flex items-center gap-4 px-4 py-2 border-b border-tv-surface-border bg-tv-bg">
      <button onClick={() => onNavigate('home')} className="app-no-drag shrink-0" title="Home" aria-label="Home">
        <img src={logo} alt="" className="w-10 h-10 object-contain" />
      </button>

      <div className="flex-1 min-w-0">
        <NavTiles
          current={currentPage}
          onNavigate={onNavigate}
          isPlaylist={isPlaylist}
          updateAvailable={updateAvailable}
          variant="compact"
        />
      </div>

      <input
        type="text"
        placeholder="Search..."
        title="Ctrl+K to search"
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.code === 'Enter' && searchQuery.trim()) onSearchSubmit();
        }}
        className="app-no-drag w-44 shrink-0 text-sm h-10"
      />

      {hasPin && (
        <button
          onClick={() => (unlocked ? lockNow() : requestUnlock())}
          className={iconButtonClass}
          title={unlocked ? 'Re-lock restricted content' : 'Enter PIN to unlock restricted content'}
        >
          <NavIcon icon={unlocked ? Unlock : Lock} size={18} />
        </button>
      )}

      <button onClick={onSwitchProfile} className={`${iconButtonClass} shrink-0`} title={`Switch profile (${accountTitle})`}>
        <NavIcon icon={User} size={18} />
        <span className="hidden 2xl:inline max-w-[8rem] truncate">{profile.name}</span>
      </button>

      <WindowControls visible={controlsVisible} />
    </header>
  );
};
