/**
 * Generates static OpenGraph / Apple iMessage / Facebook / Twitter preview HTML pages
 * at `dist/m/<movie-id>/index.html` for every movie in Supabase so sharing a specific
 * movie URL renders THAT movie's poster, title, rating, and synopsis natively in iMessage,
 * Facebook, WhatsApp, Telegram, Discord, and X — even on static GitHub Pages!
 *
 * Human visitors are immediately redirected to `../../?movie=<movie-id>` which opens
 * the exact movie inside CinemaPoll.
 */

import fs from 'fs';
import path from 'path';

const SITE_BASE_URL = (
  process.env.SITE_BASE_URL || 'https://mikebionic.github.io/movie-poll'
).replace(/\/+$/, '');

const SUPABASE_URL = (
  process.env.VITE_SUPABASE_URL || 'https://cukjfhwucrkctalwiaxi.supabase.co'
).replace(/\/+$/, '');

const SUPABASE_KEY = (
  process.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  process.env.VITE_SUPABASE_ANON_KEY ||
  'sb_publishable_jzqgGK_G0TP__CrvEuGHsg_zBYtzC2s'
).trim();

const DIST_DIR = path.resolve(process.cwd(), 'dist');

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeJsonLd(obj) {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

function buildMovieDescription(movie, ratingStats) {
  const parts = [];
  if (movie.director) parts.push(`Dir. ${movie.director}`);
  if (movie.external_rating) {
    const src = movie.external_rating_source || 'IMDb';
    parts.push(`${src} ${movie.external_rating}`);
  }
  if (ratingStats) {
    if (ratingStats.avg !== null && ratingStats.votes > 0) {
      parts.push(`Club ${ratingStats.avg.toFixed(1)}/5 (${ratingStats.votes})`);
    }
    if (ratingStats.medals > 0) {
      parts.push(`Medal of Honour ×${ratingStats.medals}`);
    }
  }
  const metaPrefix = parts.length > 0 ? `${parts.join(' · ')} — ` : '';
  const synopsis = (movie.description || movie.description_ru || '').replace(/\s+/g, ' ').trim();
  const combined = `${metaPrefix}${synopsis || 'Rate and explore storyline connections on CinemaPoll.'}`;
  return combined.length > 190 ? `${combined.slice(0, 187).trim()}...` : combined;
}

function buildShareHtml(movie, ratingStats) {
  const movieId = encodeURIComponent(movie.id);
  const shareUrl = `${SITE_BASE_URL}/m/${movieId}/`;
  const appRedirectRel = `../../?movie=${movieId}`;
  const titleBase = movie.title || movie.original_title || movie.title_ru || 'Movie';
  const titleWithYear = movie.year ? `${titleBase} (${movie.year})` : titleBase;
  const pageTitle = `${titleWithYear} | CinemaPoll`;
  const ogTitle = `${titleWithYear} · CinemaPoll`;
  const description = buildMovieDescription(movie, ratingStats);
  const fallbackCover = `${SITE_BASE_URL}/og-cover.png`;
  const rawPoster = (movie.poster_url || '').trim();
  const ogImage = /^https?:\/\//i.test(rawPoster) ? rawPoster : fallbackCover;
  const isFallbackCover = ogImage === fallbackCover;
  const isSeries = movie.media_type === 'series' || movie.media_type === 'episode';
  const ogType = isSeries ? 'video.tv_show' : 'video.movie';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': isSeries ? 'TVSeries' : 'Movie',
    name: titleBase,
    url: shareUrl,
    image: ogImage,
    description,
    ...(movie.year ? { datePublished: String(movie.year) } : {}),
    ...(movie.director
      ? {
          director: {
            '@type': 'Person',
            name: movie.director,
          },
        }
      : {}),
  };

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#070A10" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-title" content="CinemaPoll" />
    <link rel="icon" type="image/svg+xml" href="../../favicon.svg" />
    <link rel="apple-touch-icon" sizes="180x180" href="../../apple-touch-icon.png" />
    <link rel="canonical" href="${escapeHtml(shareUrl)}" />
    <title>${escapeHtml(pageTitle)}</title>
    <meta name="description" content="${escapeHtml(description)}" />

    <!-- Facebook / Apple iMessage / WhatsApp / Telegram OpenGraph -->
    <meta property="og:type" content="${ogType}" />
    <meta property="og:site_name" content="CinemaPoll" />
    <meta property="og:url" content="${escapeHtml(shareUrl)}" />
    <meta property="og:title" content="${escapeHtml(ogTitle)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:image" content="${escapeHtml(ogImage)}" />
    <meta property="og:image:secure_url" content="${escapeHtml(ogImage)}" />
    <meta property="og:image:alt" content="${escapeHtml(titleWithYear)}" />
    ${
      isFallbackCover
        ? '<meta property="og:image:width" content="1200" />\n    <meta property="og:image:height" content="630" />'
        : ''
    }

    <!-- Twitter / X Social Card -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(ogTitle)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${escapeHtml(ogImage)}" />
    <meta name="twitter:image:alt" content="${escapeHtml(titleWithYear)}" />

    <script type="application/ld+json">${escapeJsonLd(jsonLd)}</script>
    <meta http-equiv="refresh" content="0; url=${escapeHtml(appRedirectRel)}" />
    <script>
      window.location.replace(${JSON.stringify(appRedirectRel)});
    </script>
    <style>
      body {
        margin: 0;
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #070a10;
        color: #f5f7fa;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }
      a { color: #5ac8fa; }
    </style>
  </head>
  <body>
    <p>Opening <strong>${escapeHtml(titleWithYear)}</strong> in <a href="${escapeHtml(appRedirectRel)}">CinemaPoll</a>...</p>
  </body>
</html>
`;
}

async function main() {
  if (!fs.existsSync(DIST_DIR)) {
    console.warn('[share-pages] dist/ not found — skipping.');
    return;
  }

  try {
    const headers = {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
    };

    const [moviesRes, ratingsRes] = await Promise.all([
      fetch(
        `${SUPABASE_URL}/rest/v1/movies?select=id,title,title_ru,original_title,year,director,description,description_ru,poster_url,external_rating,external_rating_source,media_type&limit=1000`,
        { headers }
      ),
      fetch(`${SUPABASE_URL}/rest/v1/ratings?select=movie_id,scores&limit=5000`, { headers }),
    ]);

    if (!moviesRes.ok) {
      console.warn(`[share-pages] Supabase movies fetch returned ${moviesRes.status} — skipping.`);
      return;
    }

    const movies = await moviesRes.json();
    const ratings = ratingsRes.ok ? await ratingsRes.json() : [];

    // Aggregate per-movie vote averages and Medals of Honour for richer OG descriptions
    const statsByMovie = new Map();
    for (const r of Array.isArray(ratings) ? ratings : []) {
      if (!r.movie_id || !r.scores || typeof r.scores !== 'object') continue;
      let entry = statsByMovie.get(r.movie_id);
      if (!entry) {
        entry = { sum: 0, votes: 0, medals: 0 };
        statsByMovie.set(r.movie_id, entry);
      }
      if (Number(r.scores.__medal_of_honour) === 1) {
        entry.medals += 1;
      }
      const numericVals = Object.entries(r.scores)
        .filter(([k, v]) => k !== '__medal_of_honour' && typeof v === 'number' && v >= 1 && v <= 5)
        .map(([, v]) => v);
      if (numericVals.length > 0) {
        const mean = numericVals.reduce((a, b) => a + b, 0) / numericVals.length;
        entry.sum += mean;
        entry.votes += 1;
      }
    }

    const outBase = path.join(DIST_DIR, 'm');
    fs.mkdirSync(outBase, { recursive: true });

    let generated = 0;
    for (const movie of Array.isArray(movies) ? movies : []) {
      if (!movie?.id || !/^[a-zA-Z0-9_-]+$/.test(String(movie.id))) continue;
      const statsRaw = statsByMovie.get(movie.id);
      const stats = statsRaw
        ? {
            avg: statsRaw.votes > 0 ? statsRaw.sum / statsRaw.votes : null,
            votes: statsRaw.votes,
            medals: statsRaw.medals,
          }
        : null;

      const movieDir = path.join(outBase, String(movie.id));
      fs.mkdirSync(movieDir, { recursive: true });
      fs.writeFileSync(path.join(movieDir, 'index.html'), buildShareHtml(movie, stats), 'utf8');
      generated += 1;
    }

    console.log(`[share-pages] Generated ${generated} static Apple/Facebook movie preview pages in dist/m/.`);
  } catch (err) {
    console.warn('[share-pages] Failed to generate movie share pages (non-fatal):', err?.message || err);
  }
}

main();
