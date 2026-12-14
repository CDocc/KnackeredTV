import { useEffect, useMemo, useState } from 'react';
import { getCachedLibrary } from '../../utils/library';
import { HistoryRow, isResumable, loadHistory } from '../../utils/vod';
import { useParental } from '../ParentalContext';

export interface HomeMovie {
  id: string;
  name: string;
  poster: string;
  rating: number;
  added?: number;
  ext: string;
  categoryId?: string;
}

interface Creds {
  serverUrl: string;
  username: string;
  password: string;
}

const credsOf = (profile: any): Creds => ({
  serverUrl: profile.serverUrl,
  username: profile.username,
  password: profile.password,
});

// One request for the whole movie list, reused while the app is open
const movieCache = new Map<string, HomeMovie[]>();
const infoCache = new Map<string, any>();

export const useMovieInfo = (profile: any, id?: string) => {
  const key = id ? `${profile.id}:${id}` : '';
  const [info, setInfo] = useState<any>(() => (key ? infoCache.get(key) ?? null : null));

  useEffect(() => {
    if (!id) {
      setInfo(null);
      return;
    }
    const hit = infoCache.get(key);
    setInfo(hit ?? null);
    if (hit) return;
    let cancelled = false;
    window.electron.ipcRenderer
      .invoke('get-movie-info', { ...credsOf(profile), id })
      .then((result: any) => {
        if (!result?.success) return;
        infoCache.set(key, result.data);
        if (!cancelled) setInfo(result.data);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [key]);

  return info;
};

// Fetches details for every slide one after another (gentle on rate-limited providers).
// A null entry means the lookup failed, so callers can tell "loading" from "no details".
export const useMovieInfos = (profile: any, ids: string[]) => {
  const key = ids.join(',');
  const [infos, setInfos] = useState<Record<string, any | null>>({});

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      for (const id of ids) {
        const cacheKey = `${profile.id}:${id}`;
        let data = infoCache.get(cacheKey) ?? null;
        if (!data) {
          try {
            const result = await window.electron.ipcRenderer.invoke('get-movie-info', { ...credsOf(profile), id });
            if (result?.success) {
              data = result.data;
              infoCache.set(cacheKey, data);
            }
          } catch {
            data = null;
          }
        }
        if (cancelled) return;
        setInfos((prev) => ({ ...prev, [id]: data }));
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [profile.id, key]);

  return infos;
};

export const useHomeData = (profile: any, isPlaylist: boolean) => {
  const { isRestricted } = useParental();
  const [movies, setMovies] = useState<HomeMovie[]>([]);
  const [history, setHistory] = useState<HistoryRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    const loadMovies = async (): Promise<HomeMovie[]> => {
      if (isPlaylist) return [];
      const cached = movieCache.get(profile.id) ?? getCachedLibrary(profile.id)?.movie;
      if (cached) return cached;
      const result = await window.electron.ipcRenderer.invoke('get-movies', credsOf(profile));
      const list: HomeMovie[] = result?.success && Array.isArray(result.data) ? result.data : [];
      if (list.length > 0) movieCache.set(profile.id, list);
      return list;
    };

    Promise.all([loadMovies(), loadHistory('movie', profile.id), loadHistory('episode', profile.id)])
      .then(([list, movieRows, episodeRows]) => {
        if (cancelled) return;
        setMovies(list);
        setHistory([...movieRows, ...episodeRows]);
      })
      .catch(() => undefined)
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [profile, isPlaylist]);

  const { featured, trending } = useMemo(() => {
    const visible = movies.filter((m) => m.poster && !isRestricted('movie', m.categoryId));
    const byAdded = [...visible].sort((a, b) => (b.added || 0) - (a.added || 0));
    const byRating = (list: HomeMovie[]) => [...list].sort((a, b) => b.rating - a.rating);
    return {
      featured: byRating(byAdded.slice(0, 60)).slice(0, 5),
      trending: byRating(byAdded.slice(0, 150)).slice(0, 15),
    };
  }, [movies, isRestricted]);

  const resumeRow = useMemo(
    () => history.filter(isResumable).sort((a, b) => b.lastPlayedAt - a.lastPlayedAt)[0] ?? null,
    [history]
  );

  return { loading, featured, trending, resumeRow };
};
