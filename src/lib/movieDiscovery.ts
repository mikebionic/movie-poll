import { MediaType } from '../types';

const tmdbApiKey = (import.meta.env.VITE_TMDB_API_KEY || '').trim();
export const isTmdbConfigured = Boolean(tmdbApiKey);

export interface DiscoveredMovie {
  id: string;
  title: string; // English-first title
  titleRu?: string; // Russian title
  originalTitle?: string;
  year?: number;
  runtimeMinutes?: number;
  director?: string;
  externalRating?: string; // e.g. "8.7/10", "74/100", "94%"
  externalRatingSource?: string; // e.g. "IMDb", "Metacritic", "Rotten Tomatoes", "TVMaze", "TMDB"
  imdbId?: string;
  genres?: string[];
  posterUrl?: string;
  description: string; // English-first description
  descriptionRu?: string; // Russian translation description
  externalUrl?: string;
  mediaType: MediaType;
  sourceLabel: string; // e.g. "Wikidata · Wikipedia", "TVMaze", "TMDB"
}

const RATING_SOURCE_MAP: Record<string, string> = {
  Q150248: 'Metacritic',
  Q105584: 'Rotten Tomatoes',
  Q37312: 'IMDb',
  Q2389071: 'Kinopoisk',
  Q20828898: 'TMDB',
  Q18709181: 'Letterboxd',
};

const FILM_INSTANCE_QIDS = new Set([
  'Q11424', // film
  'Q202866', // animated film
  'Q24869', // feature film
  'Q506240', // television film
  'Q93204', // documentary film
  'Q29168811', // animated feature film
  'Q5398426', // television series
  'Q1259759', // miniseries
  'Q581714', // animated series
  'Q63952888', // anime television series
  'Q24862', // short film
]);

const SERIES_INSTANCE_QIDS = new Set([
  'Q5398426',
  'Q1259759',
  'Q581714',
  'Q63952888',
]);

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function hasCyrillic(text: string): boolean {
  return /[а-яА-ЯёЁ]/.test(text);
}

interface WikiSearchPage {
  pageid: number;
  title: string;
  index?: number;
  pageprops?: { wikibase_item?: string };
  thumbnail?: { source: string };
  original?: { source: string };
  extract?: string;
}

interface WikidataClaim {
  mainsnak?: {
    datavalue?: {
      value?: unknown;
    };
  };
  qualifiers?: Record<
    string,
    Array<{
      datavalue?: {
        value?: { id?: string };
      };
    }>
  >;
}

interface WikidataEntity {
  id: string;
  labels?: {
    en?: { value: string };
    ru?: { value: string };
  };
  descriptions?: {
    en?: { value: string };
    ru?: { value: string };
  };
  claims?: Record<string, WikidataClaim[]>;
  sitelinks?: {
    enwiki?: { title: string };
    ruwiki?: { title: string };
  };
}

interface WikiRestSummary {
  title?: string;
  extract?: string;
  thumbnail?: { source?: string };
  originalimage?: { source?: string };
}

async function fetchWikiSummary(lang: 'en' | 'ru', title: string): Promise<WikiRestSummary | null> {
  try {
    const encoded = encodeURIComponent(title.replace(/ /g, '_'));
    const res = await fetch(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encoded}`);
    if (!res.ok) return null;
    return (await res.json()) as WikiRestSummary;
  } catch {
    return null;
  }
}

async function searchWikipediaQids(query: string, lang: 'en' | 'ru', suffix: string): Promise<string[]> {
  try {
    const params = new URLSearchParams({
      action: 'query',
      generator: 'search',
      gsrsearch: `${query} ${suffix}`.trim(),
      gsrlimit: '6',
      prop: 'pageprops',
      ppprop: 'wikibase_item',
      format: 'json',
      origin: '*',
    });
    const res = await fetch(`https://${lang}.wikipedia.org/w/api.php?${params.toString()}`);
    if (!res.ok) return [];
    const data = (await res.json()) as { query?: { pages?: Record<string, WikiSearchPage> } };
    const pages = Object.values(data.query?.pages || {}).sort(
      (a, b) => (a.index ?? 99) - (b.index ?? 99)
    );
    return pages
      .map((p) => p.pageprops?.wikibase_item)
      .filter((qid): qid is string => Boolean(qid));
  } catch {
    return [];
  }
}

