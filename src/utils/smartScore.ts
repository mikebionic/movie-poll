import { Criterion, Movie, MovieRating, SmartScoreBreakdown } from '../types';

export const BAYESIAN_MIN_VOTES = 3;
const DEFAULT_GLOBAL_MEAN = 3.8;

/**
 * Computes the weighted score (1.0 - 5.0) of a single user's rating across all active criteria.
 */
export function computeSingleRatingWeightedScore(
  scores: Record<string, number>,
  criteria: Criterion[]
): number | null {
  let weightedSum = 0;
  let totalWeight = 0;

  for (const criterion of criteria) {
    const val = scores[criterion.id];
    if (typeof val === 'number' && val >= 1 && val <= 5 && criterion.weight > 0) {
      weightedSum += val * criterion.weight;
      totalWeight += criterion.weight;
    }
  }

  if (totalWeight === 0) return null;
  return weightedSum / totalWeight;
}

/**
 * Computes normalized percentage weights (summing to 100%) for UI display.
 */
export function getNormalizedWeights(criteria: Criterion[]): Record<string, number> {
  const total = criteria.reduce((acc, c) => acc + Math.max(0, c.weight), 0);
  const result: Record<string, number> = {};
  if (total === 0) {
    const equal = criteria.length > 0 ? Math.round(100 / criteria.length) : 0;
    for (const c of criteria) result[c.id] = equal;
    return result;
  }
  for (const c of criteria) {
    result[c.id] = Math.round((Math.max(0, c.weight) / total) * 100);
  }
  return result;
}

/**
 * Computes Bayesian SmartScore for every movie in the catalog:
 *   SmartScore = (v / (v + m)) * R + (m / (v + m)) * C
 * where:
 *   R = average weighted rating of the movie across all votes
 *   v = number of users who rated the movie
 *   m = 3 (minimum votes threshold)
 *   C = mean of R across all rated movies in the database
 */
export function computeAllSmartScores(
  movies: Movie[],
  ratings: MovieRating[],
  criteria: Criterion[]
): {
  byMovieId: Record<string, SmartScoreBreakdown>;
  globalMean: number;
} {
  const ratingsByMovie: Record<string, MovieRating[]> = {};
  for (const rating of ratings) {
    if (!ratingsByMovie[rating.movieId]) {
      ratingsByMovie[rating.movieId] = [];
    }
    ratingsByMovie[rating.movieId].push(rating);
  }

  // First pass: calculate raw mean R for each movie and collect for global mean C
  const rawByMovie: Record<
    string,
    { rawAverage: number | null; voteCount: number; criteriaAverages: Record<string, number> }
  > = {};
  const validMovieMeans: number[] = [];

  for (const movie of movies) {
    const movieRatings = ratingsByMovie[movie.id] || [];
    const weightedScores: number[] = [];
    const criteriaSums: Record<string, number> = {};
    const criteriaCounts: Record<string, number> = {};

    for (const r of movieRatings) {
      const ws = computeSingleRatingWeightedScore(r.scores, criteria);
      if (ws !== null) {
        weightedScores.push(ws);
      }
      for (const c of criteria) {
        const val = r.scores[c.id];
        if (typeof val === 'number' && val >= 1 && val <= 5) {
          criteriaSums[c.id] = (criteriaSums[c.id] || 0) + val;
          criteriaCounts[c.id] = (criteriaCounts[c.id] || 0) + 1;
        }
      }
    }

    const criteriaAverages: Record<string, number> = {};
    for (const c of criteria) {
      if (criteriaCounts[c.id]) {
        criteriaAverages[c.id] = criteriaSums[c.id] / criteriaCounts[c.id];
      }
    }

    const voteCount = weightedScores.length;
    const rawAverage =
      voteCount > 0 ? weightedScores.reduce((a, b) => a + b, 0) / voteCount : null;

    if (rawAverage !== null) {
      validMovieMeans.push(rawAverage);
    }

    rawByMovie[movie.id] = { rawAverage, voteCount, criteriaAverages };
  }

  const globalMean =
    validMovieMeans.length > 0
      ? validMovieMeans.reduce((a, b) => a + b, 0) / validMovieMeans.length
      : DEFAULT_GLOBAL_MEAN;

  const byMovieId: Record<string, SmartScoreBreakdown> = {};
  const m = BAYESIAN_MIN_VOTES;

  for (const movie of movies) {
    const info = rawByMovie[movie.id] || {
      rawAverage: null,
      voteCount: 0,
      criteriaAverages: {},
    };
    const v = info.voteCount;
    const R = info.rawAverage;
    const smartScore =
      v > 0 && R !== null ? (v / (v + m)) * R + (m / (v + m)) * globalMean : null;

    byMovieId[movie.id] = {
      movieId: movie.id,
      smartScore,
      rawAverage: R,
      voteCount: v,
      globalMean,
      minVotesThreshold: m,
      criteriaAverages: info.criteriaAverages,
    };
  }

  return { byMovieId, globalMean };
}

/**
 * Generates deterministic dark cinema gradient classes/colors for poster fallbacks.
 */
export function getPosterFallbackPalette(seed: string): { from: string; via: string; to: string; accent: string } {
  const palettes = [
    { from: '#1A1F35', via: '#121728', to: '#0B0E14', accent: '#F59E0B' },
    { from: '#1D2430', via: '#131822', to: '#0B0E14', accent: '#38BDF8' },
    { from: '#2A1B2E', via: '#181322', to: '#0B0E14', accent: '#EC4899' },
    { from: '#172826', via: '#101B1D', to: '#0B0E14', accent: '#10B981' },
    { from: '#2C1E1B', via: '#1A1415', to: '#0B0E14', accent: '#F97316' },
    { from: '#201F38', via: '#141527', to: '#0B0E14', accent: '#818CF8' },
    { from: '#271A22', via: '#181219', to: '#0B0E14', accent: '#F43F5E' },
  ];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return palettes[hash % palettes.length];
}
