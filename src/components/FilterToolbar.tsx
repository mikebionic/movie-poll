import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDownUp,
  Check,
  Film,
  Globe,
  GripVertical,
  LayoutGrid,
  Loader2,
  Plus,
  RotateCcw,
  Rows3,
  Search,
  Star,
  X,
} from 'lucide-react';
import { COPY } from '../lib/i18n';
import { DiscoveredMovie, discoverMoviesFromOpenDbs } from '../lib/movieDiscovery';
import {
  Criterion,
  Language,
  Movie,
  MovieCollection,
  MovieRating,
  SortOption,
  UserProfile,
  ViewMode,
} from '../types';

interface FilterToolbarProps {
  lang: Language;
  onLanguageChange: (lang: Language) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  sortOption: SortOption;
  onSortChange: (sort: SortOption) => void;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  criteria: Criterion[];
  users: UserProfile[];
  ratings: MovieRating[];
  selectedRaterUserId: string | null;
  onSelectRater: (userId: string | null) => void;
  existingMovies: Movie[];
  filteredCount: number;
  totalCount: number;
  activeCollection: MovieCollection | null;
  hasActiveFilters: boolean;
  onResetFilters: () => void;
  globalMean: number;
  onQuickSaveDiscovered: (item: DiscoveredMovie) => Promise<void> | void;
  onCustomizeDiscovered: (item: DiscoveredMovie) => void;
}