async function searchWikidataQids(query: string, lang: 'en' | 'ru'): Promise<string[]> {
  try {
    const params = new URLSearchParams({
      action: 'wbsearchentities',
      search: query,
      language: lang,
      uselang: lang,
      limit: '8',
      format: 'json',
      origin: '*',
    });
    const res = await fetch(`https://www.wikidata.org/w/api.php?${params.toString()}`);
    if (!res.ok) return [];
    const data = (await res.json()) as {
      search?: Array<{ id: string; description?: string }>;
    };
    const items = data.search || [];
    // Prioritize entries whose description mentions film/movie/series/фильм/сериал
    const prioritized = items.filter((item) =>
      /(film|movie|series|miniseries|television|anime|фильм|сериал|мультфильм)/i.test(
        item.description || ''
      )
    );
    return (prioritized.length > 0 ? prioritized : items.slice(0, 4)).map((i) => i.id);
  } catch {
    return [];
  }
}

function getClaimEntityIds(entity: WikidataEntity, prop: string): string[] {
  const claims = entity.claims?.[prop] || [];
  const ids: string[] = [];
  for (const c of claims) {
    const val = c.mainsnak?.datavalue?.value as { id?: string } | undefined;
    if (val?.id) ids.push(val.id);
  }
  return ids;
}

function extractYearFromEntity(entity: WikidataEntity): number | undefined {
  const claims = entity.claims?.P577 || [];
  let earliest: number | undefined;
  for (const c of claims) {
    const val = c.mainsnak?.datavalue?.value as { time?: string } | undefined;
    if (val?.time) {
      const match = val.time.match(/[+-]?(\d{4})/);
      if (match) {
        const y = parseInt(match[1], 10);
        if (y >= 1890 && y <= 2035) {
          if (earliest === undefined || y < earliest) earliest = y;
        }
      }
    }
  }
  return earliest;
}

function extractDurationMinutes(entity: WikidataEntity): number | undefined {
  const claim = entity.claims?.P2047?.[0];
  const val = claim?.mainsnak?.datavalue?.value as { amount?: string } | undefined;
  if (!val?.amount) return undefined;
  const num = Math.round(parseFloat(val.amount));
  return Number.isFinite(num) && num > 0 && num < 1000 ? num : undefined;
}

function extractExternalRating(
  entity: WikidataEntity
): { rating?: string; source?: string } {
  const claims = entity.claims?.P444 || [];
  if (claims.length === 0) return {};

  const parsed: Array<{ rating: string; source: string; priority: number }> = [];
  for (const c of claims) {
    const rawVal = c.mainsnak?.datavalue?.value;
    if (typeof rawVal !== 'string' || !rawVal.trim()) continue;
    const byId = c.qualifiers?.P447?.[0]?.datavalue?.value?.id;
    const source = (byId && RATING_SOURCE_MAP[byId]) || 'Critics';
    const priority =
      source === 'IMDb'
        ? 1
        : source === 'Metacritic'
        ? 2
        : source === 'Rotten Tomatoes'
        ? 3
        : source === 'Kinopoisk'
        ? 4
        : 5;
    parsed.push({ rating: rawVal.trim(), source, priority });
  }

  parsed.sort((a, b) => a.priority - b.priority);
  if (parsed.length === 0) return {};
  return { rating: parsed[0].rating, source: parsed[0].source };
}

