import { useCallback, useEffect, useRef, useState } from 'react';
import { INITIAL_SEED_STATE, SEED_CRITERIA } from '../data/seedData';
import { isAdminEmail } from '../lib/admin';
import { isSupabaseConfigured, supabase, supabaseKey, supabaseUrl } from '../lib/supabase';
import {
  AppState,
  Category,
  Criterion,
  MediaType,
  Movie,
  MovieCollection,
  MovieConnection,
  MovieRating,
  UserProfile,
} from '../types';

const STORAGE_KEY = 'cinemapoll_state_v3';
const USER_STORAGE_KEY = 'cinemapoll_active_user_v3';
const GUEST_NAME_KEY = 'cinemapoll_guest_name_v1';
const CONNECTIONS_CACHE_KEY = 'cinemapoll_connections_v1';
const MEDAL_SCORE_KEY = '__medal_of_honour';

function unpackScoresFromDb(rawScores: unknown): {
  scores: Record<string, number>;
  medalOfHonour: boolean;
} {
  const input =
    rawScores && typeof rawScores === 'object' ? (rawScores as Record<string, unknown>) : {};
  const medalOfHonour = Boolean(input[MEDAL_SCORE_KEY]);
  const scores: Record<string, number> = {};
  for (const [key, val] of Object.entries(input)) {
    if (key === MEDAL_SCORE_KEY) continue;
    if (typeof val === 'number' && Number.isFinite(val)) {
      scores[key] = val;
    }
  }
  return { scores, medalOfHonour };
}

function packScoresForDb(
  scores: Record<string, number>,
  medalOfHonour?: boolean
): Record<string, number> {
  const packed: Record<string, number> = {};
  for (const [key, val] of Object.entries(scores)) {
    if (key === MEDAL_SCORE_KEY) continue;
    if (typeof val === 'number' && Number.isFinite(val)) {
      packed[key] = val;
    }
  }
  if (medalOfHonour) {
    packed[MEDAL_SCORE_KEY] = 1;
  }
  return packed;
}

function loadCachedConnections(): MovieConnection[] {
  try {
    const raw = localStorage.getItem(CONNECTIONS_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as MovieConnection[]) : [];
  } catch {
    return [];
  }
}

function saveCachedConnections(connections: MovieConnection[]) {
  try {
    localStorage.setItem(CONNECTIONS_CACHE_KEY, JSON.stringify(connections));
  } catch {
    // ignore storage quota errors
  }
}

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '??';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function loadLocalState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_SEED_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!Array.isArray(parsed.movies) || !Array.isArray(parsed.categories)) {
      return INITIAL_SEED_STATE;
    }
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      categories: parsed.categories,
      criteria: parsed.criteria?.length ? parsed.criteria : INITIAL_SEED_STATE.criteria,
      movies: parsed.movies,
      ratings: Array.isArray(parsed.ratings) ? parsed.ratings : [],
      collections: Array.isArray(parsed.collections) ? parsed.collections : [],
      connections: Array.isArray(parsed.connections)
        ? parsed.connections
        : loadCachedConnections(),
    };
  } catch {
    return INITIAL_SEED_STATE;
  }
}

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === 'PGRST205' ||
    error.code === '42P01' ||
    (error.message || '').includes('Could not find the table') ||
    (error.message || '').includes('does not exist')
  );
}

function isPermissionDeniedError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  return (
    error.code === '42501' ||
    (error.message || '').toLowerCase().includes('permission denied')
  );
}

function loadGuestName(): string {
  try {
    const saved = localStorage.getItem(GUEST_NAME_KEY);
    if (saved && saved.trim()) return saved.trim();
  } catch {
    // ignore
  }
  return 'Guest';
}

const AVATAR_PALETTE = ['#0A84FF', '#30D158', '#BF5AF2', '#FF375F', '#5AC8FA', '#FF9F0A'];

function pickAvatarColor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
}

export interface NewMoviePayload {
  title: string;
  titleRu?: string;
  originalTitle?: string;
  year?: number;
  runtimeMinutes?: number;
  director?: string;
  externalRating?: string;
  externalRatingSource?: string;
  imdbId?: string;
  genres?: string[];
  posterUrl?: string;
  description: string;
  descriptionRu?: string;
  externalUrl?: string;
  mediaType: MediaType;
  note?: string;
  categoryIds: string[];
  collectionIds?: string[];
}

export interface AuthActionResult {
  ok: boolean;
  error?: string;
  needsEmailConfirmation?: boolean;
  code?: 'anon_disabled' | 'google_disabled';
}

