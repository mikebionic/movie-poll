import React, { useState } from 'react';
import {
  Check,
  ExternalLink,
  Eye,
  Film,
  GripVertical,
  Star,
} from 'lucide-react';
import { COPY, getMovieDisplayText } from '../lib/i18n';
import {
  Category,
  Criterion,
  Language,
  Movie,
  MovieRating,
  SmartScoreBreakdown,
  UserProfile,
} from '../types';
import {
  computeSingleRatingWeightedScore,
  getPosterFallbackPalette,
} from '../utils/smartScore';

interface MovieCardProps {
  lang: Language;
  movie: Movie;
  categories: Category[];
  criteria: Criterion[];
  users: UserProfile[];
  currentUserId: string;
  breakdown: SmartScoreBreakdown;
  movieRatings: MovieRating[];
  userRating?: MovieRating;
  selectedRaterUserId?: string | null;
  isManualSort: boolean;
  isDragging?: boolean;
  isDragOver?: boolean;
  onOpenDetail: (movie: Movie, focusRating?: boolean) => void;
  onToggleWatched: (movieId: string) => void;
  onCategoryClick: (categoryId: string) => void;
  onSelectRater?: (userId: string) => void;
  onDragStart: (movieId: string) => void;
  onDragOver: (e: React.DragEvent, movieId: string) => void;
  onDrop: (movieId: string) => void;
  onDragEnd: () => void;
}

