import { Language, Movie, SmartScoreBreakdown } from '../types';
import { getMovieDisplayText } from './i18n';

export const CANONICAL_SITE_URL = 'https://mikebionic.github.io/movie-poll';

const DEFAULT_TITLE = 'CinemaPoll | Collaborative Movie Lists & Smart Ratings';
const DEFAULT_DESCRIPTION =
  'Rate films with multi-criteria Bayesian SmartScore, award Medals of Honour, and explore storyline connections with your movie club.';
const DEFAULT_OG_IMAGE = `${CANONICAL_SITE_URL}/og-cover.png`;

/**
 * Returns the shareable URL for a specific movie.
 * On GitHub Pages (`mikebionic.github.io/movie-poll`), points to the static pre-rendered
 * OpenGraph / Apple iMessage / Facebook preview page (`/m/<movieId>/`), which renders
 * that exact movie's poster & metadata to social scrapers and redirects users into the app.
 */
export function getMovieShareUrl(movieId: string): string {
  const encoded = encodeURIComponent(movieId);
  if (typeof window === 'undefined') {
    return `${CANONICAL_SITE_URL}/m/${encoded}/`;
  }

  const { hostname, origin, pathname } = window.location;
  if (hostname === 'mikebionic.github.io' || pathname.startsWith('/movie-poll')) {
    return `${CANONICAL_SITE_URL}/m/${encoded}/`;
  }

  const cleanPath = pathname.replace(/\/m\/[^/?#]+\/?$/, '/');
  return `${origin}${cleanPath}?movie=${encoded}`;
}

/**
 * Extracts a deep-linked movie ID from `?movie=<id>` or `/m/<id>/` (GitHub Pages 404 fallback).
 */
export function parseMovieIdFromLocation(): string | null {
  if (typeof window === 'undefined') return null;

  try {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get('movie');
    if (fromQuery && fromQuery.trim()) {
      return fromQuery.trim();
    }

    const match = window.location.pathname.match(/\/m\/([^/?#]+)\/?$/);
    if (match && match[1]) {
      return decodeURIComponent(match[1]).trim() || null;
    }
  } catch {
    // ignore malformed URLs
  }

  return null;
}

/**
 * Keeps the browser URL synchronized with the currently open movie modal without reloading
 * or resetting scroll position.
 */
export function syncUrlWithMovieId(movieId: string | null): void {
  if (typeof window === 'undefined') return;

  try {
    const url = new URL(window.location.href);
    const normalizedPath = url.pathname.replace(/\/m\/[^/?#]+\/?$/, '/');
    if (normalizedPath !== url.pathname) {
      url.pathname = normalizedPath;
    }

    if (movieId) {
      url.searchParams.set('movie', movieId);
    } else {
      url.searchParams.delete('movie');
    }

    const nextRelative = `${url.pathname}${url.search}${url.hash}`;
    const currentRelative = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (nextRelative !== currentRelative) {
      window.history.replaceState(window.history.state, '', nextRelative);
    }
  } catch {
    // ignore history errors in sandboxed contexts
  }
}

/**
 * Copies text to clipboard with an iframe-safe textarea fallback.
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to textarea copy
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

function setMetaTag(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/**
 * Dynamically updates document title, canonical link, and OpenGraph / Twitter meta tags
 * when opening or closing a movie modal.
 */
export function syncDocumentMovieMeta(
  movie: Movie | null,
  lang: Language,
  breakdown?: SmartScoreBreakdown
): void {
  if (typeof document === 'undefined') return;

  const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');

  if (!movie) {
    document.title = DEFAULT_TITLE;
    if (canonical) canonical.href = `${CANONICAL_SITE_URL}/`;
    setMetaTag('name', 'description', DEFAULT_DESCRIPTION);
    setMetaTag('property', 'og:type', 'website');
    setMetaTag('property', 'og:url', `${CANONICAL_SITE_URL}/`);
    setMetaTag('property', 'og:title', DEFAULT_TITLE);
    setMetaTag('property', 'og:description', DEFAULT_DESCRIPTION);
    setMetaTag('property', 'og:image', DEFAULT_OG_IMAGE);
    setMetaTag('property', 'og:image:secure_url', DEFAULT_OG_IMAGE);
    setMetaTag('name', 'twitter:title', DEFAULT_TITLE);
    setMetaTag('name', 'twitter:description', DEFAULT_DESCRIPTION);
    setMetaTag('name', 'twitter:image', DEFAULT_OG_IMAGE);
    return;
  }

  const display = getMovieDisplayText(movie, lang);
  const titleWithYear = movie.year
    ? `${display.primaryTitle} (${movie.year})`
    : display.primaryTitle;
  const pageTitle = `${titleWithYear} | CinemaPoll`;
  const ogTitle = `${titleWithYear} · CinemaPoll`;
  const shareUrl = `${CANONICAL_SITE_URL}/m/${encodeURIComponent(movie.id)}/`;
  const ogImage =
    movie.posterUrl && /^https?:\/\//i.test(movie.posterUrl.trim())
      ? movie.posterUrl.trim()
      : DEFAULT_OG_IMAGE;

  const metaParts: string[] = [];
  if (movie.director) metaParts.push(movie.director);
  if (movie.externalRating) {
    metaParts.push(`${movie.externalRatingSource || 'IMDb'} ${movie.externalRating}`);
  }
  if (breakdown && breakdown.smartScore !== null && breakdown.voteCount > 0) {
    metaParts.push(`Club ${breakdown.smartScore.toFixed(2)}/5 (${breakdown.voteCount})`);
  }
  const prefix = metaParts.length > 0 ? `${metaParts.join(' · ')} — ` : '';
  const synopsis = (display.primaryDescription || '').replace(/\s+/g, ' ').trim();
  const rawDesc = `${prefix}${synopsis || DEFAULT_DESCRIPTION}`;
  const description = rawDesc.length > 190 ? `${rawDesc.slice(0, 187).trim()}...` : rawDesc;

  document.title = pageTitle;
  if (canonical) canonical.href = shareUrl;
  setMetaTag('name', 'description', description);
  setMetaTag(
    'property',
    'og:type',
    movie.mediaType === 'series' || movie.mediaType === 'episode'
      ? 'video.tv_show'
      : 'video.movie'
  );
  setMetaTag('property', 'og:url', shareUrl);
  setMetaTag('property', 'og:title', ogTitle);
  setMetaTag('property', 'og:description', description);
  setMetaTag('property', 'og:image', ogImage);
  setMetaTag('property', 'og:image:secure_url', ogImage);
  setMetaTag('name', 'twitter:title', ogTitle);
  setMetaTag('name', 'twitter:description', description);
  setMetaTag('name', 'twitter:image', ogImage);
}
