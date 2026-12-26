/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Database,
  ExternalLink,
  Film,
  GitFork,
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
import { SimilarityGraph } from './components/SimilarityGraph';
import { COPY, getMovieDisplayText } from './lib/i18n';
import {
  discoverStorylineConnections,
  enrichExternalSuggestion,
  ExternalPlotSuggestion,
} from './lib/movieConnectionsApi';
import { DiscoveredMovie } from './lib/movieDiscovery';
import {
  parseMovieIdFromLocation,
  syncDocumentMovieMeta,
  syncUrlWithMovieId,
} from './lib/shareMovie';
import { NewMoviePayload, useCinemaStore } from './store/useCinemaStore';
import {
  ActiveTab,
  Language,
  MemberListMode,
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
    isAdmin,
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
    setUserAdmin,
    signInWithEmail,
    signUpWithEmail,
    signOut,
    toggleWatched,
    saveRating,
    toggleMedalOfHonour,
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
    saveMovieConnections,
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
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [memberListMode, setMemberListMode] = useState<MemberListMode>('top10');
  const [graphFocusMovieId, setGraphFocusMovieId] = useState<string | null>(null);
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
    focusConnections?: boolean;
  } | null>(null);
  const [pendingDeepLinkMovieId, setPendingDeepLinkMovieId] = useState<string | null>(() =>
    parseMovieIdFromLocation()
  );

  // Preserve exact catalog scroll position across MovieDetailModal open/rating/close
  const savedScrollYRef = useRef<number | null>(null);
  const wasModalOpenRef = useRef(false);

  const handleOpenMovieDetail = useCallback(
    (movie: Movie, focusRating = false, focusConnections = false) => {
      if (!wasModalOpenRef.current) {
        savedScrollYRef.current = window.scrollY;
      }
      setActiveMovieState({ movieId: movie.id, focusRating, focusConnections });
    },
    []
  );

  const handleCloseMovieDetail = useCallback(() => {
    setActiveMovieState(null);
  }, []);

  useEffect(() => {
    const isOpen = activeMovieState !== null;
    if (isOpen) {
      wasModalOpenRef.current = true;
      document.body.style.overflow = 'hidden';
      return;
    }

    if (wasModalOpenRef.current) {
      wasModalOpenRef.current = false;
      document.body.style.overflow = '';
      const restoreY = savedScrollYRef.current;
      savedScrollYRef.current = null;
      if (restoreY !== null) {
        window.requestAnimationFrame(() => {
          window.scrollTo({ top: restoreY, behavior: 'instant' as ScrollBehavior });
        });
      }
    }
  }, [activeMovieState]);

  useEffect(() => {
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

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

  const viewMode: ViewMode =
    activeTab === 'board' ? 'board' : activeTab === 'graph' ? 'graph' : 'grid';

  const handleViewModeChange = (mode: ViewMode) => {
    setActiveTab(mode === 'board' ? 'board' : mode === 'graph' ? 'graph' : 'catalog');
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

  // Precompute weighted score & Medal of Honour maps for sorting/filtering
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

  const { medalCountByMovie, memberMedalSetMap } = useMemo(() => {
    const counts: Record<string, number> = {};
    const byUser: Record<string, Set<string>> = {};
    for (const r of state.ratings) {
      if (r.medalOfHonour) {
        counts[r.movieId] = (counts[r.movieId] || 0) + 1;
        if (!byUser[r.userId]) byUser[r.userId] = new Set();
        byUser[r.userId].add(r.movieId);
      }
    }
    return { medalCountByMovie: counts, memberMedalSetMap: byUser };
  }, [state.ratings]);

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
        if (sortOption === 'medals_desc') {
          const mA = medalCountByMovie[a.id] ?? 0;
          const mB = medalCountByMovie[b.id] ?? 0;
          if (mB !== mA) return mB - mA;
          const sA = bdA?.smartScore ?? -1;
          const sB = bdB?.smartScore ?? -1;
          if (sB !== sA) return sB - sA;
          return parseExternalRating(b.externalRating) - parseExternalRating(a.externalRating);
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
          const mA = medalCountByMovie[a.id] ?? 0;
          const mB = medalCountByMovie[b.id] ?? 0;
          if (mB !== mA) return mB - mA;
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
          const medA = memberMedalSetMap[targetUid]?.has(a.id) ? 1 : 0;
          const medB = memberMedalSetMap[targetUid]?.has(b.id) ? 1 : 0;
          const uA = memberWeightedScoreMap[targetUid]?.[a.id] ?? -1;
          const uB = memberWeightedScoreMap[targetUid]?.[b.id] ?? -1;
          if (uB !== uA) return uB - uA;
          if (medB !== medA) return medB - medA;
          return (bdB?.smartScore ?? -1) - (bdA?.smartScore ?? -1);
        }
        return 0;
      });
      return copy;
    },
    [smartScoresByMovieId, sortOption, memberWeightedScoreMap, medalCountByMovie, memberMedalSetMap]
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

      if (selectedMemberId) {
        const memberScore = memberWeightedScoreMap[selectedMemberId]?.[movie.id];
        const hasMemberMedal = Boolean(memberMedalSetMap[selectedMemberId]?.has(movie.id));
        if (memberListMode === 'top10') {
          if (memberScore === undefined && !hasMemberMedal) return false;
        } else if (memberListMode === 'honoured') {
          if (!hasMemberMedal) return false;
        } else if (memberListMode === 'rated') {
          if (memberScore === undefined) return false;
        } else if (memberListMode === 'watched') {
          if (!movie.watchedBy.includes(selectedMemberId)) return false;
        } else if (memberListMode === 'recommended') {
          const isRecommended =
            movie.addedByUserId === selectedMemberId ||
            hasMemberMedal ||
            (memberScore !== undefined && memberScore >= 4.5);
          if (!isRecommended) return false;
        }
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

    if (selectedMemberId && memberListMode === 'top10') {
      const topRanked = [...matching].sort((a, b) => {
        const medA = memberMedalSetMap[selectedMemberId]?.has(a.id) ? 1 : 0;
        const medB = memberMedalSetMap[selectedMemberId]?.has(b.id) ? 1 : 0;
        const uA = memberWeightedScoreMap[selectedMemberId]?.[a.id] ?? (medA ? 5 : -1);
        const uB = memberWeightedScoreMap[selectedMemberId]?.[b.id] ?? (medB ? 5 : -1);
        if (medB !== medA && Math.abs(uB - uA) < 0.01) return medB - medA;
        if (uB !== uA) return uB - uA;
        if (medB !== medA) return medB - medA;
        const sA = smartScoresByMovieId[a.id]?.smartScore ?? -1;
        const sB = smartScoresByMovieId[b.id]?.smartScore ?? -1;
        if (sB !== sA) return sB - sA;
        return parseExternalRating(b.externalRating) - parseExternalRating(a.externalRating);
      });
      return topRanked.slice(0, 10);
    }

    return sortMoviesList(matching);
  }, [
    state.movies,
    state.users,
    activeCollection,
    selectedCategoryIds,
    selectedMemberId,
    memberListMode,
    memberWeightedScoreMap,
    memberMedalSetMap,
    smartScoresByMovieId,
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

  const handleSelectMember = useCallback(
    (userId: string | null, mode?: MemberListMode) => {
      setSelectedMemberId(userId);
      if (userId) {
        const nextMode = mode || 'top10';
        setMemberListMode(nextMode);
        if (nextMode === 'top10' || nextMode === 'rated' || nextMode === 'recommended') {
          setSortOption(`user:${userId}`);
        } else {
          setSortOption((prev) => (prev.startsWith('user:') ? 'smart_score' : prev));
        }
        if (activeTab === 'criteria') setActiveTab('catalog');
      } else {
        setSortOption((prev) => (prev.startsWith('user:') ? 'smart_score' : prev));
      }
    },
    [activeTab]
  );

  const handleChangeMemberListMode = useCallback(
    (mode: MemberListMode) => {
      setMemberListMode(mode);
      if (selectedMemberId) {
        if (mode === 'top10' || mode === 'rated' || mode === 'recommended') {
          setSortOption(`user:${selectedMemberId}`);
        } else {
          setSortOption((prev) => (prev.startsWith('user:') ? 'smart_score' : prev));
        }
      }
    },
    [selectedMemberId]
  );

  const handleSortChange = useCallback((nextSort: SortOption) => {
    setSortOption(nextSort);
    if (nextSort.startsWith('user:')) {
      setSelectedMemberId(nextSort.slice('user:'.length));
      setMemberListMode('rated');
    }
  }, []);

  const handleResetFilters = () => {
    setSelectedCategoryIds([]);
    setSelectedCollectionId(null);
    setSelectedMemberId(null);
    setMemberListMode('top10');
    setWatchFilter('all');
    setSearchQuery('');
    setSortOption((prev) => (prev.startsWith('user:') ? 'smart_score' : prev));
  };

  const hasActiveFilters =
    selectedCategoryIds.length > 0 ||
    selectedCollectionId !== null ||
    selectedMemberId !== null ||
    watchFilter !== 'all' ||
    searchQuery.trim().length > 0;

  // Add a new movie AND automatically discover + save its plot-motif connections in the background
  const handleAddMovieWithAutoLinks = useCallback(
    async (payload: NewMoviePayload) => {
      const createdId = await addMovie(payload);
      if (createdId) {
        const syntheticMovie: Movie = {
          id: createdId,
          title: payload.title,
          titleRu: payload.titleRu,
          originalTitle: payload.originalTitle,
          year: payload.year,
          director: payload.director,
          imdbId: payload.imdbId,
          genres: payload.genres,
          description: payload.description,
          descriptionRu: payload.descriptionRu,
          mediaType: payload.mediaType,
          categoryIds: payload.categoryIds,
          watchedBy: [],
          manualOrder: 0,
          createdAt: new Date().toISOString(),
        };
        discoverStorylineConnections(syntheticMovie, state.movies)
          .then((res) => {
            if (res.internalLinks.length > 0) {
              saveMovieConnections(
                res.internalLinks.map((lnk) => ({
                  sourceMovieId: createdId,
                  targetMovieId: lnk.targetMovieId,
                  strength: lnk.strength,
                  connectionType: lnk.connectionType,
                  reason: lnk.reason,
                  reasonRu: lnk.reasonRu,
                  sourceKind: 'wikidata',
                }))
              );
            }
          })
          .catch(() => {
            // ignore background discovery errors
          });
      }
    },
    [addMovie, state.movies, saveMovieConnections]
  );

  // Add an external Wikidata plot-similar suggestion directly to the mediathek AND link it to sourceMovieId
  const handleAddExternalAndLink = useCallback(
    async (sourceMovieId: string, suggestion: ExternalPlotSuggestion) => {
      const enriched = await enrichExternalSuggestion(suggestion);
      const createdId = await addMovie({
        title: enriched.title,
        titleRu: enriched.titleRu,
        originalTitle: enriched.originalTitle || enriched.title,
        year: enriched.year,
        runtimeMinutes: enriched.runtimeMinutes,
        director: enriched.director,
        externalRating: enriched.externalRating,
        externalRatingSource: enriched.externalRatingSource,
        imdbId: enriched.imdbId,
        genres: enriched.genres,
        posterUrl: enriched.posterUrl,
        description: enriched.description,
        descriptionRu: enriched.descriptionRu,
        externalUrl: enriched.externalUrl,
        mediaType: enriched.mediaType,
        categoryIds: [],
        collectionIds: [],
      });

      if (createdId) {
        await saveMovieConnections([
          {
            sourceMovieId,
            targetMovieId: createdId,
            strength: suggestion.strength,
            connectionType: 'wikidata',
            reason: suggestion.reason,
            reasonRu: suggestion.reasonRu,
            sourceKind: 'wikidata',
          },
        ]);
      }
    },
    [addMovie, saveMovieConnections]
  );

  // Save a discovered open-database movie directly to Supabase / local store
  const handleQuickSaveDiscovered = useCallback(
    async (item: DiscoveredMovie) => {
      await handleAddMovieWithAutoLinks({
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
    [handleAddMovieWithAutoLinks, selectedCategoryIds, selectedCollectionId]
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

  // Open deep-linked movie (`?movie=<id>` or `/m/<id>/`) once catalog loads
  useEffect(() => {
    if (!pendingDeepLinkMovieId) return;
    if (state.movies.length === 0) return;

    const target = state.movies.find((m) => m.id === pendingDeepLinkMovieId);
    if (target) {
      setActiveMovieState({
        movieId: target.id,
        focusRating: false,
        focusConnections: false,
      });
      setPendingDeepLinkMovieId(null);
    } else if (!loading) {
      setPendingDeepLinkMovieId(null);
    }
  }, [pendingDeepLinkMovieId, state.movies, loading]);

  // Keep browser URL synced with currently open movie modal
  useEffect(() => {
    if (pendingDeepLinkMovieId) return;
    syncUrlWithMovieId(activeMovieState ? activeMovieState.movieId : null);
  }, [activeMovieState, pendingDeepLinkMovieId]);

  // Support browser back/forward navigation on shared movie URLs
  useEffect(() => {
    const handlePopState = () => {
      const nextId = parseMovieIdFromLocation();
      if (nextId) {
        setActiveMovieState((prev) =>
          prev?.movieId === nextId
            ? prev
            : { movieId: nextId, focusRating: false, focusConnections: false }
        );
      } else {
        setActiveMovieState(null);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Dynamically sync page title and OpenGraph / Twitter meta tags with active movie
  useEffect(() => {
    syncDocumentMovieMeta(
      activeMovie,
      lang,
      activeMovie ? smartScoresByMovieId[activeMovie.id] : undefined
    );
  }, [activeMovie, lang, smartScoresByMovieId]);

  const ratedMoviesCount = useMemo(
    () => Object.values(smartScoresByMovieId).filter((b) => b.voteCount > 0).length,
    [smartScoresByMovieId]
  );

  // Resolve active seed movie for the Obsidian Graph view
  const effectiveGraphCenterId = useMemo(() => {
    if (graphFocusMovieId && state.movies.some((m) => m.id === graphFocusMovieId)) {
      return graphFocusMovieId;
    }
    return filteredMovies[0]?.id || state.movies[0]?.id || null;
  }, [graphFocusMovieId, filteredMovies, state.movies]);

  const handleOpenInGraph = useCallback((movieId: string) => {
    setGraphFocusMovieId(movieId);
    setActiveTab('graph');
  }, []);

  const isTop10Mode = Boolean(selectedMemberId && memberListMode === 'top10');

  const renderMovieCard = (movie: Movie, rankBadge?: number) => (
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
      selectedRaterUserId={selectedMemberId}
      rankBadge={rankBadge}
      isManualSort={sortOption === 'manual'}
      isDragging={draggedMovieId === movie.id}
      isDragOver={dragOverMovieId === movie.id}
      onOpenDetail={(m, focusRating) => handleOpenMovieDetail(m, Boolean(focusRating), false)}
      onOpenConnections={(m) => handleOpenMovieDetail(m, false, true)}
      onToggleWatched={toggleWatched}
      onToggleMedalOfHonour={toggleMedalOfHonour}
      onCategoryClick={(catId) => {
        if (!selectedCategoryIds.includes(catId)) {
          setSelectedCategoryIds((prev) => [...prev, catId]);
        }
        if (activeTab === 'criteria') setActiveTab('catalog');
      }}
      onSelectRater={(uid) =>
        handleSelectMember(
          selectedMemberId === uid && memberListMode === 'rated' ? null : uid,
          'rated'
        )
      }
      onSelectWatchedUser={(uid) =>
        handleSelectMember(
          selectedMemberId === uid && memberListMode === 'watched' ? null : uid,
          'watched'
        )
      }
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
        onSetUserAdmin={setUserAdmin}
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
            { id: 'graph', label: t.nav.graph, icon: GitFork },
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
                currentUser={currentUser}
                ratings={state.ratings}
                memberWeightedScoreMap={memberWeightedScoreMap}
                selectedMemberId={selectedMemberId}
                memberListMode={memberListMode}
                onSelectMember={handleSelectMember}
                onChangeMemberListMode={handleChangeMemberListMode}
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
              ) : viewMode === 'graph' && effectiveGraphCenterId ? (
                <div className="space-y-3">
                  {/* Center movie selector bar for jumping straight to any title in the Obsidian graph */}
                  <div className="apple-glass-subtle flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-2.5 text-xs">
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      <span className="shrink-0 font-semibold text-white/60">
                        {t.graph.pickSeed}
                      </span>
                      <select
                        value={effectiveGraphCenterId}
                        onChange={(e) => setGraphFocusMovieId(e.target.value)}
                        className="apple-input max-w-md flex-1 rounded-xl px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                      >
                        {(filteredMovies.length > 0 ? filteredMovies : state.movies).map((m) => (
                          <option key={m.id} value={m.id} className="bg-[#0F1522]">
                            {getMovieDisplayText(m, lang).primaryTitle}
                            {m.year ? ` (${m.year})` : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <SimilarityGraph
                    lang={lang}
                    centerMovieId={effectiveGraphCenterId}
                    allMovies={state.movies}
                    categories={state.categories}
                    collections={state.collections}
                    ratings={state.ratings}
                    criteria={state.criteria}
                    connections={state.connections}
                    smartScoresByMovieId={smartScoresByMovieId}
                    currentUserId={currentUser.id}
                    onFocusMovie={(nextId) => setGraphFocusMovieId(nextId)}
                    onOpenMovieDetail={(m, focusRating) =>
                      handleOpenMovieDetail(m, Boolean(focusRating))
                    }
                    onToggleWatched={toggleWatched}
                    onSaveConnections={saveMovieConnections}
                    onAddExternalAndLink={handleAddExternalAndLink}
                  />
                </div>
              ) : viewMode === 'grid' ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
                  {filteredMovies.map((movie, idx) =>
                    renderMovieCard(movie, isTop10Mode ? idx + 1 : undefined)
                  )}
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
          allMovies={state.movies}
          allRatings={state.ratings}
          connections={state.connections}
          smartScoresByMovieId={smartScoresByMovieId}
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
          initialFocusConnections={activeMovieState?.focusConnections}
          canEditOrDelete={isAdmin}
          onClose={handleCloseMovieDetail}
          onToggleWatched={toggleWatched}
          onToggleMedalOfHonour={toggleMedalOfHonour}
          onSaveRating={saveRating}
          onDeleteRating={deleteRating}
          onUpdateMovie={updateMovie}
          onDeleteMovie={deleteMovie}
          onToggleMovieInCollection={toggleMovieInCollection}
          onSelectMember={(uid, mode) => handleSelectMember(uid, mode)}
          onSelectMovie={(nextMovieId) =>
            setActiveMovieState({ movieId: nextMovieId, focusRating: false, focusConnections: false })
          }
          onOpenInGraph={handleOpenInGraph}
          onSaveConnections={saveMovieConnections}
          onAddExternalAndLink={handleAddExternalAndLink}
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
          onAddMovie={handleAddMovieWithAutoLinks}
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
