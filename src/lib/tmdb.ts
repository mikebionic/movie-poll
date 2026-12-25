import { MediaType } from '../types';

const tmdbApiKey = (import.meta.env.VITE_TMDB_API_KEY || '').trim();

export const isTmdbConfigured = Boolean(tmdbApiKey);

export interface TmdbSearchResult {
  tmdbId: number;
  title: string;
  originalTitle: string;
  year?: number;
  posterUrl?: string;
  description: string;
  mediaType: MediaType;
}

interface RawTmdbItem {
  id: number;
  media_type?: string;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  release_date?: string;
  first_air_date?: string;
  poster_path?: string | null;
  overview?: string;
}

export async function searchTmdb(query: string): Promise<TmdbSearchResult[]> {
  if (!isTmdbConfigured || !query.trim()) {
    return [];
  }

  const params = new URLSearchParams({
    api_key: tmdbApiKey,
    query: query.trim(),
    language: 'ru-RU',
    include_adult: 'false',
  });

  const response = await fetch(`https://api.themoviedb.org/3/search/multi?${params.toString()}`);
  if (!response.ok) {
    throw new Error('Не удалось выполнить поиск в TMDB');
  }

  const data = (await response.json()) as { results?: RawTmdbItem[] };
  const items = data.results || [];

  return items
    .filter((item) => item.media_type === 'movie' || item.media_type === 'tv')
    .slice(0, 8)
    .map((item) => {
      const dateStr = item.release_date || item.first_air_date || '';
      const parsedYear = dateStr ? parseInt(dateStr.slice(0, 4), 10) : undefined;
      return {
        tmdbId: item.id,
        title: item.title || item.name || 'Без названия',
        originalTitle: item.original_title || item.original_name || '',
        year: Number.isFinite(parsedYear) ? parsedYear : undefined,
        posterUrl: item.poster_path
          ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
          : undefined,
        description: item.overview || '',
        mediaType: item.media_type === 'tv' ? 'series' : 'movie',
      };
    });
}