async function searchWikidataAndWikipedia(query: string): Promise<DiscoveredMovie[]> {
  const isRu = hasCyrillic(query);

  // Gather candidate QIDs in parallel from Wikidata + Wikipedia
  const [wdQids, enWikiQids, ruWikiQids] = await Promise.all([
    searchWikidataQids(query, isRu ? 'ru' : 'en'),
    searchWikipediaQids(query, 'en', 'film'),
    isRu ? searchWikipediaQids(query, 'ru', 'фильм') : Promise.resolve([]),
  ]);

  const seen = new Set<string>();
  const orderedQids: string[] = [];
  for (const id of [...wdQids, ...enWikiQids, ...ruWikiQids]) {
    if (!seen.has(id)) {
      seen.add(id);
      orderedQids.push(id);
    }
    if (orderedQids.length >= 10) break;
  }

  if (orderedQids.length === 0) return [];

  // Batch fetch full entities from Wikidata
  const entityParams = new URLSearchParams({
    action: 'wbgetentities',
    ids: orderedQids.join('|'),
    props: 'labels|descriptions|claims|sitelinks',
    languages: 'en|ru',
    format: 'json',
    origin: '*',
  });
  const entRes = await fetch(`https://www.wikidata.org/w/api.php?${entityParams.toString()}`);
  if (!entRes.ok) return [];
  const entData = (await entRes.json()) as { entities?: Record<string, WikidataEntity> };
  const entitiesMap = entData.entities || {};

  // Filter strictly to films / TV series
  const mediaEntities: WikidataEntity[] = [];
  for (const qid of orderedQids) {
    const ent = entitiesMap[qid];
    if (!ent) continue;
    const instances = getClaimEntityIds(ent, 'P31');
    const hasImdb = Boolean(ent.claims?.P345?.[0]?.mainsnak?.datavalue?.value);
    const hasDirector = Boolean(ent.claims?.P57?.length);
    const isMediaInstance = instances.some((id) => FILM_INSTANCE_QIDS.has(id));
    const descMatch = /(film|movie|series|television|anime|фильм|сериал)/i.test(
      `${ent.descriptions?.en?.value || ''} ${ent.descriptions?.ru?.value || ''}`
    );

    if (isMediaInstance || (hasImdb && (hasDirector || descMatch))) {
      mediaEntities.push(ent);
    }
    if (mediaEntities.length >= 5) break;
  }

  if (mediaEntities.length === 0) return [];

  // Batch resolve director/creator & genre labels in one Wikidata request
  const relatedQids = new Set<string>();
  for (const ent of mediaEntities) {
    getClaimEntityIds(ent, 'P57')
      .slice(0, 2)
      .forEach((id) => relatedQids.add(id));
    getClaimEntityIds(ent, 'P170')
      .slice(0, 2)
      .forEach((id) => relatedQids.add(id));
    getClaimEntityIds(ent, 'P136')
      .slice(0, 3)
      .forEach((id) => relatedQids.add(id));
  }

  const labelMap: Record<string, { en?: string; ru?: string }> = {};
  if (relatedQids.size > 0) {
    try {
      const labelParams = new URLSearchParams({
        action: 'wbgetentities',
        ids: Array.from(relatedQids).slice(0, 45).join('|'),
        props: 'labels',
        languages: 'en|ru',
        format: 'json',
        origin: '*',
      });
      const labelRes = await fetch(`https://www.wikidata.org/w/api.php?${labelParams.toString()}`);
      if (labelRes.ok) {
        const labelJson = (await labelRes.json()) as { entities?: Record<string, WikidataEntity> };
        for (const [qid, item] of Object.entries(labelJson.entities || {})) {
          labelMap[qid] = {
            en: item.labels?.en?.value,
            ru: item.labels?.ru?.value,
          };
        }
      }
    } catch {
      // ignore label lookup errors
    }
  }

  // Enrich each film with EN & RU Wikipedia summaries + poster URLs in parallel
  const enriched = await Promise.all(
    mediaEntities.map(async (ent): Promise<DiscoveredMovie> => {
      const enWikiTitle = ent.sitelinks?.enwiki?.title;
      const ruWikiTitle = ent.sitelinks?.ruwiki?.title;

      const [enSummary, ruSummary] = await Promise.all([
        enWikiTitle ? fetchWikiSummary('en', enWikiTitle) : Promise.resolve(null),
        ruWikiTitle ? fetchWikiSummary('ru', ruWikiTitle) : Promise.resolve(null),
      ]);

      const instances = getClaimEntityIds(ent, 'P31');
      const isSeries = instances.some((id) => SERIES_INSTANCE_QIDS.has(id));
      const imdbVal = ent.claims?.P345?.[0]?.mainsnak?.datavalue?.value;
      const imdbId = typeof imdbVal === 'string' && imdbVal.startsWith('tt') ? imdbVal : undefined;

      const directorIds = [
        ...getClaimEntityIds(ent, 'P57').slice(0, 2),
        ...(getClaimEntityIds(ent, 'P57').length === 0
          ? getClaimEntityIds(ent, 'P170').slice(0, 2)
          : []),
      ];
      const directorNames = directorIds
        .map((id) => labelMap[id]?.en || labelMap[id]?.ru)
        .filter((n): n is string => Boolean(n));

      const genres = getClaimEntityIds(ent, 'P136')
        .slice(0, 3)
        .map((id) => labelMap[id]?.en)
        .filter((g): g is string => Boolean(g));

      const { rating, source } = extractExternalRating(ent);

      const posterUrl =
        enSummary?.thumbnail?.source ||
        enSummary?.originalimage?.source ||
        ruSummary?.thumbnail?.source ||
        ruSummary?.originalimage?.source;

      const enTitle = ent.labels?.en?.value || enWikiTitle?.replace(/\s*\([^)]*\)$/, '') || ent.labels?.ru?.value || 'Untitled';
      const ruTitle = ent.labels?.ru?.value || ruWikiTitle?.replace(/\s*\([^)]*\)$/, '') || undefined;

      const enDesc =
        enSummary?.extract?.trim() ||
        ent.descriptions?.en?.value ||
        '';
      const ruDesc =
        ruSummary?.extract?.trim() ||
        ent.descriptions?.ru?.value ||
        '';

      return {
        id: `wd-${ent.id}`,
        title: enTitle,
        titleRu: ruTitle && ruTitle !== enTitle ? ruTitle : undefined,
        originalTitle: enTitle,
        year: extractYearFromEntity(ent),
        runtimeMinutes: extractDurationMinutes(ent),
        director: directorNames.length > 0 ? directorNames.join(', ') : undefined,
        externalRating: rating,
        externalRatingSource: source,
        imdbId,
        genres,
        posterUrl,
        description: enDesc,
        descriptionRu: ruDesc || undefined,
        externalUrl: imdbId
          ? `https://www.imdb.com/title/${imdbId}/`
          : enWikiTitle
          ? `https://en.wikipedia.org/wiki/${encodeURIComponent(enWikiTitle.replace(/ /g, '_'))}`
          : undefined,
        mediaType: isSeries ? 'series' : 'movie',
        sourceLabel: 'Wikidata · Wikipedia',
      };
    })
  );

  return enriched;
}

