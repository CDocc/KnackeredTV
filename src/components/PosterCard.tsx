import React, { useState } from 'react';

interface PosterCardProps {
  title: string;
  image?: string;
  subtitle?: string;
  rating?: number;
  progress?: number;
  favorite?: boolean;
  onToggleFavorite?: () => void;
  onClick: () => void;
}

export const PosterCard = ({ title, image, subtitle, rating, progress, favorite, onToggleFavorite, onClick }: PosterCardProps) => {
  const [failed, setFailed] = useState(false);
  const showImage = !!image && !failed;

  return (
    <div className="relative group/card">
    <button
      onClick={onClick}
      className="group w-full text-left rounded-tv-poster overflow-hidden bg-tv-tile border border-tv-tile-border
        hover:border-tv-accent hover:scale-[1.04] hover:shadow-tv-glow active:scale-[0.98]
        focus-visible:border-tv-accent focus-visible:scale-[1.04]
        transition-all duration-200"
    >
      <div className="relative aspect-[2/3] bg-tv-panel overflow-hidden">
        {showImage ? (
          <img
            src={image}
            alt={title}
            loading="lazy"
            onError={() => setFailed(true)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl font-bold text-tv-muted/40">
            {title.trim().charAt(0).toUpperCase() || '?'}
          </div>
        )}

        {rating ? (
          <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded-full bg-tv-pill/90 text-tv-star text-xs font-semibold">
            ★ {rating.toFixed(1)}
          </div>
        ) : null}

        <div className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/40 transition-colors">
          <svg className="w-12 h-12 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-lg" fill="currentColor" viewBox="0 0 24 24">
            <path d="M8 5v14l11-7z" />
          </svg>
        </div>

        {progress ? (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-tv-pill">
            <div className="h-full bg-tv-progress" style={{ width: `${Math.min(100, progress * 100)}%` }} />
          </div>
        ) : null}
      </div>

      <div className="p-2.5">
        <div className="text-sm font-medium text-tv-text truncate" title={title}>{title}</div>
        {subtitle ? <div className="text-xs text-tv-muted truncate mt-0.5">{subtitle}</div> : null}
      </div>
    </button>
    {onToggleFavorite && (
      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggleFavorite();
        }}
        className={`absolute top-2 left-2 z-10 w-8 h-8 rounded-full bg-tv-pill/90 text-lg flex items-center justify-center
          transition-all hover:scale-110 ${favorite ? 'text-tv-star' : 'text-tv-muted opacity-0 group-hover/card:opacity-100'}`}
        title={favorite ? 'Remove from favorites' : 'Add to favorites'}
      >
        {favorite ? '★' : '☆'}
      </button>
    )}
    </div>
  );
};
