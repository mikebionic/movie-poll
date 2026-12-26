# <img src="./public/favicon.svg" alt="CinemaPoll Icon" width="28" height="28" align="absmiddle" /> CinemaPoll

A real-time collaborative movie club catalog, multi-criteria voting platform, and Obsidian-style storyline connection graph built with React, TypeScript, Tailwind CSS, and Supabase.

**Live Demo:** [https://mikebionic.github.io/movie-poll/](https://mikebionic.github.io/movie-poll/)

---

## Preview

### Movie Club Catalog & Multi-Criteria SmartScore
Browse the shared club library with Bayesian SmartScores, exact IMDb ratings, custom collections, watch-status filters, individual member Top 10 & Medals of Honour, and instant open-database discovery.

![CinemaPoll Movie Club Catalog](./public/assets/aistudio/image_e2282745.png)

### Obsidian-Style Movie Connections Graph & Plot Discovery
Explore nested 1-hop and 2-hop storyline connections across plot motifs, genres, directors, and club links, plus live external plot-similar recommendations you can add and link to the library in one click.

![CinemaPoll Similar Movies Graph and Plot Recommendations](./public/assets/aistudio/image_493cd242.png)

---

## How It Works (Architecture & Data Flow)

```mermaid
flowchart TB
    User([Club Members / Browser]) --> SPA

    subgraph Hosting["Frontend SPA (GitHub Pages · Vite + React 19)"]
        SPA["CinemaPoll UI<br/>Catalog · Detail Modal · Obsidian Graph"]
        Store["useCinemaStore<br/>Optimistic State + Realtime Sync"]
        Engines["Client Engines<br/>Bayesian SmartScore · Local Plot Motifs"]
        LocalCache[("Browser LocalStorage<br/>Instant Offline Fallback & Cache")]
        SPA <--> Store
        SPA --> Engines
        Store <--> LocalCache
    end

    subgraph Supabase["Backend & Database (Supabase Cloud)"]
        Auth["Supabase Auth<br/>Google OAuth (Avatars) · Email · Guest"]
        PG[("PostgreSQL Database<br/>movies · ratings (+ Medal of Honour)<br/>categories · collections · criteria<br/>movie_connections · profiles")]
        RT["Supabase Realtime<br/>WebSocket Live Broadcast"]
        Auth --> PG
        PG --> RT
    end

    subgraph OpenAPIs["Zero-API-Key Open Movie & Knowledge APIs (Direct CORS)"]
        WD["Wikidata SPARQL & Search API<br/>IMDb IDs (P345) · Plot Motifs (P921)<br/>Subgenres (P136) · Series (P179) · Directors (P57)"]
        Wiki["Wikipedia REST & Action API (EN / RU)<br/>Posters · Synopses · morelike: Film Graph<br/>Topic & Director Fallback Recommendations"]
        TVM["TVMaze API<br/>TV Series Metadata · Posters · Ratings"]
        TMDB["TMDB API (Optional)<br/>Extra Metadata if VITE_TMDB_API_KEY Set"]
    end

    Store <-->|"Sign-in / Session"| Auth
    Store <-->|"CRUD & Upsert (RLS)"| PG
    RT -->|"Instant Live Updates"| Store

    SPA -->|"Search & Auto-Enrich"| WD
    SPA -->|"Search & Plot Discovery"| Wiki
    SPA -->|"Series Lookup"| TVM
    SPA -.->|"Optional"| TMDB
```

### APIs & Storage Breakdown

| Component | Endpoint / Storage | Purpose | API Key Required |
| :--- | :--- | :--- | :--- |
| **Frontend Hosting** | GitHub Pages (`dist/`) | Static React + Vite SPA | No |
| **Primary Database** | Supabase PostgreSQL | Persists `movies`, `ratings` (incl. Medal of Honour flag), `categories`, `collections`, `criteria`, `movie_connections`, `profiles` | Public Publishable Key (RLS-protected) |
| **Auth & Avatars** | Supabase Auth + Google OAuth | Google Sign-In with profile photos, Email/Password, or quick Guest mode | Google OAuth Client (configured in Supabase) |
| **Live Multiplayer** | Supabase Realtime | Streams votes, medals, watched ticks, new movies, and graph links live across browsers | Included with Supabase |
| **Plot Graph & Metadata** | `query.wikidata.org/sparql` & `wikidata.org/w/api.php` | Resolves IMDb IDs, plot subjects (`P921`), subgenres (`P136`), franchises (`P179`), and directors (`P57`) to link club movies | **No** (CORS-open) |
| **Semantic Recommendations** | `en.wikipedia.org/w/api.php` & `ru.wikipedia.org` | `morelike:` semantic discovery + topic/director fallback for external **"Related by plot"** suggestions & bilingual EN/RU synopses | **No** (CORS-open) |
| **TV Series Lookup** | `api.tvmaze.com` | Enriches TV series posters, ratings, and metadata | **No** (CORS-open) |
| **Offline Cache** | Browser `localStorage` | Instant startup cache and full offline preview mode when Supabase is not configured | Local only |

---

## Features

- **Bayesian Multi-Criteria SmartScore** — Rate films across customizable weighted criteria (Story & Plot, Atmosphere & Visuals, Acting & Cast, Impact & Rewatch). Scores smoothly blend toward the club baseline (`C`) so a single vote does not outrank universally loved favorites.
- **Medal of Honour** — Award a special golden distinction above regular 5/5 scores for unforgettable masterpieces. Medals highlight posters, sync in real time, break 5/5 ties in personal Top 10 rankings, and appear in each member's **Medals of Honour** shelf.
- **Obsidian-Style Similar Movies Graph** — Interactive radial graph with 1-hop and 2-hop nested exploration, manual linking, and live Wikidata + Wikipedia plot-motif discovery that surfaces related movies not yet in the club with **+ Add & Link**.
- **Per-Member Spotlights & Personal Lists** — Filter the shared mediathek by any member's **Top 10**, **Medals of Honour**, **Rated**, **Watched**, or **Recommended** picks.
- **Zero-API-Key Movie Discovery** — Search Wikidata, English/Russian Wikipedia, and TVMaze directly from the search bar to import posters, directors, runtimes, IMDb ratings, and EN/RU synopses.
- **Realtime Multiplayer & Auth** — Powered by Supabase Postgres, Realtime subscriptions, Google Sign-In (with profile avatars), Email/Password, and Guest access, with an automatic offline LocalStorage fallback.
- **Bilingual UI (EN / RU)** — Instant English / Russian interface and synopsis toggle.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **Backend & Sync:** Supabase (PostgreSQL, Auth, Realtime)
- **Open Knowledge APIs:** Wikidata SPARQL, Wikipedia Search/Summary API, TVMaze (optional TMDB support)
- **Hosting:** GitHub Pages

---

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

```env
# Supabase (optional — falls back to local demo mode when unset)
VITE_SUPABASE_URL="https://your-project.supabase.co"
VITE_SUPABASE_PUBLISHABLE_KEY="your-publishable-or-anon-key"

# Optional TMDB API key (open Wikidata/Wikipedia/TVMaze discovery works without any key)
VITE_TMDB_API_KEY=""
```

### 3. Set up Supabase tables

Run `supabase_schema.sql` in your Supabase SQL Editor (and optionally `supabase_seed.sql` to populate starter movies and collections). Enable **Google** and/or **Anonymous** providers in Supabase **Authentication → Providers**.

### 4. Run locally

```bash
npm run dev
```

The app runs on `http://localhost:3000`.

### 5. Build & Type-check

```bash
npm run lint
npm run build
```

---

## Project Structure

```text
├── public/assets/aistudio/   # README screenshots & static assets
├── src/
│   ├── components/           # Catalog cards, Detail modal, Obsidian SimilarityGraph, Sidebar, Auth
│   ├── lib/                  # Supabase client, i18n (EN/RU), open movie DB & plot-connection APIs
│   ├── store/                # Realtime Supabase + LocalStorage state store
│   └── utils/                # Bayesian SmartScore & plot-motif similarity engine
├── supabase_schema.sql       # Database schema, RLS policies & Realtime setup
└── vite.config.ts
```