interface TvMazeItem {
  show?: {
    id: number;
    name?: string;
    premiered?: string;
    averageRuntime?: number;
    runtime?: number;
    genres?: string[];
    rating?: { average?: number | null };
    externals?: { imdb?: string | null };
    image?: { medium?: string; original?: string } | null;
    summary?: string | null;
    url?: string;
  };
}

async function searchTvMaze(query: string): Promise<DiscoveredMovie[]> {
  try {
    const res = await fetch(
      `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(query.trim())}`
    );
    if (!res.ok) return [];
    const data = (await res.json()) as TvMazeItem[];
    return data
      .slice(0, 3)
      .filter((item) => Boolean(item.show?.name))
      .map((item): DiscoveredMovie => {
        const s = item.show!;
        const year = s.premiered ? parseInt(s.premiered.slice(0, 4), 10) : undefined;
        const imdbId = s.externals?.imdb || undefined;
        return {
          id: `tvmaze-${s.id}`,
          title: s.name || 'Untitled',
          originalTitle: s.name || undefined,
          year: Number.isFinite(year) ? year : undefined,
          runtimeMinutes: s.averageRuntime || s.runtime || undefined,
          externalRating:
            typeof s.rating?.average === 'number' ? `${s.rating.average.toFixed(1)}/10` : undefined,
          externalRatingSource: typeof s.rating?.average === 'number' ? 'TVMaze' : undefined,
          imdbId,
          genres: s.genres?.slice(0, 3),
          posterUrl: s.image?.original || s.image?.medium || undefined,
          description: s.summary ? stripHtml(s.summary) : '',
          externalUrl: imdbId ? `https://www.imdb.com/title/${imdbId}/` : s.url,
          mediaType: 'series',
          sourceLabel: 'TVMaze',
        };
      });
  } catch {
    return [];
  }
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
  vote_average?: number;
}

