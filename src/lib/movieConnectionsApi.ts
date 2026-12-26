import { DiscoveredMovie, discoverMoviesFromOpenDbs } from './movieDiscovery';
import { Movie } from '../types';

export interface DiscoveredInternalLink {
  targetMovieId: string;
  strength: number;
  connectionType: 'plot_motif' | 'wikidata' | 'director';
  reason: string;
  reasonRu: string;
  sharedSubjects: string[];
}

export interface ExternalPlotSuggestion {
  wikidataId: string;
  imdbId?: string;
  title: string;
  year?: number;
  director?: string;
  posterUrl?: string;
  sharedSubjects: string[];
  reason: string;
  reasonRu: string;
  strength: number;
  externalUrl?: string;
  mediaType: 'movie' | 'series';
}

export interface MovieConnectionScanResult {
  movieId: string;
  subjects: string[]; // Plot motifs / main subjects discovered from Wikidata
  subgenres: string[];
  internalLinks: DiscoveredInternalLink[];
  externalSuggestions: ExternalPlotSuggestion[];
}

// Generic Wikidata subjects/genres that are too broad to create meaningful storyline links
const BROAD_WIKIDATA_TERMS = new Set([
  'drama',
  'drama film',
  'feature film',
  'film',
  'motion picture',
  'action film',
  'action thriller',
  'comedy film',
  'comedy drama',
  'comedy-drama',
  'adventure film',
  'thriller film',
  'suspense film',
  'crime film',
  'mystery film',
  'horror film',
  'science fiction film',
  'fantasy film',
  'romance film',
  'historical film',
  'historical drama',
  'historical drama film',
  'flashback film',
  'independent film',
  'television series',
  'drama television series',
  'english-language film',
  'american film',
  'british film',
  'french film',
  'film based on a novel',
  'film adaptation',
  'fiction',
  'human',
  'life',
  'death',
  'love',
  'family',
  'man',
  'woman',
  'friendship',
  'police procedural film',
]);

// Cache per movieId for current session so re-focusing is instant (only caches non-empty successes)
const scanCache = new Map<string, MovieConnectionScanResult>();

interface WikidataBindingValue {
  value: string;
}

interface WikidataSparqlResponse {
  results?: {
    bindings?: Array<Record<string, WikidataBindingValue>>;
  };
}

