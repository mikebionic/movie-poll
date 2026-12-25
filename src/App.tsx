/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Database,
  ExternalLink,
  Film,
  LayoutGrid,
  Loader2,
  Plus,
  RefreshCw,
  Rows3,
  SlidersHorizontal,
  Upload,
  X,
} from 'lucide-react';
import schemaSql from '../supabase_schema.sql?raw';
import { AddMovieModal } from './components/AddMovieModal';
import { AuthModal } from './components/AuthModal';
import { CriteriaManager } from './components/CriteriaManager';
import { FilterToolbar } from './components/FilterToolbar';
import { Header } from './components/Header';
import { MovieCard } from './components/MovieCard';
import { MovieDetailModal } from './components/MovieDetailModal';
import { Sidebar } from './components/Sidebar';
import { COPY } from './lib/i18n';
import { DiscoveredMovie } from './lib/movieDiscovery';
import { useCinemaStore } from './store/useCinemaStore';
import {
  ActiveTab,
  Language,
  Movie,
  MovieRating,
  SortOption,
  ViewMode,
  WatchFilter,
} from './types';
import {
  computeAllSmartScores,
  computeSingleRatingWeightedScore,
} from './utils/smartScore';

const LANG_STORAGE_KEY = 'cinemapoll_lang_v1';