async function searchTmdbBilingual(query: string): Promise<DiscoveredMovie[]> {
  if (!isTmdbConfigured) return [];
  try {
    const enParams = new URLSearchParams({
      api_key: tmdbApiKey,
      query: query.trim(),
      language: 'en-US',
      include_adult: 'false',
    });
    const ruParams = new URLSearchParams({
      api_key: tmdbApiKey,
      query: query.trim(),
      language: 'ru-RU',
      include_adult: 'false',
    });

    const [enRes, ruRes] = await Promise.all([
      fetch(`https://api.themoviedb.org/3/search/multi?${enParams.toString()}`),
      fetch(`https://api.themoviedb.org/3/search/multi?${ruParams.toString()}`),
    ]);
    if (!enRes.ok) return [];

    const enData = (await enRes.json()) as { results?: RawTmdbItem[] };
    const ruData = ruRes.ok
      ? ((await ruRes.json()) as { results?: RawTmdbItem[] })
      : { results: [] };

    const ruMap = new Map<number, RawTmdbItem>();
    for (const item of ruData.results || []) {
      ruMap.set(item.id, item);
    }

    return (enData.results || [])
      .filter((item) => item.media_type === 'movie' || item.media_type === 'tv')
      .slice(0, 5)
      .map((item): DiscoveredMovie => {
        const ruItem = ruMap.get(item.id);
        const dateStr = item.release_date || item.first_air_date || '';
        const parsedYear = dateStr ? parseInt(dateStr.slice(0, 4), 10) : undefined;
        const enTitle = item.title || item.name || 'Untitled';
        const ruTitle = ruItem?.title || ruItem?.name;

        return {
          id: `tmdb-${item.id}`,
          title: enTitle,
          titleRu: ruTitle && ruTitle !== enTitle ? ruTitle : undefined,
          originalTitle: item.original_title || item.original_name || enTitle,
          year: Number.isFinite(parsedYear) ? parsedYear : undefined,
          externalRating:
            typeof item.vote_average === 'number' && item.vote_average > 0
              ? `${item.vote_average.toFixed(1)}/10`
              : undefined,
          externalRatingSource:
            typeof item.vote_average === 'number' && item.vote_average > 0 ? 'TMDB' : undefined,
          posterUrl: item.poster_path
            ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
            : undefined,
          description: item.overview || '',
          descriptionRu: ruItem?.overview || undefined,
          mediaType: item.media_type === 'tv' ? 'series' : 'movie',
          sourceLabel: 'TMDB',
        };
      });
  } catch {
    return [];
  }
}

interface ItunesMovieItem {
  trackId?: number;
  trackName?: string;
  artistName?: string;
  releaseDate?: string;
  trackTimeMillis?: number;
  primaryGenreName?: string;
  artworkUrl100?: string;
  longDescription?: string;
  shortDescription?: string;
  trackViewUrl?: string;
}