export const FilterToolbar: React.FC<FilterToolbarProps> = ({
  lang,
  onLanguageChange,
  searchQuery,
  onSearchChange,
  sortOption,
  onSortChange,
  viewMode,
  onViewModeChange,
  criteria,
  users,
  ratings,
  selectedRaterUserId,
  onSelectRater,
  existingMovies,
  filteredCount,
  totalCount,
  activeCollection,
  hasActiveFilters,
  onResetFilters,
  globalMean,
  onQuickSaveDiscovered,
  onCustomizeDiscovered,
}) => {
  const t = COPY[lang].toolbar;

  // Build list of members who have rated at least one movie
  const raterCounts: Record<string, number> = {};
  for (const r of ratings) {
    raterCounts[r.userId] = (raterCounts[r.userId] || 0) + 1;
  }
  const activeRaters = users
    .filter((u) => (raterCounts[u.id] || 0) > 0)
    .map((u) => ({ user: u, count: raterCounts[u.id] || 0 }))
    .sort((a, b) => b.count - a.count);

  const [discoveryOpen, setDiscoveryOpen] = useState(false);
  const [discovering, setDiscovering] = useState(false);
  const [discovered, setDiscovered] = useState<DiscoveredMovie[]>([]);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [justSavedIds, setJustSavedIds] = useState<Record<string, boolean>>({});
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const searchCounterRef = useRef(0);

  // Close Spotlight dropdown on outside click
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setDiscoveryOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  // Debounced live search across open public movie databases (Wikidata + EN/RU Wikipedia + TVMaze + optional TMDB)
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 2) {
      setDiscovered([]);
      setDiscovering(false);
      return;
    }

    const requestId = ++searchCounterRef.current;
    setDiscovering(true);

    const timer = window.setTimeout(async () => {
      try {
        const results = await discoverMoviesFromOpenDbs(trimmed);
        if (searchCounterRef.current === requestId) {
          setDiscovered(results);
        }
      } catch {
        if (searchCounterRef.current === requestId) {
          setDiscovered([]);
        }
      } finally {
        if (searchCounterRef.current === requestId) {
          setDiscovering(false);
        }
      }
    }, 380);

    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  const isAlreadyInClub = (item: DiscoveredMovie): boolean => {
    if (justSavedIds[item.id]) return true;
    const itemTitle = item.title.toLowerCase().trim();
    const itemRu = (item.titleRu || '').toLowerCase().trim();
    return existingMovies.some((m) => {
      if (item.imdbId && m.imdbId && item.imdbId === m.imdbId) return true;
      const mTitle = m.title.toLowerCase().trim();
      const mOrig = (m.originalTitle || '').toLowerCase().trim();
      const mRu = (m.titleRu || '').toLowerCase().trim();
      const titleMatch =
        mTitle === itemTitle ||
        mOrig === itemTitle ||
        (itemRu && (mRu === itemRu || mTitle === itemRu));
      if (!titleMatch) return false;
      if (item.year && m.year) return Math.abs(item.year - m.year) <= 1;
      return true;
    });
  };

  const handleQuickSave = async (item: DiscoveredMovie) => {
    setSavingId(item.id);
    try {
      await onQuickSaveDiscovered(item);
      setJustSavedIds((prev) => ({ ...prev, [item.id]: true }));
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Contextual title & segmented controls (Language EN/RU + View Mode) */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white text-balance">
            {activeCollection ? activeCollection.name : t.catalogTitle}
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-white/55">
            {activeCollection?.description && (
              <>
                <span>{activeCollection.description}</span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span className="font-mono tabular-nums text-white/75">
              {t.showing(filteredCount, totalCount)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{t.globalMean(globalMean)}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* English-first / Russian language segmented control */}
          <div
            className="apple-glass-subtle flex items-center gap-0.5 rounded-xl p-1"
            role="group"
            aria-label="Language"
          >
            <button
              type="button"
              onClick={() => onLanguageChange('en')}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                lang === 'en'
                  ? 'bg-white/[0.16] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
                  : 'text-white/55 hover:text-white/90'
              }`}
            >
              <span>EN</span>
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange('ru')}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                lang === 'ru'
                  ? 'bg-white/[0.16] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
                  : 'text-white/55 hover:text-white/90'
              }`}
            >
              <span>RU</span>
            </button>
          </div>

          {/* View mode segmented control */}
          <div className="apple-glass-subtle flex items-center gap-0.5 rounded-xl p-1">
            <button
              type="button"
              onClick={() => onViewModeChange('grid')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                viewMode === 'grid'
                  ? 'bg-white/[0.16] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
                  : 'text-white/55 hover:text-white/90'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>{t.grid}</span>
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('board')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                viewMode === 'board'
                  ? 'bg-white/[0.16] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]'
                  : 'text-white/55 hover:text-white/90'
              }`}
            >
              <Rows3 className="h-3.5 w-3.5" />
              <span>{t.grouped}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Controls row: Spotlight Search (Local + Open Movie Databases) + Sort + Reset */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1" ref={searchBoxRef}>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45" />
          <input
            type="text"
            value={searchQuery}
            onFocus={() => setDiscoveryOpen(true)}
            onChange={(e) => {
              onSearchChange(e.target.value);
              setDiscoveryOpen(true);
            }}
            placeholder={t.searchPlaceholder}
            className="apple-input h-11 w-full rounded-2xl pl-10 pr-10 text-sm"
          />
          {discovering ? (
            <Loader2 className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-[#5AC8FA]" />
          ) : (
            searchQuery && (
              <button
                type="button"
                onClick={() => {
                  onSearchChange('');
                  setDiscovered([]);
                  setDiscoveryOpen(false);
                }}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-white/50 hover:bg-white/[0.1] hover:text-white cursor-pointer"
                aria-label={t.clearSearch}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )
          )}

          {/* Live Open-Database Spotlight Popover */}
          {discoveryOpen && searchQuery.trim().length >= 2 && (
            <div className="apple-glass-sheet absolute left-0 right-0 top-[calc(100%+8px)] z-40 overflow-hidden rounded-2xl">
              <div className="flex items-center justify-between gap-2 border-b border-white/[0.1] px-4 py-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-white/85">
                  <Globe className="h-3.5 w-3.5 text-[#5AC8FA]" />
                  <span>{t.openDbTitle}</span>
                </div>
                <span className="hidden sm:inline text-[11px] text-white/45">{t.openDbHint}</span>
              </div>

              {discovering && discovered.length === 0 ? (
                <div className="flex items-center gap-2.5 px-4 py-6 text-xs text-white/60">
                  <Loader2 className="h-4 w-4 animate-spin text-[#5AC8FA]" />
                  <span>{t.openDbSearching}</span>
                </div>
              ) : discovered.length === 0 ? (
                <div className="px-4 py-5 text-xs text-white/55">{t.openDbEmpty}</div>
              ) : (
                <div className="max-h-[420px] divide-y divide-white/[0.08] overflow-y-auto">
                  {discovered.map((item) => {
                    const saved = isAlreadyInClub(item);
                    const isSaving = savingId === item.id;
                    const primaryTitle =
                      lang === 'ru' && item.titleRu ? item.titleRu : item.title;
                    const secondaryTitle =
                      lang === 'ru'
                        ? item.titleRu && item.title !== item.titleRu
                          ? item.title
                          : undefined
                        : item.titleRu;
                    const previewDesc =
                      lang === 'ru' && item.descriptionRu
                        ? item.descriptionRu
                        : item.description;

                    return (
                      <div
                        key={item.id}
                        className="flex items-start gap-3.5 px-4 py-3 transition-colors hover:bg-white/[0.05]"
                      >
                        <div className="h-16 w-11 shrink-0 overflow-hidden rounded-lg border border-white/[0.12] bg-white/[0.04]">
                          {item.posterUrl ? (
                            <img
                              src={item.posterUrl}
                              alt={primaryTitle}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-white/30">
                              <Film className="h-4 w-4" />
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                            <span className="text-sm font-semibold text-white truncate">
                              {primaryTitle}
                            </span>
                            {secondaryTitle && (
                              <span className="text-xs text-white/50 truncate">
                                {secondaryTitle}
                              </span>
                            )}
                          </div>

                          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-white/55">
                            {item.year && (
                              <span className="font-mono tabular-nums">{item.year}</span>
                            )}
                            {item.director && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-white/75">{item.director}</span>
                              </>
                            )}
                            {item.runtimeMinutes && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums">
                                  {item.runtimeMinutes}m
                                </span>
                              </>
                            )}
                            {item.externalRating && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1 font-mono tabular-nums text-[#5AC8FA]">
                                  <Star className="h-3 w-3 fill-[#5AC8FA] text-[#5AC8FA]" />
                                  {item.externalRating}
                                  {item.externalRatingSource ? ` ${item.externalRatingSource}` : ''}
                                </span>
                              </>
                            )}
                          </div>

                          {previewDesc && (
                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-white/50">
                              {previewDesc}
                            </p>
                          )}
                        </div>

                        <div className="flex shrink-0 flex-col sm:flex-row items-end sm:items-center gap-1.5 pt-0.5">
                          {saved ? (
                            <span className="inline-flex items-center gap-1 rounded-xl border border-[#30D158]/35 bg-[#30D158]/15 px-3 py-1.5 text-xs font-semibold text-[#30D158] whitespace-nowrap">
                              <Check className="h-3.5 w-3.5" />
                              <span>{t.openDbSaved}</span>
                            </span>
                          ) : (
                            <>
                              <button
                                type="button"
                                disabled={isSaving}
                                onClick={() => handleQuickSave(item)}
                                className="inline-flex items-center gap-1 rounded-xl bg-[#0A84FF] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#2997FF] disabled:opacity-60 cursor-pointer whitespace-nowrap"
                              >
                                {isSaving ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
                                )}
                                <span>{t.openDbSave}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setDiscoveryOpen(false);
                                  onCustomizeDiscovered(item);
                                }}
                                className="rounded-xl border border-white/[0.14] bg-white/[0.06] px-2.5 py-1.5 text-xs font-medium text-white/80 hover:bg-white/[0.12] hover:text-white cursor-pointer whitespace-nowrap"
                              >
                                {t.openDbCustomize}
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="relative flex items-center">
            <ArrowDownUp className="pointer-events-none absolute left-3.5 h-3.5 w-3.5 text-[#5AC8FA]" />
            <select
              value={sortOption}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              aria-label={t.sortLabel}
              className="apple-input h-11 appearance-none rounded-2xl pl-9 pr-9 text-xs font-semibold text-white/90 cursor-pointer"
            >
              <option value="smart_score" className="bg-[#0F1522]">
                {t.sortSmart}
              </option>
              <option value="imdb_desc" className="bg-[#0F1522]">
                {t.sortImdb}
              </option>
              {activeRaters.length > 0 && (
                <optgroup label={t.sortByMember} className="bg-[#0F1522]">
                  {activeRaters.map(({ user, count }) => (
                    <option key={user.id} value={`user:${user.id}`} className="bg-[#0F1522]">
                      {t.sortMemberPrefix} {user.name} ({count})
                    </option>
                  ))}
                </optgroup>
              )}
              <optgroup label={t.sortByCriterion} className="bg-[#0F1522]">
                {criteria.map((c) => (
                  <option key={c.id} value={`criterion:${c.id}`} className="bg-[#0F1522]">
                    {t.sortCriterionPrefix} {c.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label={t.sortActivity} className="bg-[#0F1522]">
                <option value="watched_count" className="bg-[#0F1522]">
                  {t.sortWatched}
                </option>
                <option value="votes_count" className="bg-[#0F1522]">
                  {t.sortVotes}
                </option>
                <option value="year_desc" className="bg-[#0F1522]">
                  {t.sortYear}
                </option>
                <option value="manual" className="bg-[#0F1522]">
                  {t.sortManual}
                </option>
              </optgroup>
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="apple-glass-subtle inline-flex h-11 items-center gap-1.5 rounded-2xl px-3.5 text-xs font-medium text-white/80 transition-colors hover:bg-white/[0.1] hover:text-white cursor-pointer whitespace-nowrap"
              title={t.resetFilters}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{t.resetFilters}</span>
            </button>
          )}
        </div>
      </div>

      {/* Member ratings quick-filter bar */}
      {activeRaters.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[11px] font-medium text-white/50">{t.filterByPerson}</span>
          <button
            type="button"
            onClick={() => onSelectRater(null)}
            className={`rounded-xl border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
              selectedRaterUserId === null
                ? 'border-[#0A84FF]/50 bg-[#0A84FF]/20 text-white'
                : 'border-white/[0.1] bg-white/[0.04] text-white/65 hover:bg-white/[0.09] hover:text-white'
            }`}
          >
            {t.allMembers}
          </button>
          {activeRaters.map(({ user, count }) => {
            const active = selectedRaterUserId === user.id;
            return (
              <button
                key={user.id}
                type="button"
                onClick={() => onSelectRater(active ? null : user.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'border-[#5AC8FA]/60 bg-[#0A84FF]/25 text-white'
                    : 'border-white/[0.1] bg-white/[0.04] text-white/75 hover:border-white/25 hover:bg-white/[0.09] hover:text-white'
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: user.color }}
                />
                <span>{user.name}</span>
                <span className="font-mono text-[10px] text-white/50 tabular-nums">{count}</span>
              </button>
            );
          })}
        </div>
      )}

      {sortOption === 'manual' && (
        <div className="apple-glass-subtle flex items-center gap-2 rounded-2xl border-[#0A84FF]/30 px-4 py-2.5 text-xs text-white/80">
          <GripVertical className="h-4 w-4 shrink-0 text-[#5AC8FA]" />
          <span>{t.manualHint}</span>
        </div>
      )}
    </div>
  );
};