export default function App() {
  const {
    state,
    currentUser,
    setCurrentUserId,
    loading,
    seedingCloud,
    authError,
    dbError,
    schemaNotReady,
    cloudWriteNeedsAuth,
    dismissCloudWriteNeedsAuth,
    isSupabaseConfigured,
    usingSupabase,
    localPreviewMode,
    supabaseAuthenticated,
    exitLocalPreview,
    refreshSupabaseData,
    seedStarterCatalogToSupabase,
    signInAnonymously,
    signInWithGoogle,
    updateDisplayName,
    signInWithEmail,
    signUpWithEmail,
    signOut,
    toggleWatched,
    saveRating,
    deleteRating,
    addMovie,
    updateMovie,
    deleteMovie,
    reorderMovies,
    addCategory,
    deleteCategory,
    addCollection,
    deleteCollection,
    toggleMovieInCollection,
    addCriterion,
    updateCriterion,
    deleteCriterion,
    resetCriteriaToDefault,
    resetDemoData,
  } = useCinemaStore();

  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'ru' || saved === 'en') return saved;
    } catch {
      // ignore storage errors
    }
    return 'en';
  });

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  const t = COPY[lang];

  const [activeTab, setActiveTab] = useState<ActiveTab>('catalog');
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);
  const [selectedCollectionId, setSelectedCollectionId] = useState<string | null>(null);
  const [watchFilter, setWatchFilter] = useState<WatchFilter>('all');
  const [selectedRaterUserId, setSelectedRaterUserId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState<SortOption>('smart_score');
  const [collapsedCategories, setCollapsedCategories] = useState<Record<string, boolean>>({});

  // Modals & drawers
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [prefillDiscovered, setPrefillDiscovered] = useState<DiscoveredMovie | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [schemaBannerDismissed, setSchemaBannerDismissed] = useState(false);
  const [sqlCopied, setSqlCopied] = useState(false);
  const [activeMovieState, setActiveMovieState] = useState<{
    movieId: string;
    focusRating: boolean;
  } | null>(null);

  const handleCopySchemaSql = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(schemaSql);
      setSqlCopied(true);
      window.setTimeout(() => setSqlCopied(false), 2600);
    } catch {
      // fallback if clipboard blocked in iframe
      const textarea = document.createElement('textarea');
      textarea.value = schemaSql;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setSqlCopied(true);
      window.setTimeout(() => setSqlCopied(false), 2600);
    }
  }, []);

  // Drag-and-Drop state
  const [draggedMovieId, setDraggedMovieId] = useState<string | null>(null);
  const [dragOverMovieId, setDragOverMovieId] = useState<string | null>(null);

  const viewMode: ViewMode = activeTab === 'board' ? 'board' : 'grid';

  const handleViewModeChange = (mode: ViewMode) => {
    setActiveTab(mode === 'board' ? 'board' : 'catalog');
  };

  // Compute Bayesian SmartScores across the entire catalog
  const { byMovieId: smartScoresByMovieId, globalMean } = useMemo(
    () => computeAllSmartScores(state.movies, state.ratings, state.criteria),
    [state.movies, state.ratings, state.criteria]
  );

  // Group all ratings by movieId for O(1) lookup on cards & sorting
  const ratingsByMovieId = useMemo(() => {
    const map: Record<string, MovieRating[]> = {};
    for (const r of state.ratings) {
      if (!map[r.movieId]) map[r.movieId] = [];
      map[r.movieId].push(r);
    }
    return map;
  }, [state.ratings]);

  // Map current user's ratings by movieId for O(1) lookup
  const currentUserRatingsByMovie = useMemo(() => {
    const map: Record<string, MovieRating> = {};
    for (const r of state.ratings) {
      if (r.userId === currentUser.id) {
        map[r.movieId] = r;
      }
    }
    return map;
  }, [state.ratings, currentUser.id]);

  // Precompute weighted score per (userId, movieId) for member-rating sorting
  const memberWeightedScoreMap = useMemo(() => {
    const map: Record<string, Record<string, number>> = {};
    for (const r of state.ratings) {
      const score = computeSingleRatingWeightedScore(r.scores, state.criteria);
      if (score !== null) {
        if (!map[r.userId]) map[r.userId] = {};
        map[r.userId][r.movieId] = score;
      }
    }
    return map;
  }, [state.ratings, state.criteria]);

  const parseExternalRating = (val?: string): number => {
    if (!val) return -1;
    const match = val.match(/(\d+(?:\.\d+)?)/);
    return match ? parseFloat(match[1]) : -1;
  };

  // Comparator applied AFTER filtering & inside each category section
  const sortMoviesList = useCallback(
    (list: Movie[]): Movie[] => {
      const copy = [...list];
      copy.sort((a, b) => {
        const bdA = smartScoresByMovieId[a.id];
        const bdB = smartScoresByMovieId[b.id];

        if (sortOption === 'manual') {
          return a.manualOrder - b.manualOrder;
        }
        if (sortOption === 'imdb_desc') {
          const rA = parseExternalRating(a.externalRating);
          const rB = parseExternalRating(b.externalRating);
          if (rB !== rA) return rB - rA;
          return (bdB?.smartScore ?? -1) - (bdA?.smartScore ?? -1);
        }
        if (sortOption === 'smart_score') {
          const sA = bdA?.smartScore ?? -1;
          const sB = bdB?.smartScore ?? -1;
          if (sB !== sA) return sB - sA;
          const rA = parseExternalRating(a.externalRating);
          const rB = parseExternalRating(b.externalRating);
          if (rB !== rA) return rB - rA;
          return (bdB?.voteCount ?? 0) - (bdA?.voteCount ?? 0);
        }
        if (sortOption === 'watched_count') {
          if (b.watchedBy.length !== a.watchedBy.length) {
            return b.watchedBy.length - a.watchedBy.length;
          }
          return (bdB?.smartScore ?? -1) - (bdA?.smartScore ?? -1);
        }
        if (sortOption === 'votes_count') {
          const vA = bdA?.voteCount ?? 0;
          const vB = bdB?.voteCount ?? 0;
          if (vB !== vA) return vB - vA;
          return (bdB?.smartScore ?? -1) - (bdA?.smartScore ?? -1);
        }
        if (sortOption === 'year_desc') {
          return (b.year ?? 0) - (a.year ?? 0);
        }
        if (sortOption.startsWith('criterion:')) {
          const critId = sortOption.slice('criterion:'.length);
          const cA = bdA?.criteriaAverages[critId] ?? -1;
          const cB = bdB?.criteriaAverages[critId] ?? -1;
          if (cB !== cA) return cB - cA;
          return (bdB?.smartScore ?? -1) - (bdA?.smartScore ?? -1);
        }
        if (sortOption.startsWith('user:')) {
          const targetUid = sortOption.slice('user:'.length);
          const uA = memberWeightedScoreMap[targetUid]?.[a.id] ?? -1;
          const uB = memberWeightedScoreMap[targetUid]?.[b.id] ?? -1;
          if (uB !== uA) return uB - uA;
          return (bdB?.smartScore ?? -1) - (bdA?.smartScore ?? -1);
        }
        return 0;
      });
      return copy;
    },
    [smartScoresByMovieId, sortOption, memberWeightedScoreMap]
  );

  const activeCollection = useMemo(
    () => state.collections.find((c) => c.id === selectedCollectionId) || null,
    [state.collections, selectedCollectionId]
  );

  // Filter movies by collection, categories, watch status, and bilingual search query
  const filteredMovies = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const collectionSet = activeCollection ? new Set(activeCollection.movieIds) : null;
    const allUserIds = state.users.map((u) => u.id);

    const matching = state.movies.filter((movie) => {
      if (collectionSet && !collectionSet.has(movie.id)) {
        return false;
      }

      if (selectedCategoryIds.length > 0) {
        const hasAnySelected = selectedCategoryIds.some((cid) =>
          movie.categoryIds.includes(cid)
        );
        if (!hasAnySelected) return false;
      }

      if (watchFilter === 'unwatched_by_me' && movie.watchedBy.includes(currentUser.id)) {
        return false;
      }
      if (watchFilter === 'unwatched_by_all' && movie.watchedBy.length > 0) {
        return false;
      }
      if (
        watchFilter === 'watched_by_all' &&
        (allUserIds.length === 0 || !allUserIds.every((uid) => movie.watchedBy.includes(uid)))
      ) {
        return false;
      }

      if (selectedRaterUserId) {
        const hasRated = memberWeightedScoreMap[selectedRaterUserId]?.[movie.id] !== undefined;
        if (!hasRated) return false;
      }

      if (query) {
        const haystack = [
          movie.title,
          movie.titleRu || '',
          movie.originalTitle || '',
          movie.director || '',
          movie.description,
          movie.descriptionRu || '',
          movie.note || '',
          movie.year ? String(movie.year) : '',
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });

    return sortMoviesList(matching);
  }, [
    state.movies,
    state.users,
    activeCollection,
    selectedCategoryIds,
    selectedRaterUserId,
    memberWeightedScoreMap,
    watchFilter,
    currentUser.id,
    searchQuery,
    sortMoviesList,
  ]);

  const categorySections = useMemo(() => {
    const visibleCategories =
      selectedCategoryIds.length > 0
        ? state.categories.filter((c) => selectedCategoryIds.includes(c.id))
        : state.categories;

    const sections = visibleCategories
      .map((category) => {
        const inCategory = filteredMovies.filter((m) => m.categoryIds.includes(category.id));
        return {
          id: category.id,
          name: category.name,
          color: category.color,
          movies: sortMoviesList(inCategory),
        };
      })
      .filter((sec) => sec.movies.length > 0);

    if (selectedCategoryIds.length === 0) {
      const uncategorized = filteredMovies.filter((m) => m.categoryIds.length === 0);
      if (uncategorized.length > 0) {
        sections.push({
          id: '__uncategorized__',
          name: t.app.uncategorized,
          color: '#8E8E93',
          movies: sortMoviesList(uncategorized),
        });
      }
    }

    return sections;
  }, [state.categories, selectedCategoryIds, filteredMovies, sortMoviesList, t.app.uncategorized]);

  const handleToggleCategory = (categoryId: string) => {
    setSelectedCategoryIds((prev) =>
      prev.includes(categoryId) ? prev.filter((id) => id !== categoryId) : [...prev, categoryId]
    );
  };

  const handleSelectRater = useCallback((userId: string | null) => {
    setSelectedRaterUserId(userId);
    if (userId) {
      setSortOption(`user:${userId}`);
    } else {
      setSortOption((prev) => (prev.startsWith('user:') ? 'smart_score' : prev));
    }
  }, []);

  const handleSortChange = useCallback((nextSort: SortOption) => {
    setSortOption(nextSort);
    if (nextSort.startsWith('user:')) {
      setSelectedRaterUserId(nextSort.slice('user:'.length));
    }
  }, []);

  const handleResetFilters = () => {
    setSelectedCategoryIds([]);
    setSelectedCollectionId(null);
    setSelectedRaterUserId(null);
    setWatchFilter('all');
    setSearchQuery('');
    setSortOption((prev) => (prev.startsWith('user:') ? 'smart_score' : prev));
  };

  const hasActiveFilters =
    selectedCategoryIds.length > 0 ||
    selectedCollectionId !== null ||
    selectedRaterUserId !== null ||
    watchFilter !== 'all' ||
    searchQuery.trim().length > 0;

  // Save a discovered open-database movie directly to Supabase / local store
  const handleQuickSaveDiscovered = useCallback(
    async (item: DiscoveredMovie) => {
      await addMovie({
        title: item.title,
        titleRu: item.titleRu,
        originalTitle: item.originalTitle || item.title,
        year: item.year,
        runtimeMinutes: item.runtimeMinutes,
        director: item.director,
        externalRating: item.externalRating,
        externalRatingSource: item.externalRatingSource,
        imdbId: item.imdbId,
        genres: item.genres,
        posterUrl: item.posterUrl,
        description: item.description,
        descriptionRu: item.descriptionRu,
        externalUrl: item.externalUrl,
        mediaType: item.mediaType,
        categoryIds: selectedCategoryIds,
        collectionIds: selectedCollectionId ? [selectedCollectionId] : [],
      });
    },
    [addMovie, selectedCategoryIds, selectedCollectionId]
  );

  const handleCustomizeDiscovered = useCallback((item: DiscoveredMovie) => {
    setPrefillDiscovered(item);
    setAddModalOpen(true);
  }, []);

  // Drag & Drop handlers
  const handleDragStart = (movieId: string) => {
    setDraggedMovieId(movieId);
  };

  const handleDragOver = (e: React.DragEvent, movieId: string) => {
    e.preventDefault();
    if (draggedMovieId && draggedMovieId !== movieId) {
      setDragOverMovieId(movieId);
    }
  };

  const handleDrop = (targetMovieId: string) => {
    if (draggedMovieId && draggedMovieId !== targetMovieId) {
      reorderMovies(draggedMovieId, targetMovieId);
      if (sortOption !== 'manual') {
        setSortOption('manual');
      }
    }
    setDraggedMovieId(null);
    setDragOverMovieId(null);
  };

  const handleDragEnd = () => {
    setDraggedMovieId(null);
    setDragOverMovieId(null);
  };

  const activeMovie = useMemo(
    () =>
      activeMovieState
        ? state.movies.find((m) => m.id === activeMovieState.movieId) || null
        : null,
    [activeMovieState, state.movies]
  );

  const ratedMoviesCount = useMemo(
    () => Object.values(smartScoresByMovieId).filter((b) => b.voteCount > 0).length,
    [smartScoresByMovieId]
  );

  const renderMovieCard = (movie: Movie) => (
    <MovieCard
      key={movie.id}
      lang={lang}
      movie={movie}
      categories={state.categories}
      criteria={state.criteria}
      users={state.users}
      currentUserId={currentUser.id}
      breakdown={
        smartScoresByMovieId[movie.id] || {
          movieId: movie.id,
          smartScore: null,
          rawAverage: null,
          voteCount: 0,
          globalMean,
          minVotesThreshold: 3,
          criteriaAverages: {},
        }
      }
      movieRatings={ratingsByMovieId[movie.id] || []}
      userRating={currentUserRatingsByMovie[movie.id]}
      selectedRaterUserId={selectedRaterUserId}
      isManualSort={sortOption === 'manual'}
      isDragging={draggedMovieId === movie.id}
      isDragOver={dragOverMovieId === movie.id}
      onOpenDetail={(m, focusRating) =>
        setActiveMovieState({ movieId: m.id, focusRating: Boolean(focusRating) })
      }
      onToggleWatched={toggleWatched}
      onCategoryClick={(catId) => {
        if (!selectedCategoryIds.includes(catId)) {
          setSelectedCategoryIds((prev) => [...prev, catId]);
        }
        if (activeTab === 'criteria') setActiveTab('catalog');
      }}
      onSelectRater={(uid) => handleSelectRater(selectedRaterUserId === uid ? null : uid)}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onDragEnd={handleDragEnd}
    />
  );

  return (
    <div className="min-h-screen text-white flex flex-col">
      <Header
        lang={lang}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        users={state.users}
        currentUser={currentUser}
        onSelectUser={setCurrentUserId}
        onUpdateDisplayName={updateDisplayName}
        isSupabaseConfigured={isSupabaseConfigured && !localPreviewMode}
        supabaseAuthenticated={supabaseAuthenticated}
        onOpenAuthModal={() => setAuthModalOpen(true)}
        onSignOut={signOut}
        onOpenAddMovie={() => {
          setPrefillDiscovered(null);
          setAddModalOpen(true);
        }}
        onToggleMobileSidebar={() => setMobileSidebarOpen(true)}
        onExitLocalPreview={
          isSupabaseConfigured && localPreviewMode ? exitLocalPreview : undefined
        }
      />

      {/* Mobile compact navigation strip */}
      <div className="flex items-center justify-around border-b border-white/[0.08] bg-white/[0.03] px-2 py-1.5 backdrop-blur-xl md:hidden">
        {(
          [
            { id: 'catalog', label: t.nav.catalog, icon: LayoutGrid },
            { id: 'board', label: t.nav.board, icon: Rows3 },
            { id: 'criteria', label: t.nav.criteria, icon: SlidersHorizontal },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                active ? 'bg-[#0A84FF]/25 text-white' : 'text-white/55'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Main layout */}
      <div className="mx-auto flex w-full max-w-[1600px] flex-1">
        {activeTab !== 'criteria' && (
          <Sidebar
            lang={lang}
            categories={state.categories}
            collections={state.collections}
            movies={state.movies}
            users={state.users}
            currentUserId={currentUser.id}
            selectedCategoryIds={selectedCategoryIds}
            onToggleCategory={handleToggleCategory}
            onClearCategories={() => setSelectedCategoryIds([])}
            selectedCollectionId={selectedCollectionId}
            onSelectCollection={setSelectedCollectionId}
            watchFilter={watchFilter}
            onSelectWatchFilter={setWatchFilter}
            onAddCategory={addCategory}
            onDeleteCategory={deleteCategory}
            onAddCollection={addCollection}
            onDeleteCollection={deleteCollection}
            mobileOpen={mobileSidebarOpen}
            onCloseMobile={() => setMobileSidebarOpen(false)}
          />
        )}

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {dbError && (
            <div className="apple-glass mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-red-400/35 bg-red-500/12 px-4 py-3 text-xs text-red-100">
              <span>
                {t.app.syncError} {dbError}
              </span>
              <button
                type="button"
                onClick={refreshSupabaseData}
                className="rounded-xl border border-red-300/30 px-3 py-1 font-semibold text-white hover:bg-red-500/20 cursor-pointer"
              >
                {t.app.retry}
              </button>
            </div>
          )}

          {schemaNotReady && !schemaBannerDismissed && !loading && (
            <div className="apple-glass mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-[#5AC8FA]/25 bg-[#0A84FF]/[0.08] px-4 py-2.5 text-xs text-white/85">
              <div className="flex items-center gap-2.5 min-w-0">
                <Database className="h-4 w-4 shrink-0 text-[#5AC8FA]" />
                <span className="leading-snug">{t.app.localReadyBanner}</span>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopySchemaSql}
                  className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1 font-semibold transition-colors cursor-pointer ${
                    sqlCopied
                      ? 'border-[#30D158]/50 bg-[#30D158]/20 text-[#98F5B1]'
                      : 'border-[#5AC8FA]/40 bg-[#0A84FF]/25 text-white hover:bg-[#0A84FF]/40'
                  }`}
                >
                  {sqlCopied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  <span>{sqlCopied ? t.app.sqlCopied : t.app.copySql}</span>
                </button>
                <a
                  href="https://supabase.com/dashboard/project/cukjfhwucrkctalwiaxi/sql/new"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl border border-white/[0.16] bg-white/[0.08] px-2.5 py-1 font-semibold text-white hover:bg-white/[0.15]"
                >
                  <span>SQL Editor</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
                <button
                  type="button"
                  onClick={refreshSupabaseData}
                  className="inline-flex items-center gap-1 rounded-xl border border-white/[0.14] bg-white/[0.06] px-2.5 py-1 font-semibold text-white/85 hover:bg-white/[0.12] cursor-pointer"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>{t.app.retry}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSchemaBannerDismissed(true)}
                  aria-label={t.app.dismiss}
                  className="rounded-lg p-1 text-white/55 hover:bg-white/[0.08] hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {cloudWriteNeedsAuth && !supabaseAuthenticated && usingSupabase && (
            <div className="apple-glass mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-amber-300/25 bg-amber-400/[0.08] px-4 py-2.5 text-xs text-amber-50">
              <span className="leading-snug">{t.app.syncNeedsSignInBanner}</span>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className="rounded-xl bg-[#0A84FF] px-3 py-1 font-semibold text-white hover:bg-[#2997FF] cursor-pointer"
                >
                  {t.header.signIn}
                </button>
                <button
                  type="button"
                  onClick={dismissCloudWriteNeedsAuth}
                  aria-label={t.app.dismiss}
                  className="rounded-lg p-1 text-white/60 hover:bg-white/[0.08] hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
              {Array.from({ length: 10 }).map((_, idx) => (
                <div
                  key={idx}
                  className="apple-glass overflow-hidden rounded-2xl animate-pulse"
                >
                  <div className="aspect-[2/3] w-full bg-white/[0.04]" />
                  <div className="space-y-2.5 p-3.5">
                    <div className="h-4 w-3/4 rounded bg-white/[0.08]" />
                    <div className="h-3 w-1/2 rounded bg-white/[0.05]" />
                    <div className="h-8 w-full rounded-xl bg-white/[0.05]" />
                  </div>
                </div>
              ))}
            </div>
          ) : activeTab === 'criteria' ? (
            <CriteriaManager
              lang={lang}
              criteria={state.criteria}
              globalMean={globalMean}
              ratedMoviesCount={ratedMoviesCount}
              totalVotesCount={state.ratings.length}
              isSupabaseConfigured={usingSupabase}
              onAddCriterion={addCriterion}
              onUpdateCriterion={updateCriterion}
              onDeleteCriterion={deleteCriterion}
              onResetCriteria={resetCriteriaToDefault}
              onResetDemoData={resetDemoData}
            />
          ) : (
            <div className="space-y-6">
              <FilterToolbar
                lang={lang}
                onLanguageChange={setLang}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                sortOption={sortOption}
                onSortChange={handleSortChange}
                viewMode={viewMode}
                onViewModeChange={handleViewModeChange}
                criteria={state.criteria}
                users={state.users}
                ratings={state.ratings}
                selectedRaterUserId={selectedRaterUserId}
                onSelectRater={handleSelectRater}
                existingMovies={state.movies}
                filteredCount={filteredMovies.length}
                totalCount={state.movies.length}
                activeCollection={activeCollection}
                hasActiveFilters={hasActiveFilters}
                onResetFilters={handleResetFilters}
                globalMean={globalMean}
                onQuickSaveDiscovered={handleQuickSaveDiscovered}
                onCustomizeDiscovered={handleCustomizeDiscovered}
              />

              {/* Empty state */}
              {filteredMovies.length === 0 ? (
                <div className="apple-glass flex flex-col items-center justify-center rounded-3xl border-dashed px-6 py-16 text-center">
                  <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.08] text-white/60">
                    <Film className="h-6 w-6" />
                  </span>
                  <h2 className="text-base font-bold text-white">
                    {state.movies.length === 0 && usingSupabase
                      ? t.app.emptyCloudTitle
                      : t.app.emptyFilterTitle}
                  </h2>
                  <p className="mt-1.5 max-w-md text-xs leading-relaxed text-white/55">
                    {state.movies.length === 0 && usingSupabase
                      ? t.app.emptyCloudDesc
                      : t.app.emptyFilterDesc}
                  </p>
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                    {state.movies.length === 0 && usingSupabase && (
                      <button
                        type="button"
                        disabled={seedingCloud}
                        onClick={async () => {
                          const ok = await seedStarterCatalogToSupabase();
                          if (!ok) setAuthModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-2xl bg-[#0A84FF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2997FF] disabled:opacity-60 cursor-pointer"
                      >
                        {seedingCloud ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Upload className="h-3.5 w-3.5" />
                        )}
                        <span>{seedingCloud ? t.app.seeding : t.app.seedStarter}</span>
                      </button>
                    )}
                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="rounded-2xl border border-white/[0.14] bg-white/[0.05] px-4 py-2 text-xs font-semibold text-white/85 hover:bg-white/[0.1] cursor-pointer"
                      >
                        {t.toolbar.resetFilters}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setPrefillDiscovered(null);
                        setAddModalOpen(true);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-semibold cursor-pointer ${
                        state.movies.length === 0 && usingSupabase
                          ? 'border border-white/[0.14] bg-white/[0.05] text-white/85 hover:bg-white/[0.1]'
                          : 'bg-[#0A84FF] text-white hover:bg-[#2997FF]'
                      }`}
                    >
                      <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
                      <span>{t.header.addMovie}</span>
                    </button>
                  </div>
                </div>
              ) : viewMode === 'grid' ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
                  {filteredMovies.map((movie) => renderMovieCard(movie))}
                </div>
              ) : (
                <div className="space-y-8">
                  {categorySections.map((section) => {
                    const collapsed = Boolean(collapsedCategories[section.id]);
                    return (
                      <section
                        key={section.id}
                        className="border-t border-white/[0.09] pt-6 first:border-t-0 first:pt-0"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setCollapsedCategories((prev) => ({
                              ...prev,
                              [section.id]: !prev[section.id],
                            }))
                          }
                          className="mb-4 flex w-full items-center justify-between text-left group cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5">
                            {collapsed ? (
                              <ChevronRight className="h-4 w-4 text-white/45 group-hover:text-white" />
                            ) : (
                              <ChevronDown className="h-4 w-4 text-white/45 group-hover:text-white" />
                            )}
                            <span
                              className="h-2.5 w-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: section.color }}
                            />
                            <h2 className="text-base font-bold tracking-tight text-white">
                              {section.name}
                            </h2>
                            <span className="font-mono text-xs tabular-nums text-white/45">
                              {section.movies.length}
                            </span>
                          </div>
                        </button>

                        {!collapsed && (
                          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
                            {section.movies.map((movie) => renderMovieCard(movie))}
                          </div>
                        )}
                      </section>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Movie Detail & Rating Modal */}
      {activeMovie && (
        <MovieDetailModal
          lang={lang}
          movie={activeMovie}
          categories={state.categories}
          collections={state.collections}
          criteria={state.criteria}
          users={state.users}
          currentUser={currentUser}
          ratings={state.ratings.filter((r) => r.movieId === activeMovie.id)}
          breakdown={
            smartScoresByMovieId[activeMovie.id] || {
              movieId: activeMovie.id,
              smartScore: null,
              rawAverage: null,
              voteCount: 0,
              globalMean,
              minVotesThreshold: 3,
              criteriaAverages: {},
            }
          }
          initialFocusRating={activeMovieState?.focusRating}
          onClose={() => setActiveMovieState(null)}
          onToggleWatched={toggleWatched}
          onSaveRating={saveRating}
          onDeleteRating={deleteRating}
          onUpdateMovie={updateMovie}
          onDeleteMovie={deleteMovie}
          onToggleMovieInCollection={toggleMovieInCollection}
        />
      )}

      {/* Add Movie Modal */}
      {addModalOpen && (
        <AddMovieModal
          lang={lang}
          categories={state.categories}
          collections={state.collections}
          initialDiscovered={prefillDiscovered}
          onClose={() => {
            setAddModalOpen(false);
            setPrefillDiscovered(null);
          }}
          onAddMovie={addMovie}
        />
      )}

      {/* Supabase Auth Modal */}
      {authModalOpen && (
        <AuthModal
          lang={lang}
          onLanguageChange={setLang}
          authError={authError}
          onClose={() => setAuthModalOpen(false)}
          onSignInAnonymously={signInAnonymously}
          onSignInWithGoogle={signInWithGoogle}
          onSignIn={signInWithEmail}
          onSignUp={signUpWithEmail}
        />
      )}
    </div>
  );
}