async function searchItunesMovies(query: string): Promise<DiscoveredMovie[]> {
  try {
    const params = new URLSearchParams({
      term: query.trim(),
      media: 'movie',
      entity: 'movie',
      limit: '5',
      country: 'us',
    });
    const res = await fetch(`https://itunes.apple.com/search?${params.toString()}`);
    if (!res.ok) return [];
    const data = (await res.json()) as { results?: ItunesMovieItem[] };
    return (data.results || [])
      .filter((item) => Boolean(item.trackName))
      .map((item): DiscoveredMovie => {
        const year = item.releaseDate ? parseInt(item.releaseDate.slice(0, 4), 10) : undefined;
        const runtimeMinutes = item.trackTimeMillis
          ? Math.round(item.trackTimeMillis / 60000)
          : undefined;
        const posterUrl = item.artworkUrl100
          ? item.artworkUrl100.replace(/100x100bb/g, '600x900bb')
          : undefined;
        return {
          id: `itunes-${item.trackId || item.trackName}`,
          title: item.trackName || 'Untitled',
          originalTitle: item.trackName || undefined,
          year: Number.isFinite(year) ? year : undefined,
          runtimeMinutes: runtimeMinutes && runtimeMinutes > 0 ? runtimeMinutes : undefined,
          director: item.artistName || undefined,
          genres: item.primaryGenreName ? [item.primaryGenreName] : undefined,
          posterUrl,
          description: item.longDescription || item.shortDescription || '',
          externalUrl: item.trackViewUrl || undefined,
          mediaType: 'movie',
          sourceLabel: 'Apple iTunes',
        };
      });
  } catch {
    return [];
  }
}

/**
 * Searches open public movie databases (Wikidata + Wikipedia EN/RU + Apple iTunes + TVMaze,
 * plus optional TMDB if configured) and deduplicates by IMDb ID or normalized title+year.
 */
export async function discoverMoviesFromOpenDbs(query: string): Promise<DiscoveredMovie[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const [wdResults, itunesResults, tvResults, tmdbResults] = await Promise.all([
    searchWikidataAndWikipedia(trimmed),
    searchItunesMovies(trimmed),
    searchTvMaze(trimmed),
    searchTmdbBilingual(trimmed),
  ]);

  const combined: DiscoveredMovie[] = [];
  const seenKeys = new Set<string>();

  const pushUnique = (item: DiscoveredMovie) => {
    const imdbKey = item.imdbId ? `imdb:${item.imdbId}` : '';
    const titleKey = `t:${item.title.toLowerCase().trim()}:${item.year || ''}`;
    if ((imdbKey && seenKeys.has(imdbKey)) || seenKeys.has(titleKey)) {
      const existing = combined.find(
        (m) =>
          (imdbKey && m.imdbId === item.imdbId) ||
          `${m.title.toLowerCase().trim()}:${m.year || ''}` ===
            `${item.title.toLowerCase().trim()}:${item.year || ''}`
      );
      if (existing) {
        // Prefer high-res Apple/TMDB posters over Wikipedia thumbnails
        if (
          item.posterUrl &&
          (!existing.posterUrl || existing.posterUrl.includes('wikimedia.org'))
        ) {
          existing.posterUrl = item.posterUrl;
        }
        if (!existing.titleRu && item.titleRu) existing.titleRu = item.titleRu;
        if (!existing.descriptionRu && item.descriptionRu)
          existing.descriptionRu = item.descriptionRu;
        if (!existing.description && item.description) existing.description = item.description;
        if (!existing.director && item.director) existing.director = item.director;
        if (!existing.externalRating && item.externalRating) {
          existing.externalRating = item.externalRating;
          existing.externalRatingSource = item.externalRatingSource;
        }
        if (!existing.runtimeMinutes && item.runtimeMinutes)
          existing.runtimeMinutes = item.runtimeMinutes;
        if (!existing.imdbId && item.imdbId) existing.imdbId = item.imdbId;
      }
      return;
    }
    if (imdbKey) seenKeys.add(imdbKey);
    seenKeys.add(titleKey);
    combined.push(item);
  };

  for (const item of [...tmdbResults, ...itunesResults, ...wdResults, ...tvResults]) {
    pushUnique(item);
  }

  return combined.slice(0, 8);
}
