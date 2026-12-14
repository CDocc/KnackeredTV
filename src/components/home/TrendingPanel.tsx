import React from 'react';
import { Flame } from 'lucide-react';
import { NavIcon } from '../NavIcon';
import { HomeMovie } from './homeData';

interface TrendingPanelProps {
  movies: HomeMovie[];
  loading: boolean;
  onOpen: (movie: HomeMovie) => void;
}

const PosterTile = ({ movie, onOpen }: { movie: HomeMovie; onOpen: (movie: HomeMovie) => void }) => (
  <button
    onClick={() => onOpen(movie)}
    title={movie.name}
    className="h-full aspect-[2/3] shrink-0 rounded-tv-poster overflow-hidden border border-tv-tile-border bg-tv-panel
      hover:border-tv-accent hover:scale-[1.04] hover:shadow-tv-glow focus-visible:border-tv-accent focus-visible:scale-[1.04]
      active:scale-[0.98] transition-all duration-200"
  >
    <img
      src={movie.poster}
      alt={movie.name}
      loading="lazy"
      className="w-full h-full object-cover"
      onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')}
    />
  </button>
);

export const TrendingPanel = ({ movies, loading, onOpen }: TrendingPanelProps) => (
  <section className="glass-panel p-5 flex flex-col min-w-0 min-h-0">
    <h3 className="flex items-center gap-2 text-lg font-semibold text-tv-text shrink-0">
      <NavIcon icon={Flame} size={18} />
      Trending Now
    </h3>
    {movies.length > 0 ? (
      <div className="flex-1 min-h-0 mt-3 flex gap-3 overflow-x-auto overflow-y-hidden py-1.5 px-1.5 -mx-1.5">
        {movies.map((movie) => (
          <PosterTile key={movie.id} movie={movie} onOpen={onOpen} />
        ))}
      </div>
    ) : (
      <p className="mt-3 text-sm text-tv-muted">{loading ? 'Loading…' : 'No movies to show yet.'}</p>
    )}
  </section>
);
