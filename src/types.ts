export type MediaType = 'movie' | 'series' | 'episode';
export type Language = 'en' | 'ru';

export interface UserProfile {
  id: string;
  name: string;
  initials: string;
  color: string;
  avatarUrl?: string;
  email?: string;
  isAnonymous?: boolean;
  isAdmin?: boolean;
}

export interface Category {
  id: string;
  name: string;
  color: string;
}

export interface Criterion {
  id: string;
  name: string;
  weight: number; // Relative weight (normalized to 100% during calculation)
}

export interface MovieRating {
  id: string;
  movieId: string;
  userId: string;
  scores: Record<string, number>; // criterionId -> 1..5
  comment: string;
  medalOfHonour?: boolean; // Exceptional "lives in my mind" distinction beyond 5/5
  updatedAt: string;
}

export interface Movie {
  id: string;
  title: string; // Primary English-first title
  titleRu?: string; // Optional Russian translation title
  originalTitle?: string;
  year?: number;
  runtimeMinutes?: number;
  director?: string; // Director / creator / author
  externalRating?: string; // e.g., "8.7/10", "74/100", "94%"
  externalRatingSource?: string; // e.g., "IMDb", "Metacritic", "Rotten Tomatoes", "TVMaze", "TMDB"
  imdbId?: string;
  genres?: string[];
  posterUrl?: string;
  description: string; // Primary English-first description
  descriptionRu?: string; // Optional Russian translation description
  externalUrl?: string;
  mediaType: MediaType;
  note?: string;
  categoryIds: string[];
  watchedBy: string[]; // array of userIds
  addedByUserId?: string; // userId who added / recommended this movie
  manualOrder: number;
  createdAt: string;
}

export interface MovieCollection {
  id: string;
  name: string;
  description: string;
  movieIds: string[];
}

export interface SmartScoreBreakdown {
  movieId: string;
  smartScore: number | null; // null if 0 votes
  rawAverage: number | null; // R
  voteCount: number; // v
  globalMean: number; // C
  minVotesThreshold: number; // m = 3
  criteriaAverages: Record<string, number>; // criterionId -> avg 1..5
}

export type WatchFilter = 'all' | 'unwatched_by_me' | 'unwatched_by_all' | 'watched_by_all';
export type MemberListMode = 'top10' | 'honoured' | 'rated' | 'watched' | 'recommended';
export type ViewMode = 'grid' | 'board' | 'graph';
export type ActiveTab = 'catalog' | 'board' | 'graph' | 'criteria';

export type SortOption =
  | 'smart_score'
  | 'medals_desc'
  | 'imdb_desc'
  | 'watched_count'
  | 'votes_count'
  | 'year_desc'
  | 'manual'
  | `criterion:${string}`
  | `user:${string}`;

export interface MovieConnection {
  id: string;
  sourceMovieId: string;
  targetMovieId: string;
  strength: number; // 1..100
  connectionType: 'plot_motif' | 'wikidata' | 'manual' | 'director';
  reason: string;
  reasonRu?: string;
  sourceKind: 'wikidata' | 'motif' | 'user';
  createdBy?: string;
  createdAt: string;
}

export interface AppState {
  users: UserProfile[];
  categories: Category[];
  criteria: Criterion[];
  movies: Movie[];
  ratings: MovieRating[];
  collections: MovieCollection[];
  connections: MovieConnection[];
}