export function useCinemaStore() {
  const [localPreviewMode, setLocalPreviewMode] = useState<boolean>(!isSupabaseConfigured);
  const [schemaNotReady, setSchemaNotReady] = useState<boolean>(false);
  const [cloudWriteNeedsAuth, setCloudWriteNeedsAuth] = useState<boolean>(false);
  const [guestName, setGuestName] = useState<string>(loadGuestName);

  const usingSupabase = isSupabaseConfigured && !localPreviewMode && !schemaNotReady;

  const [state, setState] = useState<AppState>(() => loadLocalState());

  const [currentUserId, setCurrentUserId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(USER_STORAGE_KEY);
      if (saved) return saved;
    } catch {
      // ignore storage errors
    }
    return '';
  });

  const [authUserMeta, setAuthUserMeta] = useState<{
    name: string;
    color: string;
    avatarUrl?: string;
    email?: string;
    isAnonymous?: boolean;
  } | null>(null);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);
  const [seedingCloud, setSeedingCloud] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [dbError, setDbError] = useState<string | null>(null);
  const [supabaseAuthenticated, setSupabaseAuthenticated] = useState<boolean>(false);
  const [realtimeConnected, setRealtimeConnected] = useState<boolean>(false);
  const [connectionsTableReady, setConnectionsTableReady] = useState<boolean>(true);

  const resyncTimerRef = useRef<number | null>(null);
  const profileEnsuredUidRef = useRef<string | null>(null);

  // Switch between local demo preview and hosted Supabase cleanly
  const enterLocalPreview = useCallback(() => {
    setLocalPreviewMode(true);
    setState(loadLocalState());
    setLoading(false);
  }, []);

  const exitLocalPreview = useCallback(() => {
    if (!isSupabaseConfigured) return;
    setLocalPreviewMode(false);
  }, []);

  // Persist local mode state to localStorage
  useEffect(() => {
    if (usingSupabase) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state, usingSupabase]);

  useEffect(() => {
    if (usingSupabase || !currentUserId) return;
    try {
      localStorage.setItem(USER_STORAGE_KEY, currentUserId);
    } catch {
      // ignore
    }
  }, [currentUserId, usingSupabase]);

  // Fetch data from Supabase when configured and signed in
  const fetchSupabaseData = useCallback(async (silent = false) => {
    if (!supabase) return;
    if (!silent) setLoading(true);
    setDbError(null);

    try {
      const [
        profilesRes,
        categoriesRes,
        criteriaRes,
        moviesRes,
        ratingsRes,
        watchedRes,
        collectionsRes,
        connectionsRes,
      ] = await Promise.all([
        supabase.from('profiles').select('*'),
        supabase.from('categories').select('*').order('created_at', { ascending: true }),
        supabase.from('criteria').select('*').order('position', { ascending: true }),
        supabase.from('movies').select('*').order('manual_order', { ascending: true }),
        supabase.from('ratings').select('*'),
        supabase.from('watched').select('*'),
        supabase.from('collections').select('*').order('created_at', { ascending: true }),
        supabase.from('movie_connections').select('*'),
      ]);

      const firstError =
        moviesRes.error ||
        categoriesRes.error ||
        criteriaRes.error ||
        profilesRes.error ||
        ratingsRes.error ||
        watchedRes.error ||
        collectionsRes.error;

      if (firstError) {
        if (isMissingTableError(firstError) || isPermissionDeniedError(firstError)) {
          setSchemaNotReady(true);
          setState(loadLocalState());
        } else {
          setDbError(firstError.message);
        }
        return;
      }

      setSchemaNotReady(false);

      const watchedMap: Record<string, string[]> = {};
      for (const w of watchedRes.data || []) {
        if (!watchedMap[w.movie_id]) watchedMap[w.movie_id] = [];
        if (!watchedMap[w.movie_id].includes(w.user_id)) {
          watchedMap[w.movie_id].push(w.user_id);
        }
      }

      const mappedUsers: UserProfile[] = (profilesRes.data || []).map((p) => ({
        id: p.id,
        name: p.display_name,
        initials: getInitials(p.display_name),
        color: p.avatar_color || '#F59E0B',
        avatarUrl: typeof p.avatar_url === 'string' && p.avatar_url.trim() ? p.avatar_url.trim() : undefined,
        isAdmin: Boolean(p.is_admin),
      }));

      const mappedCategories: Category[] = (categoriesRes.data || []).map((c) => ({
        id: c.id,
        name: c.name,
        color: c.color,
      }));

      const mappedCriteria: Criterion[] =
        criteriaRes.data && criteriaRes.data.length > 0
          ? criteriaRes.data.map((c) => ({ id: c.id, name: c.name, weight: c.weight }))
          : SEED_CRITERIA;

      const mappedMovies: Movie[] = (moviesRes.data || []).map((m) => ({
        id: m.id,
        title: m.title,
        titleRu: m.title_ru || undefined,
        originalTitle: m.original_title || undefined,
        year: m.year || undefined,
        runtimeMinutes: m.runtime_minutes || undefined,
        director: m.director || undefined,
        externalRating: m.external_rating || undefined,
        externalRatingSource: m.external_rating_source || undefined,
        imdbId: m.imdb_id || undefined,
        genres: Array.isArray(m.genres) ? m.genres : undefined,
        posterUrl: m.poster_url || undefined,
        description: m.description || '',
        descriptionRu: m.description_ru || undefined,
        externalUrl: m.external_url || undefined,
        mediaType: (m.media_type as MediaType) || 'movie',
        note: m.note || undefined,
        categoryIds: Array.isArray(m.category_ids) ? m.category_ids : [],
        watchedBy: watchedMap[m.id] || [],
        addedByUserId: m.added_by || undefined,
        manualOrder: m.manual_order ?? 0,
        createdAt: m.created_at,
      }));

      const mappedRatings: MovieRating[] = (ratingsRes.data || []).map((r) => {
        const { scores, medalOfHonour } = unpackScoresFromDb(r.scores);
        return {
          id: r.id,
          movieId: r.movie_id,
          userId: r.user_id,
          scores,
          comment: r.comment || '',
          medalOfHonour,
          updatedAt: r.updated_at,
        };
      });

      const mappedCollections: MovieCollection[] = (collectionsRes.data || []).map((col) => ({
        id: col.id,
        name: col.name,
        description: col.description || '',
        movieIds: Array.isArray(col.movie_ids) ? col.movie_ids : [],
      }));

      let mappedConnections: MovieConnection[] = [];
      const cachedConnections = loadCachedConnections();
      if (connectionsRes.error) {
        if (isMissingTableError(connectionsRes.error) || isPermissionDeniedError(connectionsRes.error)) {
          setConnectionsTableReady(false);
        }
        mappedConnections = cachedConnections;
      } else {
        setConnectionsTableReady(true);
        const dbConnections: MovieConnection[] = (connectionsRes.data || []).map((conn) => ({
          id: conn.id,
          sourceMovieId: conn.source_movie_id,
          targetMovieId: conn.target_movie_id,
          strength: conn.strength ?? 75,
          connectionType:
            (conn.connection_type as MovieConnection['connectionType']) || 'plot_motif',
          reason: conn.reason || '',
          reasonRu: conn.reason_ru || undefined,
          sourceKind: (conn.source_kind as MovieConnection['sourceKind']) || 'wikidata',
          createdBy: conn.created_by || undefined,
          createdAt: conn.created_at,
        }));
        // Merge DB connections with locally discovered session connections (DB always wins on pair collision)
        const pairMap = new Map<string, MovieConnection>();
        for (const c of cachedConnections) {
          const key =
            c.sourceMovieId < c.targetMovieId
              ? `${c.sourceMovieId}::${c.targetMovieId}`
              : `${c.targetMovieId}::${c.sourceMovieId}`;
          pairMap.set(key, c);
        }
        for (const c of dbConnections) {
          const key =
            c.sourceMovieId < c.targetMovieId
              ? `${c.sourceMovieId}::${c.targetMovieId}`
              : `${c.targetMovieId}::${c.sourceMovieId}`;
          pairMap.set(key, c);
        }
        mappedConnections = Array.from(pairMap.values());
      }

      setState({
        users: mappedUsers,
        categories: mappedCategories,
        criteria: mappedCriteria,
        movies: mappedMovies,
        ratings: mappedRatings,
        collections: mappedCollections,
        connections: mappedConnections,
      });
    } catch (err) {
      setDbError(err instanceof Error ? err.message : 'Ошибка подключения к Supabase');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  // Ensure signed-in user (Google, Anonymous, or Email) has a profile row in public.profiles
  const ensureUserProfile = useCallback(
    async (user: {
      id: string;
      email?: string;
      is_anonymous?: boolean;
      user_metadata?: Record<string, unknown>;
    }) => {
      if (!supabase) return;
      const meta = user.user_metadata || {};
      const displayName =
        (typeof meta.display_name === 'string' && meta.display_name.trim()) ||
        (typeof meta.full_name === 'string' && meta.full_name.trim()) ||
        (typeof meta.name === 'string' && meta.name.trim()) ||
        (user.email ? user.email.split('@')[0] : 'Guest');
      const avatarColor =
        (typeof meta.avatar_color === 'string' && meta.avatar_color) ||
        pickAvatarColor(displayName + user.id);
      const avatarUrl =
        (typeof meta.avatar_url === 'string' && meta.avatar_url.trim()) ||
        (typeof meta.picture === 'string' && meta.picture.trim()) ||
        undefined;
      const isAnonymous = Boolean(user.is_anonymous || meta.is_anonymous_guest);

      setAuthUserMeta({
        name: displayName,
        color: avatarColor,
        avatarUrl,
        email: user.email,
        isAnonymous,
      });

      const payload: Record<string, unknown> = {
        id: user.id,
        display_name: displayName,
        avatar_color: avatarColor,
      };
      if (avatarUrl) {
        payload.avatar_url = avatarUrl;
      }

      const { error } = await supabase.from('profiles').upsert(payload, { onConflict: 'id' });
      // Gracefully fall back if avatar_url column has not been added to Supabase yet
      if (error && avatarUrl && (error.message || '').toLowerCase().includes('avatar_url')) {
        await supabase.from('profiles').upsert(
          {
            id: user.id,
            display_name: displayName,
            avatar_color: avatarColor,
          },
          { onConflict: 'id' }
        );
      }
    },
    []
  );

  // Supabase Auth session listener — always loads library immediately, even without login
  useEffect(() => {
    if (!isSupabaseConfigured || localPreviewMode || !supabase) return;

    let active = true;

    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return;
      const sessionUser = data.session?.user;
      const uid = sessionUser?.id || '';
      setSupabaseAuthenticated(Boolean(uid));
      if (sessionUser) {
        setCurrentUserId(uid);
        await ensureUserProfile(sessionUser);
      }
      await fetchSupabaseData();
    });

    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!active) return;
      const sessionUser = session?.user;
      const uid = sessionUser?.id || '';
      setSupabaseAuthenticated(Boolean(uid));
      if (sessionUser) {
        setCurrentUserId(uid);
        setCloudWriteNeedsAuth(false);
        await ensureUserProfile(sessionUser);
        await fetchSupabaseData(true);
      } else {
        setAuthUserMeta(null);
        await fetchSupabaseData(true);
      }
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [localPreviewMode, ensureUserProfile, fetchSupabaseData]);

  // Supabase Realtime (postgres_changes) subscription across all collaborative tables
  useEffect(() => {
    if (!usingSupabase || !supabase || schemaNotReady) {
      setRealtimeConnected(false);
      return;
    }

    const scheduleSilentSync = () => {
      if (resyncTimerRef.current) {
        window.clearTimeout(resyncTimerRef.current);
      }
      resyncTimerRef.current = window.setTimeout(() => {
        fetchSupabaseData(true);
      }, 150);
    };

    const channel = supabase
      .channel('kinoklub-live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'ratings' },
        (payload) => {
          if (payload.eventType === 'INSERT' || payload.eventType === 'UPDATE') {
            const row = payload.new as {
              id: string;
              movie_id: string;
              user_id: string;
              scores: Record<string, number>;
              comment: string;
              updated_at: string;
            };
            const unpacked = unpackScoresFromDb(row.scores);
            const mapped: MovieRating = {
              id: row.id,
              movieId: row.movie_id,
              userId: row.user_id,
              scores: unpacked.scores,
              comment: row.comment || '',
              medalOfHonour: unpacked.medalOfHonour,
              updatedAt: row.updated_at,
            };
            setState((prev) => {
              const exists = prev.ratings.some(
                (r) =>
                  r.id === mapped.id ||
                  (r.movieId === mapped.movieId && r.userId === mapped.userId)
              );
              return {
                ...prev,
                ratings: exists
                  ? prev.ratings.map((r) =>
                      r.id === mapped.id ||
                      (r.movieId === mapped.movieId && r.userId === mapped.userId)
                        ? mapped
                        : r
                    )
                  : [...prev.ratings, mapped],
              };
            });
          } else if (payload.eventType === 'DELETE') {
            const oldRow = payload.old as { id?: string; movie_id?: string; user_id?: string };
            setState((prev) => ({
              ...prev,
              ratings: prev.ratings.filter(
                (r) =>
                  r.id !== oldRow.id &&
                  !(
                    oldRow.movie_id &&
                    oldRow.user_id &&
                    r.movieId === oldRow.movie_id &&
                    r.userId === oldRow.user_id
                  )
              ),
            }));
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'watched' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const row = payload.new as { movie_id: string; user_id: string };
            setState((prev) => ({
              ...prev,
              movies: prev.movies.map((m) =>
                m.id === row.movie_id && !m.watchedBy.includes(row.user_id)
                  ? { ...m, watchedBy: [...m.watchedBy, row.user_id] }
                  : m
              ),
            }));
          } else if (payload.eventType === 'DELETE') {
            const oldRow = payload.old as { movie_id?: string; user_id?: string };
            if (oldRow.movie_id && oldRow.user_id) {
              setState((prev) => ({
                ...prev,
                movies: prev.movies.map((m) =>
                  m.id === oldRow.movie_id
                    ? { ...m, watchedBy: m.watchedBy.filter((uid) => uid !== oldRow.user_id) }
                    : m
                ),
              }));
            } else {
              scheduleSilentSync();
            }
          }
        }
      )
      .on('postgres_changes', { event: '*', schema: 'public', table: 'movies' }, scheduleSilentSync)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'categories' },
        scheduleSilentSync
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'collections' },
        scheduleSilentSync
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'criteria' },
        scheduleSilentSync
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'profiles' },
        scheduleSilentSync
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'movie_connections' },
        scheduleSilentSync
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setRealtimeConnected(true);
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          setRealtimeConnected(false);
        }
      });

    return () => {
      if (resyncTimerRef.current) {
        window.clearTimeout(resyncTimerRef.current);
      }
      supabase?.removeChannel(channel);
      setRealtimeConnected(false);
    };
  }, [usingSupabase, schemaNotReady, fetchSupabaseData]);

  // Silently create a guest Supabase session on first write if user hasn't signed in yet
  const ensureCloudWriteSession = useCallback(async (): Promise<string | null> => {
    if (!usingSupabase || !supabase) return null;
    if (supabaseAuthenticated && currentUserId) {
      if (profileEnsuredUidRef.current !== currentUserId) {
        const { data: userRes } = await supabase.auth.getUser();
        if (userRes.user) {
          await ensureUserProfile(userRes.user);
          profileEnsuredUidRef.current = currentUserId;
        }
      }
      return currentUserId;
    }

    const activeGuestName = guestName.trim() || 'Guest';
    const avatarColor = pickAvatarColor(activeGuestName);
    const { data, error } = await supabase.auth.signInAnonymously({
      options: {
        data: {
          display_name: activeGuestName,
          avatar_color: avatarColor,
          is_anonymous_guest: true,
        },
      },
    });

    if (error || !data.user) {
      setCloudWriteNeedsAuth(true);
      return null;
    }

    setCurrentUserId(data.user.id);
    setSupabaseAuthenticated(true);
    setCloudWriteNeedsAuth(false);
    setAuthUserMeta({ name: activeGuestName, color: avatarColor, isAnonymous: true });
    await supabase.from('profiles').upsert(
      {
        id: data.user.id,
        display_name: activeGuestName,
        avatar_color: avatarColor,
      },
      { onConflict: 'id' }
    );
    profileEnsuredUidRef.current = data.user.id;
    return data.user.id;
  }, [usingSupabase, supabaseAuthenticated, currentUserId, guestName, ensureUserProfile]);

  // Supabase Auth helpers: Anonymous (Name-only), Google OAuth, Email/Password, Display Name update
  const signInAnonymously = useCallback(async (displayName: string): Promise<AuthActionResult> => {
    if (!supabase) return { ok: false, error: 'Supabase is not configured' };
    const cleanName = displayName.trim();
    if (!cleanName) return { ok: false, error: 'Please enter your name' };
    setAuthError(null);

    const avatarColor = pickAvatarColor(cleanName);
    const { data, error } = await supabase.auth.signInAnonymously({
      options: {
        data: {
          display_name: cleanName,
          avatar_color: avatarColor,
          is_anonymous_guest: true,
        },
      },
    });

    if (error) {
      const lower = error.message.toLowerCase();
      const isDisabled = lower.includes('anonymous') && lower.includes('disabled');
      setAuthError(error.message);
      return {
        ok: false,
        error: error.message,
        code: isDisabled ? 'anon_disabled' : undefined,
      };
    }

    if (data.user) {
      setAuthUserMeta({ name: cleanName, color: avatarColor, isAnonymous: true });
      await supabase.from('profiles').upsert(
        {
          id: data.user.id,
          display_name: cleanName,
          avatar_color: avatarColor,
        },
        { onConflict: 'id' }
      );
    }

    setLocalPreviewMode(false);
    return { ok: true };
  }, []);

  const signInWithGoogle = useCallback(async (): Promise<AuthActionResult> => {
    if (!supabase) return { ok: false, error: 'Supabase is not configured' };
    setAuthError(null);
    // Pre-check provider status so the browser never redirects to a raw JSON 400 page
    try {
      const settingsRes = await fetch(`${supabaseUrl}/auth/v1/settings`, {
        headers: { apikey: supabaseKey },
      });
      if (settingsRes.ok) {
        const settings = (await settingsRes.json()) as { external?: { google?: boolean } };
        if (settings.external?.google === false) {
          const msg = 'Google Sign-In is not enabled in Supabase yet.';
          setAuthError(msg);
          return { ok: false, error: msg, code: 'google_disabled' };
        }
      }
    } catch {
      // proceed to normal OAuth flow if preflight check fails
    }

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}${window.location.pathname}`,
      },
    });
    if (error) {
      const lower = error.message.toLowerCase();
      const isDisabled = lower.includes('provider') || lower.includes('unsupported');
      setAuthError(error.message);
      return {
        ok: false,
        error: error.message,
        code: isDisabled ? 'google_disabled' : undefined,
      };
    }
    return { ok: true };
  }, []);

  const updateDisplayName = useCallback(
    async (newName: string) => {
      const clean = newName.trim();
      if (!clean) return;
      setGuestName(clean);
      try {
        localStorage.setItem(GUEST_NAME_KEY, clean);
      } catch {
        // ignore
      }
      if (!usingSupabase) {
        setState((prev) => ({
          ...prev,
          users: prev.users.map((u) =>
            u.id === currentUserId ? { ...u, name: clean, initials: getInitials(clean) } : u
          ),
        }));
        return;
      }
      if (!supabase || !supabaseAuthenticated || !currentUserId) return;
      setAuthUserMeta((prev) => (prev ? { ...prev, name: clean } : prev));
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUserId ? { ...u, name: clean, initials: getInitials(clean) } : u
        ),
      }));
      await Promise.all([
        supabase.auth.updateUser({ data: { display_name: clean } }),
        supabase.from('profiles').update({ display_name: clean }).eq('id', currentUserId),
      ]);
    },
    [usingSupabase, supabaseAuthenticated, currentUserId]
  );

  const setUserAdmin = useCallback(
    async (targetUserId: string, makeAdmin: boolean) => {
      if (!usingSupabase || !supabase || !supabaseAuthenticated || !currentUserId) return;
      const callerIsAdmin = Boolean(
        !authUserMeta?.isAnonymous &&
          (Boolean(state.users.find((u) => u.id === currentUserId)?.isAdmin) ||
            isAdminEmail(authUserMeta?.email))
      );
      if (!callerIsAdmin) return;
      if (targetUserId === currentUserId && !makeAdmin) return;

      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === targetUserId ? { ...u, isAdmin: makeAdmin } : u
        ),
      }));

      const { error } = await supabase
        .from('profiles')
        .update({ is_admin: makeAdmin })
        .eq('id', targetUserId);

      if (error) {
        setDbError(error.message);
        await fetchSupabaseData(true);
      }
    },
    [usingSupabase, supabaseAuthenticated, currentUserId, authUserMeta, state.users, fetchSupabaseData]
  );

  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      if (!supabase) return { ok: false, error: 'Supabase is not configured' };
      setAuthError(null);
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setAuthError(error.message);
        return { ok: false, error: error.message };
      }
      setLocalPreviewMode(false);
      return { ok: true };
    },
    []
  );

  const signUpWithEmail = useCallback(
    async (
      email: string,
      password: string,
      displayName: string
    ): Promise<AuthActionResult> => {
      if (!supabase) return { ok: false, error: 'Supabase is not configured' };
      setAuthError(null);
      const avatarColor = pickAvatarColor(displayName || email);
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { display_name: displayName, avatar_color: avatarColor },
        },
      });
      if (error) {
        setAuthError(error.message);
        return { ok: false, error: error.message };
      }
      setLocalPreviewMode(false);
      const needsEmailConfirmation = !data.session;
      return { ok: true, needsEmailConfirmation };
    },
    []
  );

  const signOut = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setAuthUserMeta(null);
    setSupabaseAuthenticated(false);
    setCurrentUserId('');
    // Strip any temporary local guest watched entries when returning to anonymous state
    setState((prev) => ({
      ...prev,
      movies: prev.movies.map((m) => ({
        ...m,
        watchedBy: m.watchedBy.filter((uid) => uid !== 'guest-local'),
      })),
    }));
  }, []);

  // Seed starter movie list into an empty hosted Supabase project
  const seedStarterCatalogToSupabase = useCallback(async (): Promise<boolean> => {
    if (!usingSupabase || !supabase) return false;
    setSeedingCloud(true);
    setDbError(null);
    try {
      const uid = await ensureCloudWriteSession();
      if (!uid) {
        return false;
      }

      // Guarantee profile row exists before inserting rows with foreign keys to public.profiles
      const { data: userRes } = await supabase.auth.getUser();
      if (userRes.user) {
        await ensureUserProfile(userRes.user);
      }

      const catRows = INITIAL_SEED_STATE.categories.map((c) => ({
        name: c.name,
        color: c.color,
        created_by: uid,
      }));
      const { error: catErr } = await supabase
        .from('categories')
        .upsert(catRows, { onConflict: 'name' });
      if (catErr) {
        setDbError(catErr.message);
        return false;
      }

      const { data: savedCats, error: fetchCatErr } = await supabase
        .from('categories')
        .select('id, name');
      if (fetchCatErr) {
        setDbError(fetchCatErr.message);
        return false;
      }

      const catIdMap: Record<string, string> = {};
      for (const seedCat of INITIAL_SEED_STATE.categories) {
        const match = (savedCats || []).find((row) => row.name === seedCat.name);
        if (match) catIdMap[seedCat.id] = match.id;
      }

      // Avoid duplicating movies if starter catalog was already partially or fully imported
      const { data: existingMovies } = await supabase
        .from('movies')
        .select('id, title, manual_order');
      const existingByTitle = new Map<string, string>();
      for (const em of existingMovies || []) {
        existingByTitle.set(em.title.trim().toLowerCase(), em.id);
      }

      const movieIdMap: Record<string, string> = {};
      const moviesToInsert: Array<{ seedId: string; row: Record<string, unknown> }> = [];

      INITIAL_SEED_STATE.movies.forEach((m, idx) => {
        const existingId = existingByTitle.get(m.title.trim().toLowerCase());
        if (existingId) {
          movieIdMap[m.id] = existingId;
          return;
        }
        moviesToInsert.push({
          seedId: m.id,
          row: {
            title: m.title,
            title_ru: m.titleRu || null,
            original_title: m.originalTitle || null,
            year: m.year || null,
            runtime_minutes: m.runtimeMinutes || null,
            director: m.director || null,
            external_rating: m.externalRating || null,
            external_rating_source: m.externalRatingSource || null,
            imdb_id: m.imdbId || null,
            genres: m.genres || [],
            poster_url: m.posterUrl || null,
            description: m.description,
            description_ru: m.descriptionRu || '',
            external_url: m.externalUrl || null,
            media_type: m.mediaType,
            note: m.note || null,
            category_ids: m.categoryIds.map((id) => catIdMap[id]).filter(Boolean),
            manual_order: idx,
            added_by: uid,
          },
        });
      });

      // Insert in batches of 50 for fast, reliable uploads
      const BATCH_SIZE = 50;
      for (let i = 0; i < moviesToInsert.length; i += BATCH_SIZE) {
        const batch = moviesToInsert.slice(i, i + BATCH_SIZE);
        const { data: insertedBatch, error: moviesErr } = await supabase
          .from('movies')
          .insert(batch.map((b) => b.row))
          .select('id, title, manual_order');

        if (moviesErr) {
          setDbError(moviesErr.message);
          return false;
        }

        for (const item of batch) {
          const match = (insertedBatch || []).find(
            (row) => row.manual_order === item.row.manual_order && row.title === item.row.title
          );
          if (match) movieIdMap[item.seedId] = match.id;
        }
      }

      const { data: existingCols } = await supabase.from('collections').select('name');
      const existingColNames = new Set((existingCols || []).map((c) => c.name));

      const colRows = INITIAL_SEED_STATE.collections
        .filter((col) => !existingColNames.has(col.name))
        .map((col) => ({
          name: col.name,
          description: col.description,
          movie_ids: col.movieIds.map((id) => movieIdMap[id]).filter(Boolean),
          created_by: uid,
        }));

      if (colRows.length > 0) {
        const { error: colErr } = await supabase.from('collections').insert(colRows);
        if (colErr) {
          setDbError(colErr.message);
          return false;
        }
      }

      await fetchSupabaseData();
      return true;
    } catch (err) {
      setDbError(err instanceof Error ? err.message : 'Failed to import starter catalog');
      return false;
    } finally {
      setSeedingCloud(false);
    }
  }, [usingSupabase, ensureCloudWriteSession, ensureUserProfile, fetchSupabaseData]);

  const foundProfile = state.users.find((u) => u.id === currentUserId);
  const isAdmin = Boolean(
    usingSupabase &&
      supabaseAuthenticated &&
      !authUserMeta?.isAnonymous &&
      (Boolean(foundProfile?.isAdmin) || isAdminEmail(authUserMeta?.email))
  );
  const currentUser: UserProfile =
    usingSupabase && !supabaseAuthenticated
      ? {
          id: 'guest-local',
          name: guestName,
          initials: getInitials(guestName),
          color: pickAvatarColor(guestName),
          isAnonymous: true,
          isAdmin: false,
        }
      : foundProfile
      ? {
          ...foundProfile,
          avatarUrl: foundProfile.avatarUrl || authUserMeta?.avatarUrl,
          email: foundProfile.email || authUserMeta?.email,
          isAnonymous: authUserMeta?.isAnonymous,
          isAdmin,
        }
      : authUserMeta && currentUserId
      ? {
          id: currentUserId,
          name: authUserMeta.name,
          initials: getInitials(authUserMeta.name),
          color: authUserMeta.color,
          avatarUrl: authUserMeta.avatarUrl,
          email: authUserMeta.email,
          isAnonymous: authUserMeta.isAnonymous,
          isAdmin,
        }
      : state.users[0]
      ? {
          ...state.users[0],
          isAdmin: false,
        }
      : {
          id: currentUserId || 'guest',
          name: guestName,
          initials: getInitials(guestName),
          color: '#0A84FF',
          isAnonymous: true,
          isAdmin: false,
        };

  // Toggle watched status for current user
  const toggleWatched = useCallback(
    async (movieId: string) => {
      const uid = currentUser.id;
      let willBeWatched = false;

      setState((prev) => ({
        ...prev,
        movies: prev.movies.map((movie) => {
          if (movie.id !== movieId) return movie;
          const already = movie.watchedBy.includes(uid);
          willBeWatched = !already;
          return {
            ...movie,
            watchedBy: already
              ? movie.watchedBy.filter((id) => id !== uid)
              : [...movie.watchedBy, uid],
          };
        }),
      }));

      if (usingSupabase && supabase) {
        const cloudUid = await ensureCloudWriteSession();
        if (!cloudUid) return;
        const { error } = willBeWatched
          ? await supabase
              .from('watched')
              .upsert({ movie_id: movieId, user_id: cloudUid }, { onConflict: 'movie_id,user_id' })
          : await supabase.from('watched').delete().match({ movie_id: movieId, user_id: cloudUid });
        if (error) {
          setDbError(error.message);
        }
        if (uid !== cloudUid) {
          await fetchSupabaseData(true);
        }
      }
    },
    [currentUser.id, usingSupabase, ensureCloudWriteSession, fetchSupabaseData]
  );

  // Save or update multi-criteria rating (and optional Medal of Honour) for current user
  const saveRating = useCallback(
    async (
      movieId: string,
      scores: Record<string, number>,
      comment: string,
      medalOfHonour?: boolean
    ) => {
      const uid = currentUser.id;
      const now = new Date().toISOString();
      const existing = state.ratings.find((r) => r.movieId === movieId && r.userId === uid);
      const resolvedMedal =
        medalOfHonour !== undefined ? medalOfHonour : Boolean(existing?.medalOfHonour);

      setState((prev) => {
        const existingIdx = prev.ratings.findIndex(
          (r) => r.movieId === movieId && r.userId === uid
        );
        const updatedRatings = [...prev.ratings];
        if (existingIdx >= 0) {
          updatedRatings[existingIdx] = {
            ...updatedRatings[existingIdx],
            scores,
            comment: comment.trim(),
            medalOfHonour: resolvedMedal,
            updatedAt: now,
          };
        } else {
          updatedRatings.push({
            id: createId('rat'),
            movieId,
            userId: uid,
            scores,
            comment: comment.trim(),
            medalOfHonour: resolvedMedal,
            updatedAt: now,
          });
        }

        const updatedMovies = prev.movies.map((m) =>
          m.id === movieId && !m.watchedBy.includes(uid)
            ? { ...m, watchedBy: [...m.watchedBy, uid] }
            : m
        );

        const hasUser = prev.users.some((u) => u.id === uid);
        const updatedUsers = hasUser ? prev.users : [...prev.users, currentUser];

        return {
          ...prev,
          users: updatedUsers,
          ratings: updatedRatings,
          movies: updatedMovies,
        };
      });

      if (usingSupabase && supabase) {
        const cloudUid = await ensureCloudWriteSession();
        if (!cloudUid) return;
        const packedScores = packScoresForDb(scores, resolvedMedal);
        const { error: ratErr } = await supabase.from('ratings').upsert(
          {
            movie_id: movieId,
            user_id: cloudUid,
            scores: packedScores,
            comment: comment.trim(),
            updated_at: now,
          },
          { onConflict: 'movie_id,user_id' }
        );
        const { error: watchErr } = await supabase
          .from('watched')
          .upsert({ movie_id: movieId, user_id: cloudUid }, { onConflict: 'movie_id,user_id' });
        if (ratErr || watchErr) {
          setDbError((ratErr || watchErr)!.message);
        }
        if (uid !== cloudUid) {
          await fetchSupabaseData(true);
        }
      }
    },
    [currentUser, state.ratings, usingSupabase, ensureCloudWriteSession, fetchSupabaseData]
  );

  // 1-click toggle for Medal of Honour ("on another level beyond 5/5")
  const toggleMedalOfHonour = useCallback(
    async (movieId: string) => {
      const uid = currentUser.id;
      const now = new Date().toISOString();
      const existing = state.ratings.find((r) => r.movieId === movieId && r.userId === uid);
      const nextMedal = !existing?.medalOfHonour;
      const existingScores = existing?.scores || {};
      const existingComment = existing?.comment || '';
      const hasNumericScores = Object.values(existingScores).some(
        (v) => typeof v === 'number' && v >= 1 && v <= 5
      );
      const shouldDeleteEmpty = !nextMedal && !hasNumericScores && !existingComment.trim();

      setState((prev) => {
        const existingIdx = prev.ratings.findIndex(
          (r) => r.movieId === movieId && r.userId === uid
        );
        let updatedRatings = [...prev.ratings];
        if (shouldDeleteEmpty) {
          updatedRatings = updatedRatings.filter(
            (r) => !(r.movieId === movieId && r.userId === uid)
          );
        } else if (existingIdx >= 0) {
          updatedRatings[existingIdx] = {
            ...updatedRatings[existingIdx],
            medalOfHonour: nextMedal,
            updatedAt: now,
          };
        } else {
          updatedRatings.push({
            id: createId('rat'),
            movieId,
            userId: uid,
            scores: {},
            comment: '',
            medalOfHonour: true,
            updatedAt: now,
          });
        }

        const updatedMovies = nextMedal
          ? prev.movies.map((m) =>
              m.id === movieId && !m.watchedBy.includes(uid)
                ? { ...m, watchedBy: [...m.watchedBy, uid] }
                : m
            )
          : prev.movies;

        const hasUser = prev.users.some((u) => u.id === uid);
        const updatedUsers = hasUser ? prev.users : [...prev.users, currentUser];

        return {
          ...prev,
          users: updatedUsers,
          ratings: updatedRatings,
          movies: updatedMovies,
        };
      });

      if (usingSupabase && supabase) {
        const cloudUid = await ensureCloudWriteSession();
        if (!cloudUid) return;

        if (shouldDeleteEmpty) {
          const { error } = await supabase
            .from('ratings')
            .delete()
            .match({ movie_id: movieId, user_id: cloudUid });
          if (error) setDbError(error.message);
        } else {
          const packedScores = packScoresForDb(existingScores, nextMedal);
          const { error: ratErr } = await supabase.from('ratings').upsert(
            {
              movie_id: movieId,
              user_id: cloudUid,
              scores: packedScores,
              comment: existingComment,
              updated_at: now,
            },
            { onConflict: 'movie_id,user_id' }
          );
          if (ratErr) setDbError(ratErr.message);
          if (nextMedal) {
            await supabase
              .from('watched')
              .upsert({ movie_id: movieId, user_id: cloudUid }, { onConflict: 'movie_id,user_id' });
          }
        }

        if (uid !== cloudUid) {
          await fetchSupabaseData(true);
        }
      }
    },
    [currentUser, state.ratings, usingSupabase, ensureCloudWriteSession, fetchSupabaseData]
  );

  const deleteRating = useCallback(
    async (movieId: string) => {
      const uid = currentUser.id;
      setState((prev) => ({
        ...prev,
        ratings: prev.ratings.filter((r) => !(r.movieId === movieId && r.userId === uid)),
      }));

      if (usingSupabase && supabase) {
        const cloudUid = await ensureCloudWriteSession();
        if (!cloudUid) return;
        const { error } = await supabase
          .from('ratings')
          .delete()
          .match({ movie_id: movieId, user_id: cloudUid });
        if (error) {
          setDbError(error.message);
        }
        if (uid !== cloudUid) {
          await fetchSupabaseData(true);
        }
      }
    },
    [currentUser.id, usingSupabase, ensureCloudWriteSession, fetchSupabaseData]
  );

  const addMovie = useCallback(
    async (payload: NewMoviePayload): Promise<string | undefined> => {
      const newMovieId = createId('m');
      const now = new Date().toISOString();

      const applyLocalAdd = () => {
        setState((prev) => {
          const minOrder = prev.movies.reduce((min, m) => Math.min(min, m.manualOrder), 0);
          const newMovie: Movie = {
            id: newMovieId,
            title: payload.title.trim(),
            titleRu: payload.titleRu?.trim() || undefined,
            originalTitle: payload.originalTitle?.trim() || undefined,
            year: payload.year,
            runtimeMinutes: payload.runtimeMinutes,
            director: payload.director?.trim() || undefined,
            externalRating: payload.externalRating?.trim() || undefined,
            externalRatingSource: payload.externalRatingSource?.trim() || undefined,
            imdbId: payload.imdbId?.trim() || undefined,
            genres: payload.genres?.length ? payload.genres : undefined,
            posterUrl: payload.posterUrl?.trim() || undefined,
            description: payload.description.trim() || '',
            descriptionRu: payload.descriptionRu?.trim() || undefined,
            externalUrl: payload.externalUrl?.trim() || undefined,
            mediaType: payload.mediaType,
            note: payload.note?.trim() || undefined,
            categoryIds: payload.categoryIds,
            watchedBy: [],
            addedByUserId: currentUser.id,
            manualOrder: minOrder - 1,
            createdAt: now,
          };

          const selectedColIds = new Set(payload.collectionIds || []);
          const collections = prev.collections.map((col) =>
            selectedColIds.has(col.id)
              ? { ...col, movieIds: [newMovieId, ...col.movieIds] }
              : col
          );

          return {
            ...prev,
            movies: [newMovie, ...prev.movies],
            collections,
          };
        });
      };

      if (!usingSupabase || !supabase) {
        applyLocalAdd();
        return newMovieId;
      }

      const cloudUid = await ensureCloudWriteSession();
      if (!cloudUid) {
        applyLocalAdd();
        return newMovieId;
      }

      const minOrder = state.movies.reduce((min, m) => Math.min(min, m.manualOrder), 0);
      const { data: inserted, error } = await supabase
        .from('movies')
        .insert({
          title: payload.title.trim(),
          title_ru: payload.titleRu?.trim() || null,
          original_title: payload.originalTitle?.trim() || null,
          year: payload.year || null,
          runtime_minutes: payload.runtimeMinutes || null,
          director: payload.director?.trim() || null,
          external_rating: payload.externalRating?.trim() || null,
          external_rating_source: payload.externalRatingSource?.trim() || null,
          imdb_id: payload.imdbId?.trim() || null,
          genres: payload.genres || [],
          poster_url: payload.posterUrl?.trim() || null,
          description: payload.description.trim() || '',
          description_ru: payload.descriptionRu?.trim() || '',
          external_url: payload.externalUrl?.trim() || null,
          media_type: payload.mediaType,
          note: payload.note?.trim() || null,
          category_ids: payload.categoryIds,
          manual_order: minOrder - 1,
          added_by: cloudUid,
        })
        .select('id')
        .single();

      if (error) {
        setDbError(error.message);
        return undefined;
      }

      if (inserted?.id && payload.collectionIds?.length) {
        for (const colId of payload.collectionIds) {
          const col = state.collections.find((c) => c.id === colId);
          if (col) {
            await supabase
              .from('collections')
              .update({ movie_ids: [inserted.id, ...col.movieIds] })
              .eq('id', colId);
          }
        }
      }
      await fetchSupabaseData(true);
      return inserted?.id;
    },
    [usingSupabase, state.movies, state.collections, currentUser.id, ensureCloudWriteSession, fetchSupabaseData]
  );

  // Save discovered (Wikidata plot motifs) or manual Obsidian-style movie connections
  const saveMovieConnections = useCallback(
    async (
      items: Array<{
        sourceMovieId: string;
        targetMovieId: string;
        strength: number;
        connectionType: MovieConnection['connectionType'];
        reason: string;
        reasonRu?: string;
        sourceKind: MovieConnection['sourceKind'];
      }>
    ) => {
      if (items.length === 0) return;
      const now = new Date().toISOString();

      // Normalize undirected pair ordering so A<->B is stored once cleanly
      const normalized = items
        .filter((it) => it.sourceMovieId && it.targetMovieId && it.sourceMovieId !== it.targetMovieId)
        .map((it) => {
          const [a, b] =
            it.sourceMovieId < it.targetMovieId
              ? [it.sourceMovieId, it.targetMovieId]
              : [it.targetMovieId, it.sourceMovieId];
          return { ...it, sourceMovieId: a, targetMovieId: b };
        });

      if (normalized.length === 0) return;

      setState((prev) => {
        const nextList = [...prev.connections];
        for (const item of normalized) {
          const idx = nextList.findIndex(
            (c) =>
              (c.sourceMovieId === item.sourceMovieId && c.targetMovieId === item.targetMovieId) ||
              (c.sourceMovieId === item.targetMovieId && c.targetMovieId === item.sourceMovieId)
          );
          const entry: MovieConnection = {
            id: idx >= 0 ? nextList[idx].id : createId('conn'),
            sourceMovieId: item.sourceMovieId,
            targetMovieId: item.targetMovieId,
            strength: item.strength,
            connectionType: item.connectionType,
            reason: item.reason,
            reasonRu: item.reasonRu,
            sourceKind: item.sourceKind,
            createdBy: currentUser.id,
            createdAt: now,
          };
          if (idx >= 0) {
            // Never overwrite a manual user link with an auto Wikidata link
            if (nextList[idx].sourceKind === 'user' && item.sourceKind !== 'user') continue;
            nextList[idx] = entry;
          } else {
            nextList.push(entry);
          }
        }
        saveCachedConnections(nextList);
        return { ...prev, connections: nextList };
      });

      if (!usingSupabase || !supabase || !connectionsTableReady) return;

      const isManualUserAction = normalized.some((item) => item.sourceKind === 'user');
      // For background auto-discovered links, persist silently only if already signed in
      // (so browsing the graph never pops up the auth warning banner)
      let cloudUid: string | null = null;
      if (isManualUserAction) {
        cloudUid = await ensureCloudWriteSession();
      } else if (supabaseAuthenticated && currentUserId) {
        cloudUid = currentUserId;
      }
      if (!cloudUid) return;

      const rows = normalized.map((item) => ({
        source_movie_id: item.sourceMovieId,
        target_movie_id: item.targetMovieId,
        strength: Math.max(1, Math.min(100, Math.round(item.strength))),
        connection_type: item.connectionType,
        reason: item.reason,
        reason_ru: item.reasonRu || '',
        source_kind: item.sourceKind,
        created_by: cloudUid,
      }));

      const { error } = await supabase
        .from('movie_connections')
        .upsert(rows, { onConflict: 'source_movie_id,target_movie_id' });

      if (error && isMissingTableError(error)) {
        setConnectionsTableReady(false);
      }
    },
    [
      usingSupabase,
      connectionsTableReady,
      supabaseAuthenticated,
      currentUserId,
      currentUser.id,
      ensureCloudWriteSession,
    ]
  );

  const deleteMovieConnection = useCallback(
    async (movieA: string, movieB: string) => {
      const [a, b] = movieA < movieB ? [movieA, movieB] : [movieB, movieA];
      setState((prev) => {
        const nextList = prev.connections.filter(
          (c) =>
            !(
              (c.sourceMovieId === a && c.targetMovieId === b) ||
              (c.sourceMovieId === b && c.targetMovieId === a)
            )
        );
        saveCachedConnections(nextList);
        return { ...prev, connections: nextList };
      });

      if (!usingSupabase || !supabase || !connectionsTableReady) return;
      const cloudUid = await ensureCloudWriteSession();
      if (!cloudUid) return;

      await supabase
        .from('movie_connections')
        .delete()
        .or(`and(source_movie_id.eq.${a},target_movie_id.eq.${b}),and(source_movie_id.eq.${b},target_movie_id.eq.${a})`);
    },
    [usingSupabase, connectionsTableReady, ensureCloudWriteSession]
  );

  const updateMovie = useCallback(
    async (movieId: string, patch: Partial<Omit<Movie, 'id' | 'createdAt'>>) => {
      if (!isAdmin) return;

      setState((prev) => ({
        ...prev,
        movies: prev.movies.map((m) => (m.id === movieId ? { ...m, ...patch } : m)),
      }));

      if (usingSupabase && supabase) {
        const cloudUid = await ensureCloudWriteSession();
        if (!cloudUid) return;
        const dbPatch: Record<string, unknown> = {};
        if (patch.title !== undefined) dbPatch.title = patch.title;
        if (patch.titleRu !== undefined) dbPatch.title_ru = patch.titleRu || null;
        if (patch.originalTitle !== undefined) dbPatch.original_title = patch.originalTitle || null;
        if (patch.year !== undefined) dbPatch.year = patch.year ?? null;
        if (patch.runtimeMinutes !== undefined) dbPatch.runtime_minutes = patch.runtimeMinutes ?? null;
        if (patch.director !== undefined) dbPatch.director = patch.director || null;
        if (patch.externalRating !== undefined) dbPatch.external_rating = patch.externalRating || null;
        if (patch.externalRatingSource !== undefined)
          dbPatch.external_rating_source = patch.externalRatingSource || null;
        if (patch.imdbId !== undefined) dbPatch.imdb_id = patch.imdbId || null;
        if (patch.genres !== undefined) dbPatch.genres = patch.genres || [];
        if (patch.posterUrl !== undefined) dbPatch.poster_url = patch.posterUrl || null;
        if (patch.description !== undefined) dbPatch.description = patch.description;
        if (patch.descriptionRu !== undefined) dbPatch.description_ru = patch.descriptionRu || '';
        if (patch.externalUrl !== undefined) dbPatch.external_url = patch.externalUrl || null;
        if (patch.note !== undefined) dbPatch.note = patch.note || null;
        if (patch.categoryIds !== undefined) dbPatch.category_ids = patch.categoryIds;
        if (patch.manualOrder !== undefined) dbPatch.manual_order = patch.manualOrder;
        if (Object.keys(dbPatch).length > 0) {
          const { error } = await supabase.from('movies').update(dbPatch).eq('id', movieId);
          if (error) {
            setDbError(error.message);
            await fetchSupabaseData(true);
          }
        }
      }
    },
    [isAdmin, usingSupabase, ensureCloudWriteSession, fetchSupabaseData]
  );

  const deleteMovie = useCallback(
    async (movieId: string) => {
      if (!isAdmin) return;

      setState((prev) => ({
        ...prev,
        movies: prev.movies.filter((m) => m.id !== movieId),
        ratings: prev.ratings.filter((r) => r.movieId !== movieId),
        collections: prev.collections.map((c) => ({
          ...c,
          movieIds: c.movieIds.filter((id) => id !== movieId),
        })),
      }));

      if (usingSupabase && supabase) {
        const cloudUid = await ensureCloudWriteSession();
        if (!cloudUid) return;
        const { error } = await supabase.from('movies').delete().eq('id', movieId);
        if (error) {
          setDbError(error.message);
          await fetchSupabaseData(true);
        }
      }
    },
    [isAdmin, usingSupabase, ensureCloudWriteSession, fetchSupabaseData]
  );

  const reorderMovies = useCallback(
    async (sourceMovieId: string, targetMovieId: string) => {
      if (sourceMovieId === targetMovieId) return;

      let updatedPairs: Array<{ id: string; manualOrder: number }> = [];

      setState((prev) => {
        const sorted = [...prev.movies].sort((a, b) => a.manualOrder - b.manualOrder);
        const fromIdx = sorted.findIndex((m) => m.id === sourceMovieId);
        const toIdx = sorted.findIndex((m) => m.id === targetMovieId);
        if (fromIdx === -1 || toIdx === -1) return prev;

        const [moved] = sorted.splice(fromIdx, 1);
        sorted.splice(toIdx, 0, moved);

        const reindexed = sorted.map((m, idx) => ({ ...m, manualOrder: idx }));
        updatedPairs = reindexed.map((m) => ({ id: m.id, manualOrder: m.manualOrder }));

        return {
          ...prev,
          movies: reindexed,
        };
      });

      if (usingSupabase && supabase && isAdmin && updatedPairs.length > 0) {
        const cloudUid = await ensureCloudWriteSession();
        if (!cloudUid) return;
        await Promise.all(
          updatedPairs.map((pair) =>
            supabase!.from('movies').update({ manual_order: pair.manualOrder }).eq('id', pair.id)
          )
        );
      }
    },
    [usingSupabase, isAdmin, ensureCloudWriteSession]
  );

  const addCategory = useCallback(
    async (name: string, color: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const applyLocal = () => {
        const newCat: Category = { id: createId('cat'), name: trimmed, color };
        setState((prev) => ({ ...prev, categories: [...prev.categories, newCat] }));
      };
      if (!usingSupabase || !supabase) {
        applyLocal();
        return;
      }

      const cloudUid = await ensureCloudWriteSession();
      if (!cloudUid) {
        applyLocal();
        return;
      }
      await supabase
        .from('categories')
        .insert({ name: trimmed, color, created_by: cloudUid });
      await fetchSupabaseData(true);
    },
    [usingSupabase, ensureCloudWriteSession, fetchSupabaseData]
  );

  const deleteCategory = useCallback(
    async (categoryId: string) => {
      setState((prev) => ({
        ...prev,
        categories: prev.categories.filter((c) => c.id !== categoryId),
        movies: prev.movies.map((m) => ({
          ...m,
          categoryIds: m.categoryIds.filter((id) => id !== categoryId),
        })),
      }));

      if (usingSupabase && supabase) {
        const cloudUid = await ensureCloudWriteSession();
        if (!cloudUid) return;
        await supabase.from('categories').delete().eq('id', categoryId);
      }
    },
    [usingSupabase, ensureCloudWriteSession]
  );

  const addCollection = useCallback(
    async (name: string, description: string) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const applyLocal = () => {
        const col: MovieCollection = {
          id: createId('col'),
          name: trimmed,
          description: description.trim(),
          movieIds: [],
        };
        setState((prev) => ({ ...prev, collections: [...prev.collections, col] }));
      };
      if (!usingSupabase || !supabase) {
        applyLocal();
        return;
      }

      const cloudUid = await ensureCloudWriteSession();
      if (!cloudUid) {
        applyLocal();
        return;
      }
      await supabase.from('collections').insert({
        name: trimmed,
        description: description.trim(),
        movie_ids: [],
        created_by: cloudUid,
      });
      await fetchSupabaseData(true);
    },
    [usingSupabase, ensureCloudWriteSession, fetchSupabaseData]
  );

  const deleteCollection = useCallback(
    async (collectionId: string) => {
      setState((prev) => ({
        ...prev,
        collections: prev.collections.filter((c) => c.id !== collectionId),
      }));

      if (usingSupabase && supabase) {
        const cloudUid = await ensureCloudWriteSession();
        if (!cloudUid) return;
        await supabase.from('collections').delete().eq('id', collectionId);
      }
    },
    [usingSupabase, ensureCloudWriteSession]
  );

  const toggleMovieInCollection = useCallback(
    async (collectionId: string, movieId: string) => {
      let nextMovieIds: string[] = [];

      setState((prev) => ({
        ...prev,
        collections: prev.collections.map((col) => {
          if (col.id !== collectionId) return col;
          const exists = col.movieIds.includes(movieId);
          nextMovieIds = exists
            ? col.movieIds.filter((id) => id !== movieId)
            : [...col.movieIds, movieId];
          return { ...col, movieIds: nextMovieIds };
        }),
      }));

      if (usingSupabase && supabase) {
        const cloudUid = await ensureCloudWriteSession();
        if (!cloudUid) return;
        await supabase
          .from('collections')
          .update({ movie_ids: nextMovieIds })
          .eq('id', collectionId);
      }
    },
    [usingSupabase, ensureCloudWriteSession]
  );

  const addCriterion = useCallback(
    async (name: string, weight: number) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const clamped = Math.max(1, Math.min(100, Math.round(weight)));
      const applyLocal = () => {
        setState((prev) => ({
          ...prev,
          criteria: [...prev.criteria, { id: createId('crit'), name: trimmed, weight: clamped }],
        }));
      };
      if (!usingSupabase || !supabase) {
        applyLocal();
        return;
      }

      const cloudUid = await ensureCloudWriteSession();
      if (!cloudUid) {
        applyLocal();
        return;
      }
      await supabase.from('criteria').insert({
        name: trimmed,
        weight: clamped,
        position: state.criteria.length,
      });
      await fetchSupabaseData(true);
    },
    [usingSupabase, ensureCloudWriteSession, fetchSupabaseData, state.criteria.length]
  );

  const updateCriterion = useCallback(
    async (id: string, name: string, weight: number) => {
      const clamped = Math.max(1, Math.min(100, Math.round(weight)));
      setState((prev) => ({
        ...prev,
        criteria: prev.criteria.map((c) =>
          c.id === id ? { ...c, name: name.trim() || c.name, weight: clamped } : c
        ),
      }));

      if (usingSupabase && supabase) {
        const cloudUid = await ensureCloudWriteSession();
        if (!cloudUid) return;
        await supabase
          .from('criteria')
          .update({ name: name.trim(), weight: clamped })
          .eq('id', id);
      }
    },
    [usingSupabase, ensureCloudWriteSession]
  );

  const deleteCriterion = useCallback(
    async (id: string) => {
      setState((prev) => {
        if (prev.criteria.length <= 1) return prev;
        return {
          ...prev,
          criteria: prev.criteria.filter((c) => c.id !== id),
        };
      });

      if (usingSupabase && supabase) {
        const cloudUid = await ensureCloudWriteSession();
        if (!cloudUid) return;
        await supabase.from('criteria').delete().eq('id', id);
      }
    },
    [usingSupabase, ensureCloudWriteSession]
  );

  const resetCriteriaToDefault = useCallback(() => {
    setState((prev) => ({
      ...prev,
      criteria: SEED_CRITERIA,
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    if (usingSupabase) return;
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_SEED_STATE);
    setCurrentUserId('');
  }, [usingSupabase]);

  return {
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
    dismissCloudWriteNeedsAuth: () => setCloudWriteNeedsAuth(false),
    isSupabaseConfigured,
    usingSupabase,
    localPreviewMode,
    supabaseAuthenticated,
    realtimeConnected,
    enterLocalPreview,
    exitLocalPreview,
    refreshSupabaseData: () => fetchSupabaseData(false),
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
    deleteMovieConnection,
    connectionsTableReady,
  };
}