function normalizeTitleKey(title: string): string {
  return title
    .replace(/\s*\((?:\d{4}\s+)?(?:film|movie|tv series|television series|miniseries|anime)\)\s*$/i, '')
    .toLowerCase()
    .replace(/[^a-z0-9а-яё\s]/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripWikiTitleDisambig(title: string): string {
  return title
    .replace(/\s*\((?:\d{4}\s+)?(?:film|movie|tv series|television series|miniseries|anime|franchise)\)\s*$/i, '')
    .trim();
}

function parseYearFromDescription(desc?: string): number | undefined {
  if (!desc) return undefined;
  const match = desc.match(/\b(19\d{2}|20\d{2})\b/);
  if (!match) return undefined;
  const num = parseInt(match[1], 10);
  return num >= 1910 && num <= 2035 ? num : undefined;
}

function parseDirectorFromDescription(desc?: string): string | undefined {
  if (!desc) return undefined;
  const match = desc.match(/(?:film|miniseries|series)\s+(?:directed\s+)?by\s+([^,(;]+)/i);
  return match?.[1]?.trim() || undefined;
}

function isFilmOrSeriesWikiPage(title: string, desc?: string): boolean {
  const d = (desc || '').trim();
  const t = title.trim();
  if (!d) return false;
  // Reject non-work titles (lists, soundtracks, characters, books, festivals, disambiguations)
  if (/^(list of|category:|portal:|template:|index of)/i.test(t)) return false;
  if (
    /\((soundtrack|score|album|character|novel|book|comic|video game|franchise|film series|episode|season|company|studio|disambiguation|genre)\)$/i.test(
      t
    )
  ) {
    return false;
  }
  if (/\b(accolades|awards|discography|filmography|soundtrack|film festival|interpretations)\b/i.test(t)) {
    return false;
  }
  // Reject descriptions that describe a genre, person, character, festival, episode, company, soundtrack, or book
  if (/\b(film|television)\s+(genre|subgenre)\b/i.test(d)) return false;
  if (/^(version of|type of|genre of|subgenre of|overview of|history of|list of)/i.test(d)) {
    return false;
  }
  if (
    /^(?:[a-z\-\s]{0,35}\b)?(actor|actress|animator|critic|film critic|filmmaker|film director|director|producer|screenwriter|writer|author|composer|editor|cinematographer|distributor|film distributor|fictional character|character|soundtrack|album|film score|film genre|television genre|genre|film production|film distribution|production company|distribution company|media franchise|film series|television episode|episode of|season of|novel|book|comic|video game|film festival|award|awards|list of)\b/i.test(
      d
    )
  ) {
    return false;
  }
  if (
    /\b(soundtrack album|film festival|television episode|season of|fictional character|film genre|production company|distribution company|film distributor|film critic|media franchise)\b/i.test(
      d
    )
  ) {
    return false;
  }
  return /\b(film|movie|television series|tv series|miniseries|anime|animated series|television film|drama series|thriller series|sci-fi series|science fiction series|comedy series|horror series|web series)\b/i.test(
    d
  );
}

async function runSparqlQuery(sparql: string, usePost = false): Promise<WikidataSparqlResponse | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    try {
      const res = usePost
        ? await fetch('https://query.wikidata.org/sparql', {
            method: 'POST',
            headers: {
              Accept: 'application/sparql-results+json',
              'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: new URLSearchParams({ query: sparql, format: 'json' }).toString(),
            signal: controller.signal,
          })
        : await fetch(
            `https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(sparql)}`,
            {
              headers: { Accept: 'application/sparql-results+json' },
              signal: controller.signal,
            }
          );
      if (!res.ok) return null;
      return (await res.json()) as WikidataSparqlResponse;
    } finally {
      clearTimeout(timer);
    }
  } catch {
    return null;
  }
}

interface ResolvedMovieMeta {
  qid: string;
  enwikiSlug?: string;
  subjects: Array<{ qid: string; label: string }>;
  subgenres: Array<{ qid: string; label: string }>;
  seriesIds: Array<{ qid: string; label: string }>;
  directors: Array<{ qid: string; label: string }>;
}

/**
 * Resolves a movie to its Wikidata Q-ID, English Wikipedia slug, main plot subjects (P921),
 * specific subgenres (P136), franchise/series (P179), and director (P57) in one fast (~200ms) call.
 */
async function resolveMovieKnowledgeMeta(movie: Movie): Promise<ResolvedMovieMeta | null> {
  let qid: string | null = null;
  let enwikiSlug: string | undefined;
  const subjects: Array<{ qid: string; label: string }> = [];
  const subgenres: Array<{ qid: string; label: string }> = [];
  const seriesIds: Array<{ qid: string; label: string }> = [];
  const directors: Array<{ qid: string; label: string }> = [];

  const ingestRows = (bindings: Array<Record<string, WikidataBindingValue>>) => {
    for (const row of bindings) {
      if (!enwikiSlug && row.enwiki?.value?.includes('/wiki/')) {
        enwikiSlug = decodeURIComponent(row.enwiki.value.split('/wiki/')[1]);
      }
      const prop = row.prop?.value;
      const valQid = row.val?.value?.match(/(Q\d+)$/)?.[1];
      const label = row.valLabel?.value?.trim() || '';
      if (!valQid || !label || /^Q\d+$/.test(label)) continue;

      if (prop === 'director') {
        if (!directors.some((d) => d.qid === valQid)) directors.push({ qid: valQid, label });
        continue;
      }

      if (BROAD_WIKIDATA_TERMS.has(label.toLowerCase())) continue;

      if (prop === 'subject' && !subjects.some((s) => s.qid === valQid)) {
        subjects.push({ qid: valQid, label });
      } else if (prop === 'genre' && !subgenres.some((g) => g.qid === valQid)) {
        subgenres.push({ qid: valQid, label });
      } else if (prop === 'series' && !seriesIds.some((s) => s.qid === valQid)) {
        seriesIds.push({ qid: valQid, label });
      }
    }
  };

  const cleanImdb = movie.imdbId?.trim();
  if (cleanImdb && /^tt\d+$/i.test(cleanImdb)) {
    const sparql = `
      SELECT ?item ?enwiki ?prop ?val ?valLabel WHERE {
        ?item wdt:P345 "${cleanImdb}" .
        OPTIONAL { ?enwiki schema:about ?item ; schema:isPartOf <https://en.wikipedia.org/> . }
        OPTIONAL {
          { ?item wdt:P921 ?val . BIND("subject" AS ?prop) }
          UNION
          { ?item wdt:P136 ?val . BIND("genre" AS ?prop) }
          UNION
          { ?item wdt:P179 ?val . BIND("series" AS ?prop) }
          UNION
          { ?item wdt:P57 ?val . BIND("director" AS ?prop) }
        }
        SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
      } LIMIT 55
    `;
    const json = await runSparqlQuery(sparql, false);
    const bindings = json?.results?.bindings || [];
    if (bindings.length > 0) {
      qid = bindings[0]?.item?.value?.match(/(Q\d+)$/)?.[1] || null;
      ingestRows(bindings);
    }
  }

  // Fallback by title via Wikidata search API if no IMDb ID or not resolved
  if (!qid) {
    try {
      const query = movie.originalTitle || movie.title;
      const res = await fetch(
        `https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(
          query
        )}&language=en&limit=6&format=json&origin=*`
      );
      if (res.ok) {
        const data = (await res.json()) as {
          search?: Array<{ id: string; label?: string; description?: string }>;
        };
        const candidates = data.search || [];
        const filmLike = candidates.find((c) =>
          /(film|movie|television|series|anime|miniseries)/i.test(c.description || '')
        );
        qid = (filmLike || candidates[0])?.id || null;
      }
    } catch {
      return null;
    }

    if (qid) {
      const sparql = `
        SELECT ?enwiki ?prop ?val ?valLabel WHERE {
          OPTIONAL { ?enwiki schema:about wd:${qid} ; schema:isPartOf <https://en.wikipedia.org/> . }
          OPTIONAL {
            { wd:${qid} wdt:P921 ?val . BIND("subject" AS ?prop) }
            UNION
            { wd:${qid} wdt:P136 ?val . BIND("genre" AS ?prop) }
            UNION
            { wd:${qid} wdt:P179 ?val . BIND("series" AS ?prop) }
            UNION
            { wd:${qid} wdt:P57 ?val . BIND("director" AS ?prop) }
          }
          SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
        } LIMIT 55
      `;
      const json = await runSparqlQuery(sparql, false);
      ingestRows(json?.results?.bindings || []);
    }
  }

  if (!qid) return null;
  return { qid, enwikiSlug, subjects, subgenres, seriesIds, directors };
}

/**
 * Track A: Fast (~0.4s) club-scoped Wikidata SPARQL query via POST.
 * Checks ONLY movies already in the club's mediathek (by IMDb ID) for shared
 * plot motifs (P921), specific subgenres (P136), franchises/series (P179), and director (P57).
 */
async function findClubLinksViaWikidata(
  movie: Movie,
  meta: ResolvedMovieMeta,
  allClubMovies: Movie[],
  clubByImdb: Map<string, Movie>
): Promise<DiscoveredInternalLink[]> {
  const clauses: string[] = [];
  if (meta.seriesIds.length > 0) {
    const vals = meta.seriesIds.slice(0, 3).map((s) => `wd:${s.qid}`).join(' ');
    clauses.push(`{ VALUES ?topic { ${vals} } ?other wdt:P179 ?topic . BIND(6 AS ?w) }`);
  }
  if (meta.directors.length > 0) {
    const vals = meta.directors.slice(0, 2).map((d) => `wd:${d.qid}`).join(' ');
    clauses.push(`{ VALUES ?topic { ${vals} } ?other wdt:P57 ?topic . BIND(5 AS ?w) }`);
  }
  if (meta.subjects.length > 0) {
    const vals = meta.subjects.slice(0, 5).map((s) => `wd:${s.qid}`).join(' ');
    clauses.push(`{ VALUES ?topic { ${vals} } ?other wdt:P921 ?topic . BIND(4 AS ?w) }`);
  }
  if (meta.subgenres.length > 0) {
    const vals = meta.subgenres.slice(0, 5).map((g) => `wd:${g.qid}`).join(' ');
    clauses.push(`{ VALUES ?topic { ${vals} } ?other wdt:P136 ?topic . BIND(2 AS ?w) }`);
  }
  if (clauses.length === 0) return [];

  const selfImdb = movie.imdbId?.trim().toLowerCase() || '';
  const clubImdbs = allClubMovies
    .filter((m) => m.id !== movie.id && m.imdbId && /^tt\d+$/i.test(m.imdbId.trim()))
    .map((m) => m.imdbId!.trim())
    .filter((id) => id.toLowerCase() !== selfImdb)
    .slice(0, 340);

  if (clubImdbs.length === 0) return [];

  const valuesClause = clubImdbs.map((id) => `"${id}"`).join(' ');
  const unionBlock = clauses.length === 1 ? clauses[0] : `{ ${clauses.join(' UNION ')} }`;
  const sparql = `
    SELECT ?otherImdb
           (GROUP_CONCAT(DISTINCT ?topicLabel; separator="|") AS ?topics)
           (SUM(?w) AS ?score)
    WHERE {
      VALUES ?otherImdb { ${valuesClause} }
      ?other wdt:P345 ?otherImdb .
      ${unionBlock}
      SERVICE wikibase:label {
        bd:serviceParam wikibase:language "en".
        ?topic rdfs:label ?topicLabel .
      }
    }
    GROUP BY ?otherImdb
    ORDER BY DESC(?score)
    LIMIT 12
  `;

  const json = await runSparqlQuery(sparql, true);
  if (!json) return [];

  const links: DiscoveredInternalLink[] = [];
  for (const row of json.results?.bindings || []) {
    const imdb = row.otherImdb?.value?.trim().toLowerCase();
    if (!imdb) continue;
    const matchedClub = clubByImdb.get(imdb);
    if (!matchedClub) continue;

    const scoreNum = parseInt(row.score?.value || '0', 10);
    const rawTopics = (row.topics?.value || '')
      .split('|')
      .map((s) => s.trim())
      .filter((s) => s && !/^Q\d+$/.test(s) && !BROAD_WIKIDATA_TERMS.has(s.toLowerCase()));
    const uniqueTopics = Array.from(new Set(rawTopics)).slice(0, 3);

    // Require a real plot subject / series / director match (score >= 4) OR >= 2 specific subgenres
    if (scoreNum < 4 && uniqueTopics.length < 2) continue;

    const topicSummary = uniqueTopics.length > 0 ? uniqueTopics.join(' · ') : 'Shared plot motif';
    const strength = Math.max(62, Math.min(96, 56 + scoreNum * 4));

    links.push({
      targetMovieId: matchedClub.id,
      strength,
      connectionType: 'wikidata',
      reason: `Plot motif: ${topicSummary}`,
      reasonRu: `Сюжетный мотив: ${topicSummary}`,
      sharedSubjects: uniqueTopics,
    });
  }

  return links;
}

interface WikiSearchPage {
  index?: number;
  title?: string;
  description?: string;
  pageprops?: { wikibase_item?: string };
  thumbnail?: { source?: string };
}

async function queryWikipediaSearchPages(searchQuery: string, limit = 28): Promise<WikiSearchPage[]> {
  try {
    const url =
      `https://en.wikipedia.org/w/api.php?action=query&generator=search` +
      `&gsrsearch=${encodeURIComponent(searchQuery)}` +
      `&gsrlimit=${limit}&prop=pageprops|description|pageimages&piprop=thumbnail&pithumbsize=320` +
      `&format=json&origin=*`;

    const res = await fetch(url);
    if (!res.ok) return [];

    const json = (await res.json()) as {
      query?: { pages?: Record<string, WikiSearchPage> };
    };

    return Object.values(json.query?.pages || {}).sort((a, b) => (a.index ?? 99) - (b.index ?? 99));
  } catch {
    return [];
  }
}

/**
 * Track B + Fallback Track C: Fast Wikipedia semantic `morelike:` discovery + topic/director
 * fallback (CORS-open, zero API key). Guarantees external "Recommended with it -> + Add & Link"
 * results even for series or brand-new releases where `morelike:` returns mostly cast/festivals.
 */
async function findRelatedFilmsViaWikipedia(
  movie: Movie,
  meta: ResolvedMovieMeta | null,
  clubByTitle: Map<string, Movie>
): Promise<{
  internalLinks: DiscoveredInternalLink[];
  externalSuggestions: ExternalPlotSuggestion[];
}> {
  const internalLinks: DiscoveredInternalLink[] = [];
  const externalSuggestions: ExternalPlotSuggestion[] = [];
  const selfKey = normalizeTitleKey(movie.originalTitle || movie.title);
  const seenInternal = new Set<string>();
  const seenExternal = new Set<string>();

  const ingestWikiPages = (pages: WikiSearchPage[], fallbackReasonEn: string, fallbackReasonRu: string) => {
    for (const page of pages) {
      const rawTitle = page.title?.trim() || '';
      const desc = page.description?.trim() || '';
      if (!rawTitle || !isFilmOrSeriesWikiPage(rawTitle, desc)) continue;

      const displayTitle = stripWikiTitleDisambig(rawTitle);
      const titleKey = normalizeTitleKey(displayTitle);
      if (!titleKey || titleKey === selfKey) continue;

      const matchedClub = clubByTitle.get(titleKey);
      const rankBonus = Math.max(0, 18 - (page.index ?? 10));

      if (matchedClub) {
        if (!seenInternal.has(matchedClub.id)) {
          seenInternal.add(matchedClub.id);
          internalLinks.push({
            targetMovieId: matchedClub.id,
            strength: Math.max(70, Math.min(92, 72 + rankBonus)),
            connectionType: 'plot_motif',
            reason: fallbackReasonEn,
            reasonRu: fallbackReasonRu,
            sharedSubjects: [],
          });
        }
      } else if (externalSuggestions.length < 6 && !seenExternal.has(titleKey)) {
        seenExternal.add(titleKey);
        const year = parseYearFromDescription(desc);
        const director = parseDirectorFromDescription(desc);
        const isSeries = /\b(series|miniseries|television)\b/i.test(desc);
        const qid = page.pageprops?.wikibase_item || `wiki-${titleKey}`;

        externalSuggestions.push({
          wikidataId: qid,
          title: displayTitle,
          year,
          director,
          posterUrl: page.thumbnail?.source,
          sharedSubjects: [],
          reason: desc || fallbackReasonEn,
          reasonRu: desc || fallbackReasonRu,
          strength: Math.max(68, Math.min(90, 70 + rankBonus)),
          externalUrl: `https://en.wikipedia.org/wiki/${encodeURIComponent(rawTitle.replace(/ /g, '_'))}`,
          mediaType: isSeries ? 'series' : 'movie',
        });
      }
    }
  };

  // Resolve Wikipedia slug if Wikidata didn't provide one
  let slug = meta?.enwikiSlug;
  if (!slug) {
    try {
      const mediaWord = movie.mediaType === 'series' ? 'television series' : 'film';
      const searchTerm = `${movie.originalTitle || movie.title}${movie.year ? ` ${movie.year}` : ''} ${mediaWord}`;
      const srRes = await fetch(
        `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
          searchTerm
        )}&srlimit=3&format=json&origin=*`
      );
      if (srRes.ok) {
        const srJson = (await srRes.json()) as {
          query?: { search?: Array<{ title: string }> };
        };
        slug = srJson.query?.search?.[0]?.title;
      }
    } catch {
      // proceed to fallback search
    }
  }

  // Track B: Wikipedia `morelike:` semantic similarity on the article itself
  if (slug) {
    const cleanSlug = slug.replace(/\s+/g, '_');
    const pages = await queryWikipediaSearchPages(`morelike:${cleanSlug}`, 30);
    ingestWikiPages(pages, 'Related storyline & themes', 'Близкий сюжет и темы');
  }

  // Track C fallback: If `morelike:` yielded fewer than 4 external recommendations (common for TV series,
  // recent releases like Flow/Anora, or classics whose morelike results are mostly cast/awards),
  // query Wikipedia by the movie's specific plot subjects, subgenres, or director!
  if (externalSuggestions.length < 4) {
    const isSeries = movie.mediaType === 'series' || /TV_series|miniseries/i.test(slug || '');
    const mediaTag = isSeries ? '"television series"' : 'film';
    const fallbackQueries: Array<{ q: string; reasonEn: string; reasonRu: string }> = [];

    const topSubjects = (meta?.subjects || []).map((s) => s.label).slice(0, 2);
    const topSubgenres = (meta?.subgenres || []).map((g) => g.label).slice(0, 2);

    if (topSubjects.length > 0 && topSubgenres.length > 0) {
      const label = `${topSubjects[0]} · ${topSubgenres[0]}`;
      fallbackQueries.push({
        q: `${topSubjects[0]} ${topSubgenres[0]} ${mediaTag}`,
        reasonEn: `Plot motif: ${label}`,
        reasonRu: `Сюжетный мотив: ${label}`,
      });
    } else if (topSubgenres.length > 0) {
      const label = topSubgenres.join(' · ');
      fallbackQueries.push({
        q: `"${topSubgenres[0]}" ${mediaTag}`,
        reasonEn: `Genre & tone: ${label}`,
        reasonRu: `Жанр и атмосфера: ${label}`,
      });
    } else if (topSubjects.length > 0) {
      fallbackQueries.push({
        q: `"${topSubjects[0]}" ${mediaTag}`,
        reasonEn: `Plot motif: ${topSubjects[0]}`,
        reasonRu: `Сюжетный мотив: ${topSubjects[0]}`,
      });
    }

    const dirName = (meta?.directors?.[0]?.label || movie.director || '').split(',')[0]?.trim();
    if (dirName) {
      fallbackQueries.push({
        q: `"${dirName}" ${mediaTag}`,
        reasonEn: `Same director: ${dirName}`,
        reasonRu: `Тот же режиссёр: ${dirName}`,
      });
    }

    // Last-resort fallback from movie genres or title keywords
    if (fallbackQueries.length === 0) {
      const firstGenre = (movie.genres || []).find((g) => g.trim().length > 2);
      const q = firstGenre ? `"${firstGenre}" ${mediaTag}` : `${movie.title} ${mediaTag}`;
      fallbackQueries.push({
        q,
        reasonEn: 'Related storyline & tone',
        reasonRu: 'Близкий сюжет и атмосфера',
      });
    }

    for (const fq of fallbackQueries) {
      if (externalSuggestions.length >= 6) break;
      const pages = await queryWikipediaSearchPages(fq.q, 18);
      ingestWikiPages(pages, fq.reasonEn, fq.reasonRu);
    }
  }

  return { internalLinks, externalSuggestions };
}

/**
 * Discovers plot motifs, internal club connections, and external "Add & Link" film suggestions
 * using fast (<1.5s) CORS-open Wikidata + Wikipedia APIs with zero API keys.
 */
export async function discoverStorylineConnections(
  movie: Movie,
  allClubMovies: Movie[],
  forceRefresh = false
): Promise<MovieConnectionScanResult> {
  if (!forceRefresh) {
    const cached = scanCache.get(movie.id);
    if (cached) return cached;
  }

  // Build O(1) lookup tables for existing club movies (by IMDb ID and normalized title)
  const clubByImdb = new Map<string, Movie>();
  const clubByTitle = new Map<string, Movie>();
  for (const m of allClubMovies) {
    if (m.id === movie.id) continue;
    if (m.imdbId) clubByImdb.set(m.imdbId.trim().toLowerCase(), m);
    clubByTitle.set(normalizeTitleKey(m.title), m);
    if (m.originalTitle) clubByTitle.set(normalizeTitleKey(m.originalTitle), m);
  }

  const meta = await resolveMovieKnowledgeMeta(movie);

  // Run Track A (club-scoped Wikidata P921/P136/P179/P57) and Track B+C (Wikipedia semantic film graph + topic fallback) in parallel
  const [wdClubLinks, wikiRes] = await Promise.all([
    meta ? findClubLinksViaWikidata(movie, meta, allClubMovies, clubByImdb) : Promise.resolve([]),
    findRelatedFilmsViaWikipedia(movie, meta, clubByTitle),
  ]);

  // Merge internal links (preferring richer Wikidata motif reasons, boosted when Wikipedia agrees!)
  const mergedInternal = new Map<string, DiscoveredInternalLink>();
  for (const link of wdClubLinks) {
    mergedInternal.set(link.targetMovieId, link);
  }
  for (const wLink of wikiRes.internalLinks) {
    const existing = mergedInternal.get(wLink.targetMovieId);
    if (existing) {
      mergedInternal.set(wLink.targetMovieId, {
        ...existing,
        strength: Math.min(98, existing.strength + 8),
      });
    } else {
      mergedInternal.set(wLink.targetMovieId, wLink);
    }
  }

  const combinedTopics = meta
    ? Array.from(
        new Set([...meta.subjects.map((s) => s.label), ...meta.subgenres.map((g) => g.label)])
      )
    : [];

  const result: MovieConnectionScanResult = {
    movieId: movie.id,
    subjects: combinedTopics,
    subgenres: meta ? meta.subgenres.map((g) => g.label) : [],
    internalLinks: Array.from(mergedInternal.values())
      .sort((a, b) => b.strength - a.strength)
      .slice(0, 10),
    externalSuggestions: wikiRes.externalSuggestions,
  };

  // Only cache when we actually got external suggestions or internal links back
  if (result.externalSuggestions.length > 0 || result.internalLinks.length > 0) {
    scanCache.set(movie.id, result);
  }

  return result;
}

/**
 * Enriches an external plot suggestion using open movie databases (poster, EN+RU synopsis, IMDb rating)
 * right before adding it into the club mediathek and creating the connection.
 */
export async function enrichExternalSuggestion(
  suggestion: ExternalPlotSuggestion
): Promise<DiscoveredMovie> {
  try {
    const matches = await discoverMoviesFromOpenDbs(
      suggestion.year ? `${suggestion.title} ${suggestion.year}` : suggestion.title
    );
    const exact =
      matches.find((m) => suggestion.imdbId && m.imdbId === suggestion.imdbId) ||
      matches.find((m) => normalizeTitleKey(m.title) === normalizeTitleKey(suggestion.title)) ||
      matches[0];
    if (exact) {
      return {
        ...exact,
        imdbId: exact.imdbId || suggestion.imdbId,
        director: exact.director || suggestion.director,
        year: exact.year || suggestion.year,
        posterUrl: exact.posterUrl || suggestion.posterUrl,
      };
    }
  } catch {
    // fall back to discovered metadata
  }

  return {
    id: `wd-${suggestion.wikidataId}`,
    title: suggestion.title,
    originalTitle: suggestion.title,
    year: suggestion.year,
    director: suggestion.director,
    imdbId: suggestion.imdbId,
    posterUrl: suggestion.posterUrl,
    description: `${suggestion.reason}.`,
    externalUrl: suggestion.externalUrl,
    mediaType: suggestion.mediaType,
    sourceLabel: 'Wikidata',
  };
}
