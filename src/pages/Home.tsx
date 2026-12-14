import React from 'react';
import { HeroBanner } from '../components/home/HeroBanner';
import { ContinueWatchingPanel } from '../components/home/ContinueWatchingPanel';
import { TrendingPanel } from '../components/home/TrendingPanel';
import { HomeMovie, useHomeData } from '../components/home/homeData';
import { NavTiles, PageType } from '../components/NavTiles';
import type { FavoriteKind } from '../components/FavoritesContext';
import { getCachedLibrary } from '../utils/library';
import type { HistoryRow } from '../utils/vod';

interface HomeProps {
  profile: any;
  isPlaylist: boolean;
  updateAvailable?: boolean;
  onNavigate: (page: PageType) => void;
  onOpen: (kind: FavoriteKind, item: any) => void;
}

const Home = ({ profile, isPlaylist, updateAvailable, onNavigate, onOpen }: HomeProps) => {
  const { loading, featured, trending, resumeRow } = useHomeData(profile, isPlaylist);

  const openMovie = (movie: HomeMovie) => onOpen('movie', movie);

  const resume = (row: HistoryRow) => {
    const meta = row.meta || {};
    if (row.type === 'movie') {
      onOpen('movie', { id: meta.id, name: meta.title, poster: meta.image, ext: meta.ext, rating: 0 });
      return;
    }
    // Episodes open their series; history only stores the episode title, so prefer the series name when it is known
    const known = getCachedLibrary(profile.id)?.series.find((s: any) => String(s.id) === String(meta.seriesId));
    onOpen('series', {
      id: meta.seriesId,
      name: known?.name || meta.title,
      poster: known?.poster || meta.image,
      plot: '',
      genre: '',
      year: '',
      rating: 0,
      backdrop: '',
    });
  };

  return (
    <div className="relative h-full flex flex-col gap-4 p-8 bg-tv-bg text-tv-text overflow-hidden">
      <HeroBanner profile={profile} slides={featured} loading={loading} onOpen={openMovie} onWatchLive={() => onNavigate('livetv')} />

      <div className="relative shrink-0">
        <NavTiles current="home" onNavigate={onNavigate} isPlaylist={isPlaylist} updateAvailable={updateAvailable} variant="large" />
      </div>

      <div className="relative shrink-0 grid grid-cols-[42fr_58fr] gap-4 h-[30vh] min-h-[240px] max-h-[320px]">
        <ContinueWatchingPanel profile={profile} row={resumeRow} loading={loading} onResume={resume} />
        <TrendingPanel movies={trending} loading={loading} onOpen={openMovie} />
      </div>
    </div>
  );
};

export default Home;