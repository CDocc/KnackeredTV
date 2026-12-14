import React from 'react';
import { Clock } from 'lucide-react';
import { HistoryRow } from '../../utils/vod';
import { useMovieInfo } from './homeData';

interface ContinueWatchingPanelProps {
  profile: any;
  row: HistoryRow | null;
  loading: boolean;
  onResume: (row: HistoryRow) => void;
}

const pad = (n: number) => String(n).padStart(2, '0');

const ResumeCard = ({ profile, row, onResume }: { profile: any; row: HistoryRow; onResume: (row: HistoryRow) => void }) => {
  const isMovie = row.type === 'movie';
  const info = useMovieInfo(profile, isMovie ? row.contentId : undefined);
  const percent = Math.min(100, Math.round((row.position / row.duration) * 100));

  const genre = String(info?.genre || '').split(/[,/]/)[0].trim();
  const year = String(info?.year || '').slice(0, 4);
  const meta = isMovie
    ? [genre, year].filter(Boolean)
    : [row.meta?.season != null ? `S${pad(row.meta.season)}` : '', row.meta?.episode != null ? `E${pad(row.meta.episode)}` : ''].filter(Boolean);

  return (
    <button
      onClick={() => onResume(row)}
      className="w-full flex gap-4 items-stretch text-left rounded-tv-tile p-2 -m-2 transition-all duration-200
        hover:scale-[1.02] hover:shadow-tv-glow focus-visible:scale-[1.02] active:scale-[0.98]"
    >
      <div className="w-[200px] h-[115px] shrink-0 rounded-tv-poster overflow-hidden border border-tv-tile-border bg-tv-panel">
        {row.meta?.image && (
          <img
            src={row.meta.image}
            alt=""
            loading="lazy"
            className="w-full h-full object-cover"
            onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')}
          />
        )}
      </div>
      <div className="flex-1 min-w-0 flex flex-col justify-between">
        <div>
          <div className="text-[22px] leading-tight font-semibold text-tv-text truncate">{row.meta?.title}</div>
          <div className="mt-1 flex items-center gap-2 text-sm text-tv-muted">
            {meta.map((part, i) => (
              <React.Fragment key={part}>
                {i > 0 && <span>•</span>}
                <span className={i === 0 && isMovie ? 'text-tv-accent' : ''}>{part}</span>
              </React.Fragment>
            ))}
          </div>
        </div>
        <div>
          <div className="text-right text-xs text-tv-muted mb-1">{percent}% watched</div>
          <div className="h-1.5 rounded-full bg-tv-pill overflow-hidden">
            <div className="h-full rounded-full bg-tv-progress" style={{ width: `${percent}%` }} />
          </div>
        </div>
      </div>
    </button>
  );
};

export const ContinueWatchingPanel = ({ profile, row, loading, onResume }: ContinueWatchingPanelProps) => (
  <section className="glass-panel p-5 flex flex-col min-w-0 min-h-0">
    <h3 className="flex items-center gap-2 text-lg font-semibold text-tv-text shrink-0">
      <Clock size={18} />
      Continue Watching
    </h3>
    <div className="flex-1 min-h-0 flex items-center">
      {row ? (
        <ResumeCard profile={profile} row={row} onResume={onResume} />
      ) : (
        <p className="text-sm text-tv-muted">{loading ? 'Loading…' : 'Nothing in progress yet. Start a movie or episode and it will show up here.'}</p>
      )}
    </div>
  </section>
);
