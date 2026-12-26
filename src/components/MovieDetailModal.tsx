import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  Check,
  ExternalLink,
  Eye,
  Film,
  FolderHeart,
  GitFork,
  Languages,
  Pencil,
  Share2,
  Star,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { COPY, getMovieDisplayText } from '../lib/i18n';
import { ExternalPlotSuggestion } from '../lib/movieConnectionsApi';
import { copyTextToClipboard, getMovieShareUrl } from '../lib/shareMovie';
import {
  Category,
  Criterion,
  Language,
  MemberListMode,
  Movie,
  MovieCollection,
  MovieConnection,
  MovieRating,
  SmartScoreBreakdown,
  UserProfile,
} from '../types';
import {
  computeSingleRatingWeightedScore,
  getNormalizedWeights,
  getPosterFallbackPalette,
} from '../utils/smartScore';
import { UserAvatar } from './UserAvatar';
import { SimilarityGraph } from './SimilarityGraph';

interface MovieDetailModalProps {
  lang: Language;
  movie: Movie;
  allMovies: Movie[];
  allRatings: MovieRating[];
  connections: MovieConnection[];
  smartScoresByMovieId: Record<string, SmartScoreBreakdown>;
  categories: Category[];
  collections: MovieCollection[];
  criteria: Criterion[];
  users: UserProfile[];
  currentUser: UserProfile;
  ratings: MovieRating[];
  breakdown: SmartScoreBreakdown;
  initialFocusRating?: boolean;
  initialFocusConnections?: boolean;
  canEditOrDelete?: boolean;
  onClose: () => void;
  onToggleWatched: (movieId: string) => void;
  onToggleMedalOfHonour: (movieId: string) => void;
  onSaveRating: (
    movieId: string,
    scores: Record<string, number>,
    comment: string,
    medalOfHonour?: boolean
  ) => void;
  onDeleteRating: (movieId: string) => void;
  onUpdateMovie: (movieId: string, patch: Partial<Omit<Movie, 'id' | 'createdAt'>>) => void;
  onDeleteMovie: (movieId: string) => void;
  onToggleMovieInCollection: (collectionId: string, movieId: string) => void;
  onSelectMember?: (userId: string, mode?: MemberListMode) => void;
  onSelectMovie?: (movieId: string) => void;
  onOpenInGraph?: (movieId: string) => void;
  onSaveConnections?: (
    items: Array<{
      sourceMovieId: string;
      targetMovieId: string;
      strength: number;
      connectionType: MovieConnection['connectionType'];
      reason: string;
      reasonRu?: string;
      sourceKind: MovieConnection['sourceKind'];
    }>
  ) => Promise<void> | void;
  onAddExternalAndLink?: (
    sourceMovieId: string,
    suggestion: ExternalPlotSuggestion
  ) => Promise<void>;
}