export const MovieCard: React.FC<MovieCardProps> = ({
  lang,
  movie,
  categories,
  criteria,
  users,
  currentUserId,
  breakdown,
  movieRatings,
  userRating,
  selectedRaterUserId,
  isManualSort,
  isDragging = false,
  isDragOver = false,
  onOpenDetail,
  onToggleWatched,
  onCategoryClick,
  onSelectRater,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}) => {
  const t = COPY[lang].card;
  const display = getMovieDisplayText(movie, lang);
  const [imgError, setImgError] = useState(false);

  const movieCategories = movie.categoryIds
    .map((id) => categories.find((c) => c.id === id))
    .filter((c): c is Category => Boolean(c));

  const watchedUsers = movie.watchedBy
    .map((id) => users.find((u) => u.id === id))
    .filter((u): u is UserProfile => Boolean(u));

  const isWatchedByMe = movie.watchedBy.includes(currentUserId);
  const myWeightedScore = userRating
    ? computeSingleRatingWeightedScore(userRating.scores, criteria)
    : null;

  const palette = getPosterFallbackPalette(movie.id + movie.title);
  const hasPoster = Boolean(movie.posterUrl && !imgError);

  const mediaTypeLabel =
    movie.mediaType === 'series'
      ? t.series
      : movie.mediaType === 'episode'
      ? t.episode
      : null;

  const scoreValue = breakdown.smartScore;

  const memberRatingsList = movieRatings
    .map((r) => {
      const user = users.find((u) => u.id === r.userId);
      const score = computeSingleRatingWeightedScore(r.scores, criteria);
      return {
        rating: r,
        user: user || {
          id: r.userId,
          name: 'Member',
          initials: 'MB',
          color: '#0A84FF',
        },
        score,
      };
    })
    .filter((entry): entry is { rating: MovieRating; user: UserProfile; score: number } => entry.score !== null)
    .sort((a, b) => {
      if (selectedRaterUserId) {
        if (a.user.id === selectedRaterUserId) return -1;
        if (b.user.id === selectedRaterUserId) return 1;
      }
      return b.score - a.score;
    });

  return (
    <article
      draggable
      onDragStart={() => onDragStart(movie.id)}
      onDragOver={(e) => onDragOver(e, movie.id)}
      onDrop={() => onDrop(movie.id)}
      onDragEnd={onDragEnd}
      className={`apple-glass group relative flex flex-col overflow-hidden rounded-2xl transition-all duration-200 ${
        isDragOver
          ? 'ring-2 ring-[#0A84FF]/70 -translate-y-0.5'
          : 'hover:border-white/[0.22] hover:bg-white/[0.075]'
      } ${isDragging ? 'opacity-45 scale-[0.98]' : 'opacity-100'}`}
    >
      {/* Poster area (2:3 cinema ratio) */}
      <div
        onClick={() => onOpenDetail(movie, false)}
        className="relative aspect-[2/3] w-full cursor-pointer overflow-hidden bg-[#0A0F1A]"
      >
        {hasPoster ? (
          <img
            src={movie.posterUrl}
            alt={display.primaryTitle}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div
            className="relative flex h-full w-full flex-col justify-between p-4"
            style={{
              backgroundImage: `radial-gradient(circle at 20% 15%, ${palette.accent}28 0%, transparent 55%), linear-gradient(155deg, ${palette.from} 0%, ${palette.via} 55%, ${palette.to} 100%)`,
            }}
          >
            <span
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-white/15 bg-black/25 backdrop-blur-md"
              style={{ color: palette.accent }}
            >
              <Film className="h-4 w-4" />
            </span>

            <div className="space-y-1.5">
              <div
                className="h-0.5 w-8 rounded-full opacity-80"
                style={{ backgroundColor: palette.accent }}
              />
              <p className="text-base font-bold leading-snug tracking-tight text-white line-clamp-3">
                {display.primaryTitle}
              </p>
              {display.secondaryTitle && (
                <p className="text-[11px] font-medium text-white/60 line-clamp-1">
                  {display.secondaryTitle}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-white/[0.1] pt-2.5 text-[11px] font-mono tabular-nums text-white/60">
              <span>{movie.year || '—'}</span>
              <span>{mediaTypeLabel || t.movie}</span>
            </div>
          </div>
        )}

        {/* Measured contrast scrim */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070A10]/90 via-transparent to-[#070A10]/45" />

        {/* Top-left: Drag handle */}
        <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5">
          <div
            onClick={(e) => e.stopPropagation()}
            className={`flex h-7 w-7 items-center justify-center rounded-xl border border-white/15 bg-black/45 text-white/80 backdrop-blur-md transition-opacity cursor-grab active:cursor-grabbing ${
              isManualSort ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
            }`}
            title={t.dragHint}
          >
            <GripVertical className="h-3.5 w-3.5" />
          </div>
          {mediaTypeLabel && hasPoster && (
            <span className="rounded-lg bg-black/55 px-2 py-1 text-[10px] font-semibold text-white/90 backdrop-blur-md">
              {mediaTypeLabel}
            </span>
          )}
        </div>

        {/* Top-right: Frosted SmartScore display */}
        <div
          className={`absolute right-2.5 top-2.5 flex items-center gap-1 rounded-xl border px-2 py-1 font-mono text-xs font-bold tabular-nums backdrop-blur-xl shadow-lg ${
            scoreValue === null
              ? 'border-white/15 bg-black/50 text-white/55'
              : scoreValue >= 4.4
              ? 'border-[#5AC8FA]/50 bg-[#0A84FF]/85 text-white'
              : 'border-white/20 bg-black/60 text-white'
          }`}
          title={
            breakdown.smartScore !== null
              ? `SmartScore ${breakdown.smartScore.toFixed(2)} (R=${breakdown.rawAverage?.toFixed(2)}, v=${breakdown.voteCount})`
              : t.noVotesYet
          }
        >
          <Star
            className={`h-3 w-3 ${
              scoreValue !== null
                ? 'fill-white text-white'
                : 'text-white/40'
            }`}
          />
          <span>{scoreValue !== null ? scoreValue.toFixed(2) : '—'}</span>
          {breakdown.voteCount > 0 && (
            <span className="text-[10px] opacity-75">({breakdown.voteCount})</span>
          )}
        </div>

        {/* Bottom strip of poster: Year & exact IMDb / external rating (always visible) */}
        {(movie.year || movie.externalRating) && (
          <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-white/90 drop-shadow">
            <span className="rounded-md bg-black/50 px-1.5 py-0.5 backdrop-blur-md">
              {movie.year || '—'}
            </span>
            {movie.externalRating && (
              <span className="truncate rounded-md border border-[#FFD60A]/35 bg-black/65 px-2 py-0.5 font-semibold text-[#FFD60A] backdrop-blur-md">
                {movie.externalRatingSource ? `${movie.externalRatingSource} ` : ''}
                {movie.externalRating}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-3.5">
        <div className="flex items-start justify-between gap-2">
          <button
            type="button"
            onClick={() => onOpenDetail(movie, false)}
            className="text-left text-sm font-semibold leading-snug text-white transition-colors hover:text-[#5AC8FA] line-clamp-2 cursor-pointer"
          >
            {display.primaryTitle}
          </button>

          {movie.externalUrl && (
            <a
              href={movie.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="mt-0.5 shrink-0 text-white/40 transition-colors hover:text-[#5AC8FA]"
              title="Open external link"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>

        {/* Clean unboxed typographic metadata (Zero-Pill Discipline) */}
        <div className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-white/55">
          {display.secondaryTitle && (
            <span className="truncate max-w-full">{display.secondaryTitle}</span>
          )}
          {movie.director && (
            <>
              {display.secondaryTitle && <span aria-hidden="true">·</span>}
              <span className="truncate text-white/70">
                {t.dirPrefix} {movie.director}
              </span>
            </>
          )}
        </div>

        {/* Concise English-first (or RU) description */}
        {display.primaryDescription && (
          <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-white/55">
            {display.primaryDescription}
          </p>
        )}

        {/* Unboxed category links separated cleanly */}
        {movieCategories.length > 0 && (
          <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px]">
            {movieCategories.slice(0, 3).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onCategoryClick(cat.id);
                }}
                className="inline-flex items-center gap-1.5 font-medium transition-opacity hover:opacity-100 opacity-85 cursor-pointer"
                style={{ color: cat.color }}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: cat.color }}
                />
                <span className="max-w-[110px] truncate">{cat.name}</span>
              </button>
            ))}
            {movieCategories.length > 3 && (
              <span className="font-mono text-[10px] text-white/40">
                +{movieCategories.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Individual club member ratings (click a member to filter & sort by their ratings) */}
        {memberRatingsList.length > 0 && (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-white/[0.08] pt-2.5">
            {memberRatingsList.slice(0, 4).map(({ user, score }) => {
              const isHighlighted = selectedRaterUserId === user.id;
              return (
                <button
                  key={user.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectRater?.(user.id);
                  }}
                  title={`${user.name}: ${score.toFixed(1)} / 5`}
                  className={`inline-flex items-center gap-1 rounded-lg border px-1.5 py-0.5 text-[10px] font-medium transition-colors cursor-pointer ${
                    isHighlighted
                      ? 'border-[#5AC8FA]/65 bg-[#0A84FF]/25 text-white'
                      : 'border-white/[0.1] bg-white/[0.04] text-white/80 hover:border-white/25 hover:bg-white/[0.1]'
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: user.color }}
                  />
                  <span className="max-w-[54px] truncate">{user.name}</span>
                  <span className="font-mono font-bold tabular-nums text-[#5AC8FA]">
                    {score.toFixed(1)}
                  </span>
                </button>
              );
            })}
            {memberRatingsList.length > 4 && (
              <span className="font-mono text-[10px] text-white/45">
                +{memberRatingsList.length - 4}
              </span>
            )}
          </div>
        )}

        {/* Criteria compact progress bars */}
        {breakdown.voteCount > 0 && criteria.length > 0 && (
          <div className="mt-3 space-y-1.5 border-t border-white/[0.08] pt-2.5">
            {criteria.slice(0, 4).map((crit) => {
              const avg = breakdown.criteriaAverages[crit.id];
              const pct = avg ? Math.min(100, (avg / 5) * 100) : 0;
              return (
                <div key={crit.id} className="space-y-0.5">
                  <div className="flex items-center justify-between text-[10px] text-white/55">
                    <span className="truncate pr-2">{crit.name}</span>
                    <span className="font-mono tabular-nums text-white/80">
                      {avg ? avg.toFixed(1) : '—'}
                    </span>
                  </div>
                  <div className="h-1 w-full overflow-hidden rounded-full bg-white/[0.08]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#0A84FF] to-[#5AC8FA] transition-all duration-200"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Bottom Watched By & Action Controls */}
        <div className="mt-auto pt-3">
          <div className="mb-3 flex items-center justify-between gap-2 border-t border-white/[0.08] pt-2.5">
            <span className="text-[11px] font-medium text-white/45 shrink-0">{t.watchedBy}:</span>
            {watchedUsers.length > 0 ? (
              <div
                className="group/watched relative flex min-w-0 items-center justify-end gap-1.5"
                title={watchedUsers.map((u) => u.name).join(', ')}
              >
                <div className="flex -space-x-1.5">
                  {watchedUsers.slice(0, 4).map((user) => (
                    <span
                      key={user.id}
                      className="flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-bold text-white ring-2 ring-[#0E131D]"
                      style={{ backgroundColor: user.color }}
                    >
                      {user.initials}
                    </span>
                  ))}
                  {watchedUsers.length > 4 && (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-[9px] font-mono font-bold text-white ring-2 ring-[#0E131D]">
                      +{watchedUsers.length - 4}
                    </span>
                  )}
                </div>
                <span className="truncate text-[11px] text-white/60 max-w-[90px]">
                  {watchedUsers.map((u) => u.name).join(', ')}
                </span>

                <div className="apple-glass-sheet pointer-events-none absolute bottom-full right-0 z-20 mb-2 hidden w-44 rounded-xl p-2.5 text-[11px] text-white/90 group-hover/watched:block">
                  <div className="mb-1 text-[10px] font-semibold text-white/50">
                    {t.markedWatched(watchedUsers.length)}
                  </div>
                  <div className="space-y-1">
                    {watchedUsers.map((u) => (
                      <div key={u.id} className="flex items-center gap-1.5">
                        <span
                          className="h-2 w-2 rounded-full shrink-0"
                          style={{ backgroundColor: u.color }}
                        />
                        <span className="truncate">{u.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <span className="text-[11px] text-white/35">{t.nobodyYet}</span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleWatched(movie.id);
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                isWatchedByMe
                  ? 'border-[#30D158]/45 bg-[#30D158]/15 text-[#30D158] hover:bg-[#30D158]/22'
                  : 'border-white/[0.12] bg-white/[0.05] text-white/80 hover:bg-white/[0.1] hover:text-white'
              }`}
            >
              {isWatchedByMe ? (
                <Check className="h-3.5 w-3.5 shrink-0" />
              ) : (
                <Eye className="h-3.5 w-3.5 shrink-0" />
              )}
              <span>{t.watchedBtn}</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenDetail(movie, true);
              }}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                myWeightedScore !== null
                  ? 'border-[#0A84FF]/45 bg-[#0A84FF]/20 text-[#5AC8FA] hover:bg-[#0A84FF]/28'
                  : 'border-white/[0.12] bg-white/[0.05] text-white/80 hover:border-[#0A84FF]/45 hover:bg-[#0A84FF]/15 hover:text-white'
              }`}
            >
              <Star
                className={`h-3.5 w-3.5 shrink-0 ${
                  myWeightedScore !== null ? 'fill-[#5AC8FA] text-[#5AC8FA]' : ''
                }`}
              />
              <span className={myWeightedScore !== null ? 'font-mono tabular-nums' : ''}>
                {myWeightedScore !== null ? myWeightedScore.toFixed(1) : t.rateBtn}
              </span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
