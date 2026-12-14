import React, { useEffect, useState } from 'react';
import { Info, Play, Star } from 'lucide-react';
import { ClockDate } from './ClockDate';
import { HomeMovie, useMovieInfos } from './homeData';
import logo from '../../../assets/kntvlogo.png';

interface HeroBannerProps {
  profile: any;
  slides: HomeMovie[];
  loading: boolean;
  onOpen: (movie: HomeMovie) => void;
  onWatchLive: () => void;
}

const ROTATE_MS = 8000;

const SlideText = ({ movie, info, active, onOpen }: { movie: HomeMovie; info: any; active: boolean; onOpen: (m: HomeMovie) => void }) => {
  const genre = String(info?.genre || '').split(/[,/]/)[0].trim();
  const year = String(info?.year || '').slice(0, 4);
  const rating = info?.rating || movie.rating || 0;
  const meta = [genre, year, 'Movie'].filter(Boolean);

  return (
    <div
      // inert keeps hidden slides out of the tab order and stops their buttons being clicked
      inert={!active}
      className={`absolute left-8 bottom-12 max-w-[560px] transition-opacity ease-in-out ${
        active ? 'opacity-100 duration-500 delay-300' : 'opacity-0 pointer-events-none duration-300'
      }`}
    >
      <h2 className="text-[34px] leading-tight font-bold text-tv-text line-clamp-2">{movie.name}</h2>
      <div className="mt-1 flex items-center gap-2 text-base text-tv-muted">
        {meta.map((part, i) => (
          <React.Fragment key={part}>
            {i > 0 && <span>•</span>}
            <span className={i === 0 && genre ? 'text-tv-accent' : ''}>{part}</span>
          </React.Fragment>
        ))}
      </div>
      {rating > 0 && (
        <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-tv-btn bg-tv-pill border border-tv-tile-border">
          <Star size={14} className="text-tv-star fill-current" />
          <span className="font-bold text-tv-text">{rating.toFixed(1)}</span>
          <span className="text-tv-muted">/10</span>
        </div>
      )}
      {info?.plot && <p className="mt-3 text-[15px] text-tv-muted line-clamp-3">{info.plot}</p>}
      <div className="mt-4 flex gap-3">
        <button onClick={() => onOpen(movie)} className="glass-button btn-primary h-10">
          <Play size={16} className="fill-current" />
          Watch Now
        </button>
        <button onClick={() => onOpen(movie)} className="glass-button h-10">
          <Info size={16} />
          More Info
        </button>
      </div>
    </div>
  );
};

export const HeroBanner = ({ profile, slides, loading, onOpen, onWatchLive }: HeroBannerProps) => {
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(0);
  const infos = useMovieInfos(profile, slides.map((m) => m.id));
  const slideKey = slides.map((m) => m.id).join(',');

  useEffect(() => {
    setIndex(0);
    setShown(0);
  }, [slideKey]);

  // A slide only fades in once its details and artwork are ready, so nothing swaps mid-transition
  useEffect(() => {
    const target = slides[index];
    if (target && target.id in infos) setShown(index);
  }, [index, infos, slides]);

  // Depends on index so picking a dot restarts the 8 second timer
  useEffect(() => {
    if (slides.length < 2) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % slides.length), ROTATE_MS);
    return () => clearTimeout(timer);
  }, [index, slides.length]);

  const hasSlides = slides.length > 0;
  const shownReady = !!slides[shown] && slides[shown].id in infos;

  return (
    <section className="relative flex-1 min-h-0 rounded-tv-hero overflow-hidden bg-tv-panel border border-tv-surface-border">
      {slides.map((movie, i) => {
        const info = infos[movie.id];
        if (!(movie.id in infos)) return null;
        const src = info?.backdrop || info?.poster || movie.poster;
        return (
          <img
            key={movie.id}
            src={src}
            alt=""
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-in-out ${i === shown ? 'opacity-100' : 'opacity-0'}`}
            onError={(e) => ((e.target as HTMLImageElement).style.display = 'none')}
          />
        );
      })}
      <div className="absolute inset-0 bg-tv-hero-fade" />

      <img src={logo} alt="" className="absolute top-5 left-8 w-[130px] object-contain" />
      <div className="absolute top-5 right-8">
        <ClockDate />
      </div>

      {slides.map((movie, i) =>
        movie.id in infos ? <SlideText key={movie.id} movie={movie} info={infos[movie.id]} active={i === shown} onOpen={onOpen} /> : null
      )}

      {!shownReady && (
        <div className="absolute left-8 bottom-12 max-w-[560px]">
          <h2 className="text-[34px] leading-tight font-bold text-tv-text">Welcome to KnackeredTV</h2>
          <p className="mt-2 text-[15px] text-tv-muted">
            {loading || hasSlides ? 'Loading featured titles…' : 'Pick a section below to start watching.'}
          </p>
          {!loading && !hasSlides && (
            <button onClick={onWatchLive} className="glass-button btn-primary h-10 mt-4">
              <Play size={16} className="fill-current" />
              Watch Live TV
            </button>
          )}
        </div>
      )}

      {slides.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2">
          {slides.map((m, i) => (
            <button
              key={m.id}
              onClick={() => setIndex(i)}
              aria-label={`Show ${m.name}`}
              className={`h-2 rounded-full transition-all duration-500 ${i === shown ? 'w-6 bg-tv-accent' : 'w-2 bg-tv-pill'}`}
            />
          ))}
        </div>
      )}
    </section>
  );
};