export const MovieDetailModal: React.FC<MovieDetailModalProps> = ({
  lang,
  movie,
  allMovies,
  allRatings,
  connections,
  smartScoresByMovieId,
  categories,
  collections,
  criteria,
  users,
  currentUser,
  ratings,
  breakdown,
  initialFocusRating = false,
  initialFocusConnections = false,
  canEditOrDelete = false,
  onClose,
  onToggleWatched,
  onToggleMedalOfHonour,
  onSaveRating,
  onDeleteRating,
  onUpdateMovie,
  onDeleteMovie,
  onToggleMovieInCollection,
  onSelectMember,
  onSelectMovie,
  onOpenInGraph,
  onSaveConnections,
  onAddExternalAndLink,
}) => {
  const t = COPY[lang].detail;
  const display = getMovieDisplayText(movie, lang);
  const myExistingRating = ratings.find((r) => r.userId === currentUser.id);

  const [scores, setScores] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    for (const c of criteria) {
      initial[c.id] = myExistingRating?.scores[c.id] ?? 4;
    }
    return initial;
  });
  const [comment, setComment] = useState<string>(myExistingRating?.comment ?? '');
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [showSecondaryLang, setShowSecondaryLang] = useState(false);

  // Inline edit state
  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(movie.title);
  const [editTitleRu, setEditTitleRu] = useState(movie.titleRu || '');
  const [editDirector, setEditDirector] = useState(movie.director || '');
  const [editYear, setEditYear] = useState(movie.year ? String(movie.year) : '');
  const [editRuntime, setEditRuntime] = useState(
    movie.runtimeMinutes ? String(movie.runtimeMinutes) : ''
  );
  const [editExtRating, setEditExtRating] = useState(movie.externalRating || '');
  const [editExtSource, setEditExtSource] = useState(movie.externalRatingSource || '');
  const [editPoster, setEditPoster] = useState(movie.posterUrl || '');
  const [editDesc, setEditDesc] = useState(movie.description);
  const [editDescRu, setEditDescRu] = useState(movie.descriptionRu || '');
  const [editNote, setEditNote] = useState(movie.note || '');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const modalBodyRef = useRef<HTMLDivElement>(null);
  const ratingSectionRef = useRef<HTMLDivElement>(null);
  const graphSectionRef = useRef<HTMLDivElement>(null);
  const isRatingDirtyRef = useRef(false);
  const prevMovieIdRef = useRef(movie.id);
  const prevUserIdRef = useRef(currentUser.id);
  const prevRatingSigRef = useRef<string>(
    myExistingRating
      ? `${myExistingRating.id}::${myExistingRating.updatedAt}::${JSON.stringify(myExistingRating.scores)}::${myExistingRating.comment}`
      : 'none'
  );

  const myRatingSig = myExistingRating
    ? `${myExistingRating.id}::${myExistingRating.updatedAt}::${JSON.stringify(myExistingRating.scores)}::${myExistingRating.comment}`
    : 'none';

  // Only re-hydrate rating draft when switching movies, or when untouched and user/saved rating actually changes.
  // Background Realtime syncs or new `criteria` array references NEVER overwrite the user's in-progress scores/comment.
  useEffect(() => {
    const movieChanged = prevMovieIdRef.current !== movie.id;
    const userChanged = prevUserIdRef.current !== currentUser.id;
    const ratingChanged = prevRatingSigRef.current !== myRatingSig;

    if (movieChanged) {
      prevMovieIdRef.current = movie.id;
      prevUserIdRef.current = currentUser.id;
      prevRatingSigRef.current = myRatingSig;
      isRatingDirtyRef.current = false;

      const next: Record<string, number> = {};
      for (const c of criteria) {
        next[c.id] = myExistingRating?.scores[c.id] ?? 4;
      }
      setScores(next);
      setComment(myExistingRating?.comment ?? '');
      setSavedFeedback(false);
      setShareCopied(false);
      setImgError(false);
      setEditing(false);
      setConfirmDelete(false);
      setEditTitle(movie.title);
      setEditTitleRu(movie.titleRu || '');
      setEditDirector(movie.director || '');
      setEditYear(movie.year ? String(movie.year) : '');
      setEditRuntime(movie.runtimeMinutes ? String(movie.runtimeMinutes) : '');
      setEditExtRating(movie.externalRating || '');
      setEditExtSource(movie.externalRatingSource || '');
      setEditPoster(movie.posterUrl || '');
      setEditDesc(movie.description);
      setEditDescRu(movie.descriptionRu || '');
      setEditNote(movie.note || '');
      return;
    }

    if (!isRatingDirtyRef.current && (userChanged || ratingChanged)) {
      prevUserIdRef.current = currentUser.id;
      prevRatingSigRef.current = myRatingSig;
      const next: Record<string, number> = {};
      for (const c of criteria) {
        next[c.id] = myExistingRating?.scores[c.id] ?? 4;
      }
      setScores(next);
      setComment(myExistingRating?.comment ?? '');
      return;
    }

    // If user already started editing, preserve all their choices and only fill any newly added criterion IDs
    setScores((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const c of criteria) {
        if (next[c.id] === undefined) {
          next[c.id] = myExistingRating?.scores[c.id] ?? 4;
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [currentUser.id, movie, myExistingRating, myRatingSig, criteria]);

  const scrollToSection = (sectionEl: HTMLDivElement | null) => {
    if (!sectionEl || !modalBodyRef.current) return;
    const container = modalBodyRef.current;
    const containerRect = container.getBoundingClientRect();
    const targetRect = sectionEl.getBoundingClientRect();
    const offsetTop = targetRect.top - containerRect.top + container.scrollTop - 16;
    container.scrollTo({ top: Math.max(0, offsetTop), behavior: 'smooth' });
  };

  useEffect(() => {
    if (initialFocusConnections && graphSectionRef.current) {
      scrollToSection(graphSectionRef.current);
    } else if (initialFocusRating && ratingSectionRef.current) {
      scrollToSection(ratingSectionRef.current);
    }
  }, [initialFocusRating, initialFocusConnections, movie.id]);

  useEffect(() => {
    if (!canEditOrDelete) {
      setEditing(false);
      setConfirmDelete(false);
    }
  }, [canEditOrDelete]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const normalizedWeights = getNormalizedWeights(criteria);
  const previewWeightedScore = computeSingleRatingWeightedScore(scores, criteria);
  const isWatchedByMe = movie.watchedBy.includes(currentUser.id);
  const hasMyMedal = Boolean(myExistingRating?.medalOfHonour);

  const watchedUsers = movie.watchedBy
    .map((id) => users.find((u) => u.id === id))
    .filter((u): u is UserProfile => Boolean(u));

  const medalUsers = ratings
    .filter((r) => Boolean(r.medalOfHonour))
    .map((r) => users.find((u) => u.id === r.userId))
    .filter((u): u is UserProfile => Boolean(u));

  const addedByUser = movie.addedByUserId
    ? users.find((u) => u.id === movie.addedByUserId)
    : undefined;

  const palette = getPosterFallbackPalette(movie.id + movie.title);
  const hasPoster = Boolean(movie.posterUrl && !imgError);

  const handleRatingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveRating(movie.id, scores, comment, hasMyMedal);
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 1800);
  };

  const handleShareMovie = async () => {
    const shareUrl = getMovieShareUrl(movie.id);
    const titleWithYear = movie.year
      ? `${display.primaryTitle} (${movie.year})`
      : display.primaryTitle;

    const isCoarsePointer =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse)').matches;

    if (isCoarsePointer && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${titleWithYear} · CinemaPoll`,
          text: display.primaryDescription
            ? display.primaryDescription.slice(0, 140)
            : titleWithYear,
          url: shareUrl,
        });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        // Fall back to copying URL
      }
    }

    const copied = await copyTextToClipboard(shareUrl);
    if (copied) {
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2200);
    }
  };

  const handleToggleCategoryOnMovie = (catId: string) => {
    if (!canEditOrDelete) return;
    const exists = movie.categoryIds.includes(catId);
    const next = exists
      ? movie.categoryIds.filter((id) => id !== catId)
      : [...movie.categoryIds, catId];
    onUpdateMovie(movie.id, { categoryIds: next });
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canEditOrDelete) return;
    const parsedYear = editYear.trim() ? parseInt(editYear.trim(), 10) : undefined;
    const parsedRuntime = editRuntime.trim() ? parseInt(editRuntime.trim(), 10) : undefined;
    const trimmedPoster = editPoster.trim();
    const safePosterUrl =
      trimmedPoster && /^https?:\/\//i.test(trimmedPoster) ? trimmedPoster : undefined;
    onUpdateMovie(movie.id, {
      title: editTitle.trim() || movie.title,
      titleRu: editTitleRu.trim() || undefined,
      director: editDirector.trim() || undefined,
      year: Number.isFinite(parsedYear) ? parsedYear : undefined,
      runtimeMinutes: Number.isFinite(parsedRuntime) ? parsedRuntime : undefined,
      externalRating: editExtRating.trim() || undefined,
      externalRatingSource: editExtSource.trim() || undefined,
      posterUrl: safePosterUrl,
      description: editDesc.trim(),
      descriptionRu: editDescRu.trim() || undefined,
      note: editNote.trim() || undefined,
    });
    setImgError(false);
    setEditing(false);
  };

  const sortedRatings = [...ratings].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-6 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="movie-modal-title"
    >
      <div
        className="apple-glass-sheet relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal top bar */}
        <div className="flex items-center justify-between gap-4 border-b border-white/[0.1] px-6 py-3.5">
          <div className="flex items-center gap-2 text-xs text-white/55 min-w-0">
            <span className="truncate font-semibold text-white">{display.primaryTitle}</span>
            {movie.year && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{movie.year}</span>
              </>
            )}
            {movie.director && (
              <>
                <span aria-hidden="true" className="hidden sm:inline">
                  ·
                </span>
                <span className="hidden sm:inline truncate">{movie.director}</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleShareMovie}
              className={`inline-flex h-8 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors cursor-pointer ${
                shareCopied
                  ? 'border-[#30D158]/55 bg-[#30D158]/20 text-[#98F5B1]'
                  : 'border-white/[0.12] bg-white/[0.05] text-white/85 hover:border-[#5AC8FA]/40 hover:bg-[#0A84FF]/15 hover:text-white'
              }`}
              title={shareCopied ? t.linkCopied : t.shareBtn}
            >
              {shareCopied ? (
                <Check className="h-3.5 w-3.5" />
              ) : (
                <Share2 className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">
                {shareCopied ? t.linkCopied : t.shareBtn}
              </span>
            </button>

            {allMovies.length > 1 && (
              <button
                type="button"
                onClick={() => scrollToSection(graphSectionRef.current)}
                className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-[#5AC8FA]/35 bg-[#0A84FF]/15 px-3 text-xs font-semibold text-[#5AC8FA] transition-colors hover:bg-[#0A84FF]/28 hover:text-white cursor-pointer"
                title={t.connectionsBtn}
              >
                <GitFork className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t.connectionsBtn}</span>
              </button>
            )}

            {canEditOrDelete && (
              <>
                <button
                  type="button"
                  onClick={() => setEditing((v) => !v)}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors cursor-pointer ${
                    editing
                      ? 'border-[#0A84FF]/55 bg-[#0A84FF]/20 text-white'
                      : 'border-white/[0.12] bg-white/[0.05] text-white/80 hover:bg-white/[0.1] hover:text-white'
                  }`}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{t.edit}</span>
                </button>

                {!confirmDelete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.05] text-white/60 transition-colors hover:border-red-400/40 hover:bg-red-500/15 hover:text-red-300 cursor-pointer"
                    title={t.deleteConfirm}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <div className="flex items-center gap-1 rounded-xl border border-red-400/40 bg-red-500/15 px-2.5 py-1 text-xs">
                    <span className="text-red-200">{t.deleteConfirm}</span>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteMovie(movie.id);
                        onClose();
                      }}
                      className="rounded-lg bg-red-500 px-2 py-0.5 font-semibold text-white hover:bg-red-400 cursor-pointer"
                    >
                      {t.yes}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="rounded-lg px-1.5 py-0.5 text-white/80 hover:text-white cursor-pointer"
                    >
                      {t.no}
                    </button>
                  </div>
                )}
              </>
            )}

            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-white/55 hover:bg-white/[0.1] hover:text-white cursor-pointer"
              aria-label={t.close}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div ref={modalBodyRef} className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
            {/* Left column */}
            <div className="space-y-5 lg:col-span-4">
              <div className="overflow-hidden rounded-2xl border border-white/[0.12] bg-black/30">
                <div className="aspect-[2/3] w-full">
                  {hasPoster ? (
                    <img
                      src={movie.posterUrl}
                      alt={display.primaryTitle}
                      referrerPolicy="no-referrer"
                      onError={() => setImgError(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div
                      className="flex h-full w-full flex-col justify-between p-5"
                      style={{
                        backgroundImage: `radial-gradient(circle at 20% 15%, ${palette.accent}28 0%, transparent 55%), linear-gradient(155deg, ${palette.from} 0%, ${palette.via} 55%, ${palette.to} 100%)`,
                      }}
                    >
                      <span
                        className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-white/15 bg-black/25"
                        style={{ color: palette.accent }}
                      >
                        <Film className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-lg font-bold text-white">{display.primaryTitle}</p>
                        {display.secondaryTitle && (
                          <p className="mt-1 text-xs text-white/60">{display.secondaryTitle}</p>
                        )}
                      </div>
                      <span className="font-mono text-xs text-white/60">{movie.year || '—'}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Watched & Medal of Honour Actions */}
              <div className="space-y-3 border-b border-white/[0.1] pb-5">
                <button
                  type="button"
                  onClick={() => onToggleWatched(movie.id)}
                  className={`flex w-full items-center justify-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-semibold transition-all cursor-pointer ${
                    isWatchedByMe
                      ? 'border-[#30D158]/50 bg-[#30D158]/18 text-[#30D158] hover:bg-[#30D158]/25'
                      : 'border-white/[0.14] bg-white/[0.06] text-white/90 hover:bg-white/[0.12]'
                  }`}
                >
                  {isWatchedByMe ? <Check className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  <span>{isWatchedByMe ? t.watchedAlready : t.markWatched}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleMedalOfHonour(movie.id)}
                  aria-pressed={hasMyMedal}
                  className={`flex w-full items-center justify-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-semibold transition-all cursor-pointer ${
                    hasMyMedal
                      ? 'border-[#FFD60A]/65 bg-gradient-to-r from-[#FFD60A]/25 via-[#FF9F0A]/20 to-[#FFD60A]/15 text-[#FFD60A] shadow-[0_6px_22px_rgba(255,214,10,0.22)] hover:from-[#FFD60A]/32 hover:to-[#FF9F0A]/25'
                      : 'border-[#FFD60A]/25 bg-[#FFD60A]/[0.05] text-[#FFE57F]/85 hover:border-[#FFD60A]/50 hover:bg-[#FFD60A]/12 hover:text-[#FFD60A]'
                  }`}
                >
                  <Award className={`h-4 w-4 ${hasMyMedal ? 'stroke-[2.5]' : ''}`} />
                  <span>{hasMyMedal ? t.medalActive : t.medalAction}</span>
                </button>

                {medalUsers.length > 0 && (
                  <div>
                    <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#FFD60A]">
                      <Award className="h-3.5 w-3.5" />
                      <span>{t.medalRecipients(medalUsers.length)}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {medalUsers.map((u) => (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => {
                            if (onSelectMember) {
                              onSelectMember(u.id, 'honoured');
                              onClose();
                            }
                          }}
                          className="flex items-center gap-1.5 rounded-lg border border-[#FFD60A]/30 bg-[#FFD60A]/[0.08] px-2 py-0.5 text-xs text-[#FFE57F] transition-colors hover:bg-[#FFD60A]/18 cursor-pointer"
                        >
                          <UserAvatar user={u} size="xs" />
                          <span>{u.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <div className="mb-2 text-xs font-medium text-white/55">
                    {t.watchedByCount(watchedUsers.length, users.length)}
                  </div>
                  {watchedUsers.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {watchedUsers.map((u) => (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => {
                            if (onSelectMember) {
                              onSelectMember(u.id, 'watched');
                              onClose();
                            }
                          }}
                          className="flex items-center gap-1.5 rounded-lg px-1.5 py-0.5 text-xs text-white/90 transition-colors hover:bg-white/[0.08] cursor-pointer"
                        >
                          <UserAvatar user={u} size="sm" />
                          <span>{u.name}</span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-white/40">{t.nobodyWatched}</p>
                  )}
                </div>
              </div>

              {/* Categories */}
              <div className="space-y-2.5 border-b border-white/[0.1] pb-5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-white/75">
                  <Tag className="h-3.5 w-3.5 text-white/45" />
                  <span>{t.categories}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(canEditOrDelete
                    ? categories
                    : categories.filter((cat) => movie.categoryIds.includes(cat.id))
                  ).map((cat) => {
                    const selected = movie.categoryIds.includes(cat.id);
                    if (!canEditOrDelete) {
                      return (
                        <span
                          key={cat.id}
                          className="inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-[11px] font-medium"
                          style={{
                            borderColor: `${cat.color}66`,
                            backgroundColor: `${cat.color}22`,
                            color: cat.color,
                          }}
                        >
                          <span
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: cat.color }}
                          />
                          <span>{cat.name}</span>
                        </span>
                      );
                    }
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleToggleCategoryOnMovie(cat.id)}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-[11px] font-medium transition-all cursor-pointer ${
                          selected
                            ? ''
                            : 'border-white/[0.1] bg-white/[0.03] text-white/50 hover:bg-white/[0.08] hover:text-white/85'
                        }`}
                        style={
                          selected
                            ? {
                                borderColor: `${cat.color}66`,
                                backgroundColor: `${cat.color}22`,
                                color: cat.color,
                              }
                            : undefined
                        }
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: cat.color }}
                        />
                        <span>{cat.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Collections */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-white/75">
                  <FolderHeart className="h-3.5 w-3.5 text-white/45" />
                  <span>{t.collections}</span>
                </div>
                {collections.length > 0 ? (
                  <div className="space-y-1.5">
                    {collections.map((col) => {
                      const inCol = col.movieIds.includes(movie.id);
                      return (
                        <button
                          key={col.id}
                          type="button"
                          onClick={() => onToggleMovieInCollection(col.id, movie.id)}
                          className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs transition-colors cursor-pointer ${
                            inCol
                              ? 'border-[#0A84FF]/50 bg-[#0A84FF]/18 text-white'
                              : 'border-white/[0.1] bg-white/[0.03] text-white/60 hover:bg-white/[0.08] hover:text-white'
                          }`}
                        >
                          <span className="truncate">{col.name}</span>
                          {inCol && <Check className="h-3.5 w-3.5 shrink-0 text-[#5AC8FA]" />}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-white/40">{t.noCollections}</p>
                )}
              </div>
            </div>

            {/* Right column */}
            <div className="space-y-6 lg:col-span-8">
              {canEditOrDelete && editing ? (
                <form
                  onSubmit={handleSaveEdit}
                  className="apple-glass-subtle space-y-3 rounded-2xl p-4"
                >
                  <h3 className="text-sm font-semibold text-white">{t.editTitle}</h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs text-white/60">{t.fieldTitleEn}</label>
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="apple-input w-full rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-white/60">{t.fieldTitleRu}</label>
                      <input
                        type="text"
                        value={editTitleRu}
                        onChange={(e) => setEditTitleRu(e.target.value)}
                        className="apple-input w-full rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="col-span-2">
                      <label className="mb-1 block text-xs text-white/60">{t.fieldDirector}</label>
                      <input
                        type="text"
                        value={editDirector}
                        onChange={(e) => setEditDirector(e.target.value)}
                        className="apple-input w-full rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-white/60">{t.fieldYear}</label>
                      <input
                        type="number"
                        value={editYear}
                        onChange={(e) => setEditYear(e.target.value)}
                        className="apple-input w-full rounded-xl px-3 py-2 font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-white/60">{t.fieldRuntime}</label>
                      <input
                        type="number"
                        value={editRuntime}
                        onChange={(e) => setEditRuntime(e.target.value)}
                        className="apple-input w-full rounded-xl px-3 py-2 font-mono text-xs"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-xs text-white/60">{t.fieldExtRating}</label>
                      <input
                        type="text"
                        value={editExtRating}
                        onChange={(e) => setEditExtRating(e.target.value)}
                        className="apple-input w-full rounded-xl px-3 py-2 font-mono text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-white/60">{t.fieldExtSource}</label>
                      <input
                        type="text"
                        value={editExtSource}
                        onChange={(e) => setEditExtSource(e.target.value)}
                        className="apple-input w-full rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-white/60">{t.fieldNote}</label>
                      <input
                        type="text"
                        value={editNote}
                        onChange={(e) => setEditNote(e.target.value)}
                        className="apple-input w-full rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-white/60">{t.fieldPoster}</label>
                    <input
                      type="url"
                      value={editPoster}
                      onChange={(e) => setEditPoster(e.target.value)}
                      className="apple-input w-full rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs text-white/60">{t.fieldDescEn}</label>
                      <textarea
                        rows={3}
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        className="apple-input w-full rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-white/60">{t.fieldDescRu}</label>
                      <textarea
                        rows={3}
                        value={editDescRu}
                        onChange={(e) => setEditDescRu(e.target.value)}
                        className="apple-input w-full rounded-xl px-3 py-2 text-xs"
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setEditing(false)}
                      className="rounded-xl border border-white/[0.12] px-3.5 py-1.5 text-xs font-medium text-white/75 hover:bg-white/[0.08] cursor-pointer"
                    >
                      {t.cancel}
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-[#0A84FF] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#2997FF] cursor-pointer"
                    >
                      {t.saveChanges}
                    </button>
                  </div>
                </form>
              ) : (
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2
                        id="movie-modal-title"
                        className="text-2xl font-bold tracking-tight text-white text-balance"
                      >
                        {display.primaryTitle}
                      </h2>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-white/55">
                        {display.secondaryTitle && <span>{display.secondaryTitle}</span>}
                        {movie.year && (
                          <>
                            {display.secondaryTitle && <span aria-hidden="true">·</span>}
                            <span className="font-mono tabular-nums">{movie.year}</span>
                          </>
                        )}
                        {movie.director && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-white/80">{movie.director}</span>
                          </>
                        )}
                        {movie.runtimeMinutes && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              {movie.runtimeMinutes} {t.minUnit}
                            </span>
                          </>
                        )}
                        {movie.externalRating && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 font-mono font-semibold tabular-nums text-[#5AC8FA]">
                              <Star className="h-3 w-3 fill-[#5AC8FA] text-[#5AC8FA]" />
                              {movie.externalRatingSource ? `${movie.externalRatingSource} ` : ''}
                              {movie.externalRating}
                            </span>
                          </>
                        )}
                        {movie.note && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-white/80">{movie.note}</span>
                          </>
                        )}
                        {addedByUser && (
                          <>
                            <span aria-hidden="true">·</span>
                            <button
                              type="button"
                              onClick={() => {
                                if (onSelectMember) {
                                  onSelectMember(addedByUser.id, 'recommended');
                                  onClose();
                                }
                              }}
                              className="inline-flex items-center gap-1.5 text-white/80 transition-colors hover:text-[#5AC8FA] cursor-pointer"
                            >
                              <span>{t.recommendedBy}</span>
                              <UserAvatar user={addedByUser} size="xs" />
                              <span className="font-medium text-white">{addedByUser.name}</span>
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {movie.externalUrl && (
                      <a
                        href={movie.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.14] bg-white/[0.06] px-3 py-1.5 text-xs font-semibold text-white/90 transition-colors hover:border-[#0A84FF]/50 hover:bg-[#0A84FF]/15 shrink-0"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>{t.openExternal}</span>
                      </a>
                    )}
                  </div>

                  {display.primaryDescription && (
                    <p className="mt-4 text-sm leading-relaxed text-white/80">
                      {display.primaryDescription}
                    </p>
                  )}

                  {display.secondaryDescription && (
                    <div className="mt-3">
                      <button
                        type="button"
                        onClick={() => setShowSecondaryLang((v) => !v)}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5AC8FA] hover:text-white cursor-pointer"
                      >
                        <Languages className="h-3.5 w-3.5" />
                        <span>
                          {showSecondaryLang
                            ? t.hideTranslation(display.secondaryLangLabel)
                            : t.showTranslation(display.secondaryLangLabel)}
                        </span>
                      </button>

                      {showSecondaryLang && (
                        <p className="mt-2 rounded-2xl border border-white/[0.09] bg-black/25 px-4 py-3 text-xs leading-relaxed text-white/70">
                          {display.secondaryDescription}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* SmartScore Breakdown */}
              <div className="apple-glass-subtle rounded-2xl p-5">
                <div className="flex flex-wrap items-center gap-4 border-b border-white/[0.09] pb-4">
                  <div className="flex h-16 w-16 flex-col items-center justify-center rounded-2xl bg-[#0A84FF]/20 ring-1 ring-[#5AC8FA]/40">
                    <span className="font-mono text-2xl font-bold tabular-nums text-white">
                      {breakdown.smartScore !== null ? breakdown.smartScore.toFixed(2) : '—'}
                    </span>
                    <span className="text-[10px] font-medium text-[#5AC8FA]">SmartScore</span>
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-white">{t.smartScoreTitle}</h3>
                    <div className="flex flex-wrap items-center gap-2 font-mono text-xs tabular-nums text-white/55">
                      <span>
                        {t.votes} v = {breakdown.voteCount}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {t.avg} R ={' '}
                        {breakdown.rawAverage !== null ? breakdown.rawAverage.toFixed(2) : '—'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {t.baseline} C = {breakdown.globalMean.toFixed(2)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {t.threshold} m = {breakdown.minVotesThreshold}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {criteria.map((crit) => {
                    const avg = breakdown.criteriaAverages[crit.id];
                    const pct = avg ? Math.min(100, (avg / 5) * 100) : 0;
                    return (
                      <div key={crit.id} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-white/85">
                            {crit.name}{' '}
                            <span className="font-mono text-[11px] text-white/45">
                              ({normalizedWeights[crit.id]}%)
                            </span>
                          </span>
                          <span className="font-mono font-semibold tabular-nums text-[#5AC8FA]">
                            {avg ? `${avg.toFixed(2)} / 5` : '—'}
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-black/35">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#0A84FF] to-[#5AC8FA] transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Multi-Criteria Rating Poll */}
              <div ref={ratingSectionRef} className="apple-glass-subtle rounded-2xl p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <UserAvatar user={currentUser} size="lg" />
                    <div>
                      <h3 className="text-sm font-semibold text-white">
                        {myExistingRating
                          ? t.yourRating(currentUser.name)
                          : t.rateAs(currentUser.name)}
                      </h3>
                      <p className="text-[11px] text-white/55">{t.rateHint}</p>
                    </div>
                  </div>

                  {previewWeightedScore !== null && (
                    <div className="flex items-center gap-1.5 rounded-xl bg-[#0A84FF]/20 px-3 py-1 font-mono text-sm font-bold tabular-nums text-[#5AC8FA]">
                      <Star className="h-3.5 w-3.5 fill-[#5AC8FA] text-[#5AC8FA]" />
                      <span>{previewWeightedScore.toFixed(2)}</span>
                    </div>
                  )}
                </div>

                <form onSubmit={handleRatingSubmit} className="space-y-4">
                  <div className="space-y-3">
                    {criteria.map((crit) => {
                      const val = scores[crit.id] ?? 4;
                      return (
                        <div
                          key={crit.id}
                          className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center"
                        >
                          <div className="text-xs font-medium text-white/85">
                            {crit.name}{' '}
                            <span className="font-mono text-[11px] text-white/45">
                              · {normalizedWeights[crit.id]}%
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            {[1, 2, 3, 4, 5].map((num) => {
                              const active = val === num;
                              const filled = num <= val;
                              return (
                                <button
                                  key={num}
                                  type="button"
                                  onClick={() => {
                                    isRatingDirtyRef.current = true;
                                    setScores((prev) => ({ ...prev, [crit.id]: num }));
                                  }}
                                  className={`flex h-9 w-10 items-center justify-center rounded-xl border font-mono text-xs font-bold tabular-nums transition-all cursor-pointer ${
                                    active
                                      ? 'border-[#5AC8FA] bg-[#0A84FF] text-white shadow-[0_4px_14px_rgba(10,132,255,0.4)]'
                                      : filled
                                      ? 'border-[#0A84FF]/40 bg-[#0A84FF]/20 text-white hover:bg-[#0A84FF]/30'
                                      : 'border-white/[0.12] bg-black/25 text-white/55 hover:border-white/25 hover:text-white'
                                  }`}
                                >
                                  {num}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Medal of Honour special distinction toggle */}
                  <button
                    type="button"
                    onClick={() => onToggleMedalOfHonour(movie.id)}
                    aria-pressed={hasMyMedal}
                    className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-all cursor-pointer ${
                      hasMyMedal
                        ? 'border-[#FFD60A]/60 bg-gradient-to-r from-[#FFD60A]/22 via-[#FF9F0A]/15 to-transparent shadow-[0_6px_24px_rgba(255,214,10,0.16)]'
                        : 'border-white/[0.12] bg-black/20 hover:border-[#FFD60A]/40 hover:bg-[#FFD60A]/[0.06]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
                          hasMyMedal
                            ? 'border-[#FFD60A]/70 bg-[#FFD60A]/25 text-[#FFD60A]'
                            : 'border-white/[0.12] bg-white/[0.05] text-white/55'
                        }`}
                      >
                        <Award className={`h-5 w-5 ${hasMyMedal ? 'stroke-[2.3]' : ''}`} />
                      </span>
                      <div className="min-w-0">
                        <div
                          className={`text-xs font-bold ${
                            hasMyMedal ? 'text-[#FFD60A]' : 'text-white/90'
                          }`}
                        >
                          {hasMyMedal ? t.medalActive : t.medalTitle}
                        </div>
                        <p className="text-[11px] text-white/55">{t.medalHint}</p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-xl border px-2.5 py-1 text-[11px] font-semibold ${
                        hasMyMedal
                          ? 'border-[#FFD60A]/60 bg-[#FFD60A] text-[#111520]'
                          : 'border-white/[0.14] bg-white/[0.06] text-white/75'
                      }`}
                    >
                      {hasMyMedal ? '★ ON' : '+ Award'}
                    </span>
                  </button>

                  <div>
                    <label
                      htmlFor="rating-comment"
                      className="mb-1.5 block text-xs font-medium text-white/60"
                    >
                      {t.commentLabel}
                    </label>
                    <textarea
                      id="rating-comment"
                      rows={2}
                      value={comment}
                      onChange={(e) => {
                        isRatingDirtyRef.current = true;
                        setComment(e.target.value);
                      }}
                      placeholder={t.commentPlaceholder}
                      className="apple-input w-full rounded-2xl px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    {myExistingRating ? (
                      <button
                        type="button"
                        onClick={() => {
                          isRatingDirtyRef.current = false;
                          const resetScores: Record<string, number> = {};
                          for (const c of criteria) resetScores[c.id] = 4;
                          setScores(resetScores);
                          setComment('');
                          onDeleteRating(movie.id);
                        }}
                        className="text-xs font-medium text-white/50 hover:text-red-300 cursor-pointer"
                      >
                        {t.deleteRating}
                      </button>
                    ) : (
                      <span />
                    )}

                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A84FF] px-5 py-2 text-xs font-semibold text-white shadow-[0_6px_18px_rgba(10,132,255,0.38)] transition-colors hover:bg-[#2997FF] cursor-pointer"
                    >
                      {savedFeedback ? (
                        <>
                          <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                          <span>{t.ratingSaved}</span>
                        </>
                      ) : (
                        <span>{myExistingRating ? t.updateRating : t.saveRating}</span>
                      )}
                    </button>
                  </div>
                </form>
              </div>

              {/* Obsidian-style Similar Movies, Plot Connections & External Recommendations */}
              {allMovies.length > 1 && (
                <div ref={graphSectionRef}>
                  <SimilarityGraph
                    lang={lang}
                    centerMovieId={movie.id}
                    allMovies={allMovies}
                    categories={categories}
                    collections={collections}
                    ratings={allRatings}
                    criteria={criteria}
                    connections={connections}
                    smartScoresByMovieId={smartScoresByMovieId}
                    currentUserId={currentUser.id}
                    compact
                    onFocusMovie={(nextId) => {
                      if (onSelectMovie) {
                        onSelectMovie(nextId);
                        modalBodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    }}
                    onOpenMovieDetail={(nextMovie) => {
                      if (onSelectMovie) {
                        onSelectMovie(nextMovie.id);
                        modalBodyRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
                      }
                    }}
                    onToggleWatched={onToggleWatched}
                    onExpandFullGraph={(mid) => {
                      if (onOpenInGraph) {
                        onOpenInGraph(mid);
                        onClose();
                      }
                    }}
                    onSaveConnections={onSaveConnections}
                    onAddExternalAndLink={onAddExternalAndLink}
                  />
                </div>
              )}

              {/* Friends ratings & reviews */}
              <div>
                <h3 className="mb-3 text-sm font-semibold text-white">
                  {t.reviewsTitle(sortedRatings.length)}
                </h3>
                {sortedRatings.length > 0 ? (
                  <div className="apple-glass-subtle divide-y divide-white/[0.08] rounded-2xl">
                    {sortedRatings.map((rating) => {
                      const author = users.find((u) => u.id === rating.userId);
                      const weighted = computeSingleRatingWeightedScore(rating.scores, criteria);
                      const dateFormatted = new Date(rating.updatedAt).toLocaleDateString(
                        lang === 'ru' ? 'ru-RU' : 'en-US',
                        { day: 'numeric', month: 'short', year: 'numeric' }
                      );

                      return (
                        <div key={rating.id} className="p-4">
                          <div className="flex items-start justify-between gap-3">
                            <button
                              type="button"
                              onClick={() => {
                                if (onSelectMember && author) {
                                  onSelectMember(author.id, 'rated');
                                  onClose();
                                }
                              }}
                              className="flex items-center gap-2.5 text-left transition-opacity hover:opacity-85 cursor-pointer"
                            >
                              <UserAvatar user={author} size="lg" />
                              <div>
                                <div className="text-xs font-semibold text-white">
                                  {author?.name || 'Member'}
                                </div>
                                <div className="text-[11px] text-white/45">{dateFormatted}</div>
                              </div>
                            </button>

                            <div className="flex items-center gap-2 shrink-0">
                              {rating.medalOfHonour && (
                                <span className="inline-flex items-center gap-1 rounded-lg border border-[#FFD60A]/50 bg-[#FFD60A]/15 px-2 py-0.5 text-[11px] font-bold text-[#FFD60A]">
                                  <Award className="h-3 w-3 stroke-[2.4]" />
                                  <span>{t.medalTitle}</span>
                                </span>
                              )}
                              {weighted !== null && (
                                <div className="flex items-center gap-1 font-mono text-sm font-bold tabular-nums text-[#5AC8FA]">
                                  <Star className="h-3.5 w-3.5 fill-[#5AC8FA] text-[#5AC8FA]" />
                                  <span>{weighted.toFixed(2)}</span>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-white/55">
                            {criteria.map((c) => {
                              const val = rating.scores[c.id];
                              if (!val) return null;
                              return (
                                <span key={c.id}>
                                  {c.name}:{' '}
                                  <span className="font-mono font-semibold text-white/90">
                                    {val}
                                  </span>
                                </span>
                              );
                            })}
                          </div>

                          {rating.comment && (
                            <p className="mt-2.5 text-sm leading-relaxed text-white/80">
                              {rating.comment}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-white/[0.14] bg-white/[0.02] p-6 text-center text-xs text-white/50">
                    {t.noReviews}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
