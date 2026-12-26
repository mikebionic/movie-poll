import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Compass,
  ExternalLink,
  Eye,
  GitFork,
  Layers,
  Link2,
  Loader2,
  Maximize2,
  Minus,
  Plus,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { COPY, getMovieDisplayText } from '../lib/i18n';
import {
  discoverStorylineConnections,
  ExternalPlotSuggestion,
} from '../lib/movieConnectionsApi';
import {
  Category,
  Criterion,
  Language,
  Movie,
  MovieCollection,
  MovieConnection,
  MovieRating,
  SmartScoreBreakdown,
} from '../types';
import {
  buildNestedSimilarityGraph,
  formatSimilarityReason,
  GraphNode,
} from '../utils/movieSimilarity';

interface SaveConnectionPayload {
  sourceMovieId: string;
  targetMovieId: string;
  strength: number;
  connectionType: MovieConnection['connectionType'];
  reason: string;
  reasonRu?: string;
  sourceKind: MovieConnection['sourceKind'];
}

interface SimilarityGraphProps {
  lang: Language;
  centerMovieId: string;
  allMovies: Movie[];
  categories: Category[];
  collections: MovieCollection[];
  ratings: MovieRating[];
  criteria: Criterion[];
  connections: MovieConnection[];
  smartScoresByMovieId: Record<string, SmartScoreBreakdown>;
  currentUserId: string;
  compact?: boolean;
  onFocusMovie: (movieId: string) => void;
  onOpenMovieDetail: (movie: Movie, focusRating?: boolean) => void;
  onToggleWatched?: (movieId: string) => void;
  onExpandFullGraph?: (movieId: string) => void;
  onSaveConnections?: (items: SaveConnectionPayload[]) => Promise<void> | void;
  onAddExternalAndLink?: (
    sourceMovieId: string,
    suggestion: ExternalPlotSuggestion
  ) => Promise<void>;
}

export const SimilarityGraph: React.FC<SimilarityGraphProps> = ({
  lang,
  centerMovieId,
  allMovies,
  categories,
  collections,
  ratings,
  criteria,
  connections,
  smartScoresByMovieId,
  currentUserId,
  compact = false,
  onFocusMovie,
  onOpenMovieDetail,
  onToggleWatched,
  onExpandFullGraph,
  onSaveConnections,
  onAddExternalAndLink,
}) => {
  const t = COPY[lang].graph;
  const svgUid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [depth, setDepth] = useState<1 | 2>(compact ? 1 : 2);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [trail, setTrail] = useState<string[]>([centerMovieId]);

  // Live Wikidata + Wikipedia storyline/motif discovery state
  const [scanningPlot, setScanningPlot] = useState(false);
  const [scanCompleted, setScanCompleted] = useState(false);
  const [scanTick, setScanTick] = useState(0);
  const [discoveredSubjects, setDiscoveredSubjects] = useState<string[]>([]);
  const [externalSuggestions, setExternalSuggestions] = useState<ExternalPlotSuggestion[]>([]);
  const [addingExternalId, setAddingExternalId] = useState<string | null>(null);
  const [addedExternalIds, setAddedExternalIds] = useState<Record<string, boolean>>({});

  // Manual Obsidian-style "+ Link Movie" popover state
  const [linkComposerOpen, setLinkComposerOpen] = useState(false);
  const [manualTargetId, setManualTargetId] = useState('');
  const [manualReason, setManualReason] = useState('');

  // Pan & zoom state
  const [zoom, setZoom] = useState<number>(compact ? 0.92 : 0.88);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const draggingRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origPanX: number;
    origPanY: number;
    moved: boolean;
  }>({ active: false, startX: 0, startY: 0, origPanX: 0, origPanY: 0, moved: false });
  const [isPanning, setIsPanning] = useState(false);

  const centerMovie = useMemo(
    () => allMovies.find((m) => m.id === centerMovieId) || null,
    [allMovies, centerMovieId]
  );

  // Sync breadcrumb trail whenever centerMovieId changes
  useEffect(() => {
    setTrail((prev) => {
      const existingIdx = prev.indexOf(centerMovieId);
      if (existingIdx !== -1) return prev.slice(0, existingIdx + 1);
      return [...prev.slice(-4), centerMovieId];
    });
    setHoveredId(null);
    setLinkComposerOpen(false);
    if (!compact) {
      setPan({ x: 0, y: 0 });
    }
  }, [centerMovieId, compact]);

  // Auto-discover plot motifs & storyline connections from Wikidata when focusing a movie
  // and persist newly found internal connections into Supabase `movie_connections`
  const onSaveConnectionsRef = useRef(onSaveConnections);
  onSaveConnectionsRef.current = onSaveConnections;
  const allMoviesRef = useRef(allMovies);
  allMoviesRef.current = allMovies;

  const moviesCount = allMovies.length;

  useEffect(() => {
    if (!centerMovie || moviesCount === 0) return;
    let cancelled = false;
    setScanningPlot(true);
    setScanCompleted(false);
    setDiscoveredSubjects([]);
    setExternalSuggestions([]);

    const forceRefresh = scanTick > 0;
    discoverStorylineConnections(centerMovie, allMoviesRef.current, forceRefresh)
      .then((res) => {
        if (cancelled) return;
        setDiscoveredSubjects(res.subjects.slice(0, 6));
        setExternalSuggestions(res.externalSuggestions);

        if (res.internalLinks.length > 0 && onSaveConnectionsRef.current) {
          onSaveConnectionsRef.current(
            res.internalLinks.map((lnk) => ({
              sourceMovieId: centerMovie.id,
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
        if (!cancelled) {
          setDiscoveredSubjects([]);
          setExternalSuggestions([]);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setScanningPlot(false);
          setScanCompleted(true);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [centerMovie?.id, moviesCount, scanTick]);

  const graph = useMemo(
    () =>
      buildNestedSimilarityGraph(
        centerMovieId,
        allMovies,
        collections,
        categories,
        ratings,
        criteria,
        {
          depth,
          primaryCount: compact ? 6 : 7,
          nestedPerPrimary: 2,
          innerRadius: compact ? 155 : 195,
          outerRadius: compact ? 275 : 375,
          connections,
        }
      ),
    [centerMovieId, allMovies, collections, categories, ratings, criteria, depth, compact, connections]
  );

  const nodeById = useMemo(() => {
    const map: Record<string, GraphNode> = {};
    if (graph) {
      for (const n of graph.nodes) map[n.id] = n;
    }
    return map;
  }, [graph]);

  // Direct neighbor set for Obsidian-style hover highlighting
  const neighborsById = useMemo(() => {
    const map: Record<string, Set<string>> = {};
    if (!graph) return map;
    for (const n of graph.nodes) map[n.id] = new Set([n.id]);
    for (const e of graph.edges) {
      map[e.source]?.add(e.target);
      map[e.target]?.add(e.source);
    }
    return map;
  }, [graph]);

  const activeNode = useMemo(() => {
    if (!graph) return null;
    if (hoveredId && nodeById[hoveredId]) return nodeById[hoveredId];
    return nodeById[graph.centerId] || null;
  }, [graph, hoveredId, nodeById]);

  const directNeighbors = useMemo(() => {
    if (!graph) return [];
    return graph.nodes.filter((n) => n.depth === 1);
  }, [graph]);

  const linkableMovies = useMemo(
    () =>
      allMovies
        .filter((m) => m.id !== centerMovieId)
        .sort((a, b) =>
          getMovieDisplayText(a, lang).primaryTitle.localeCompare(
            getMovieDisplayText(b, lang).primaryTitle
          )
        ),
    [allMovies, centerMovieId, lang]
  );

  if (!graph) return null;

  const viewWidth = compact ? 680 : 1040;
  const viewHeight = compact ? 420 : 840;

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if ((e.target as HTMLElement).closest('[data-graph-node="true"]')) return;
    draggingRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origPanX: pan.x,
      origPanY: pan.y,
      moved: false,
    };
    setIsPanning(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingRef.current.active) return;
    const dx = e.clientX - draggingRef.current.startX;
    const dy = e.clientY - draggingRef.current.startY;
    if (Math.hypot(dx, dy) > 4) draggingRef.current.moved = true;
    setPan({
      x: draggingRef.current.origPanX + dx / zoom,
      y: draggingRef.current.origPanY + dy / zoom,
    });
  };

  const handlePointerUp = () => {
    draggingRef.current.active = false;
    setIsPanning(false);
  };

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    if (compact) return;
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.1 : 0.91;
    setZoom((z) => Math.max(0.45, Math.min(2.1, Number((z * factor).toFixed(2)))));
  };

  const handleNodeClick = (node: GraphNode) => {
    if (draggingRef.current.moved) return;
    if (node.id === graph.centerId) {
      onOpenMovieDetail(node.movie, false);
      return;
    }
    onFocusMovie(node.id);
  };

  const handleNodeDoubleClick = (node: GraphNode) => {
    onOpenMovieDetail(node.movie, false);
  };

  const handleManualLinkSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualTargetId || !onSaveConnections) return;
    const reasonClean = manualReason.trim() || 'Club curated connection';
    await onSaveConnections([
      {
        sourceMovieId: centerMovieId,
        targetMovieId: manualTargetId,
        strength: 92,
        connectionType: 'manual',
        reason: reasonClean,
        reasonRu: reasonClean,
        sourceKind: 'user',
      },
    ]);
    setManualTargetId('');
    setManualReason('');
    setLinkComposerOpen(false);
  };

  const handleAddExternal = async (suggestion: ExternalPlotSuggestion) => {
    if (!onAddExternalAndLink) return;
    setAddingExternalId(suggestion.wikidataId);
    try {
      await onAddExternalAndLink(centerMovieId, suggestion);
      setAddedExternalIds((prev) => ({ ...prev, [suggestion.wikidataId]: true }));
    } finally {
      setAddingExternalId(null);
    }
  };

  const activeMovieDisplay = activeNode ? getMovieDisplayText(activeNode.movie, lang) : null;
  const activeBreakdown = activeNode ? smartScoresByMovieId[activeNode.movie.id] : undefined;
  const activeWatched = activeNode ? activeNode.movie.watchedBy.includes(currentUserId) : false;
  const activeReasons = activeNode?.reasons || [];

  // Filter out external suggestions that have since been added into allMovies
  const visibleExternalSuggestions = externalSuggestions.filter((ext) => {
    if (addedExternalIds[ext.wikidataId]) return true;
    const extKey = ext.title.toLowerCase().trim();
    return !allMovies.some(
      (m) =>
        (ext.imdbId && m.imdbId && m.imdbId.toLowerCase() === ext.imdbId.toLowerCase()) ||
        m.title.toLowerCase().trim() === extKey
    );
  });

  return (
    <div
      className={`relative overflow-hidden rounded-3xl border border-white/[0.12] bg-[#070B14]/90 ${
        compact ? '' : 'shadow-[0_24px_60px_rgba(0,0,0,0.45)]'
      }`}
    >
      {/* Subtle Obsidian dot-grid backdrop */}
      <div
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage: 'radial-gradient(rgba(148, 163, 184, 0.25) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Top Controls Bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2.5 border-b border-white/[0.09] bg-[#0A101D]/80 px-4 py-3 backdrop-blur-xl">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#0A84FF]/20 text-[#5AC8FA] ring-1 ring-[#5AC8FA]/30">
            <GitFork className="h-3.5 w-3.5" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-xs font-bold tracking-tight text-white">
                {compact ? t.similarTitle : t.title}
              </h3>
              <span className="hidden sm:inline font-mono text-[10px] text-white/50 tabular-nums">
                {graph.nodes.length} {t.nodes} · {graph.edges.length} {t.links}
              </span>
              {scanningPlot && (
                <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#5AC8FA]">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  <span className="hidden md:inline">{t.scanningPlot}</span>
                </span>
              )}
            </div>
            {!compact && <p className="text-[11px] text-white/50 truncate">{t.subtitle}</p>}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Manual Obsidian "+ Link Movie" button */}
          {onSaveConnections && (
            <button
              type="button"
              onClick={() => setLinkComposerOpen((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                linkComposerOpen
                  ? 'border-[#5AC8FA]/60 bg-[#0A84FF]/30 text-white'
                  : 'border-white/[0.12] bg-white/[0.05] text-white/80 hover:bg-white/[0.1] hover:text-white'
              }`}
            >
              <Link2 className="h-3 w-3" />
              <span>{t.linkManualBtn}</span>
            </button>
          )}

          {/* Depth switcher (1-hop vs 2-hop Nested) */}
          <div className="flex items-center rounded-xl border border-white/[0.1] bg-black/30 p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => setDepth(1)}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-semibold transition-colors cursor-pointer ${
                depth === 1 ? 'bg-[#0A84FF]/30 text-white' : 'text-white/55 hover:text-white/90'
              }`}
            >
              <span>{t.depth1}</span>
            </button>
            <button
              type="button"
              onClick={() => setDepth(2)}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-semibold transition-colors cursor-pointer ${
                depth === 2 ? 'bg-[#0A84FF]/30 text-white' : 'text-white/55 hover:text-white/90'
              }`}
            >
              <Layers className="h-3 w-3" />
              <span>{t.depth2}</span>
            </button>
          </div>

          {!compact && (
            <div className="flex items-center rounded-xl border border-white/[0.1] bg-black/30 p-0.5">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.45, Number((z - 0.14).toFixed(2))))}
                className="rounded-lg p-1.5 text-white/65 hover:bg-white/[0.08] hover:text-white cursor-pointer"
                title={t.zoomOut}
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="px-1.5 font-mono text-[10px] text-white/55 tabular-nums">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2.1, Number((z + 0.14).toFixed(2))))}
                className="rounded-lg p-1.5 text-white/65 hover:bg-white/[0.08] hover:text-white cursor-pointer"
                title={t.zoomIn}
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoom(0.88);
                  setPan({ x: 0, y: 0 });
                }}
                className="rounded-lg p-1.5 text-white/65 hover:bg-white/[0.08] hover:text-white cursor-pointer"
                title={t.resetView}
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {compact && onExpandFullGraph && (
            <button
              type="button"
              onClick={() => onExpandFullGraph(centerMovieId)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#5AC8FA]/35 bg-[#0A84FF]/20 px-2.5 py-1.5 text-[11px] font-semibold text-[#5AC8FA] transition-colors hover:bg-[#0A84FF]/30 hover:text-white cursor-pointer"
            >
              <Maximize2 className="h-3 w-3" />
              <span>{t.openFullGraph}</span>
            </button>
          )}
        </div>
      </div>

      {/* Manual Obsidian Link Composer */}
      {linkComposerOpen && (
        <form
          onSubmit={handleManualLinkSubmit}
          className="relative z-10 flex flex-col gap-2 border-b border-white/[0.09] bg-[#0C1426]/90 px-4 py-3 text-xs sm:flex-row sm:items-center"
        >
          <select
            value={manualTargetId}
            onChange={(e) => setManualTargetId(e.target.value)}
            required
            className="apple-input flex-1 rounded-xl px-3 py-1.5 text-xs text-white"
          >
            <option value="" className="bg-[#0F1522]">
              {t.linkTargetPlaceholder}
            </option>
            {linkableMovies.map((m) => (
              <option key={m.id} value={m.id} className="bg-[#0F1522]">
                {getMovieDisplayText(m, lang).primaryTitle}
                {m.year ? ` (${m.year})` : ''}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={manualReason}
            onChange={(e) => setManualReason(e.target.value)}
            placeholder={t.linkReasonPlaceholder}
            className="apple-input flex-1 rounded-xl px-3 py-1.5 text-xs text-white"
          />
          <div className="flex items-center gap-1.5">
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-xl bg-[#0A84FF] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#2997FF] cursor-pointer"
            >
              <Link2 className="h-3.5 w-3.5" />
              <span>{t.saveLinkBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => setLinkComposerOpen(false)}
              className="rounded-xl p-1.5 text-white/55 hover:bg-white/[0.08] hover:text-white cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </form>
      )}

      {/* Discovered Plot Motifs strip (from Wikidata Knowledge Graph) */}
      {discoveredSubjects.length > 0 && (
        <div className="relative z-10 flex flex-wrap items-center gap-1.5 border-b border-white/[0.07] bg-black/25 px-4 py-2 text-[11px]">
          <span className="inline-flex items-center gap-1 font-medium text-white/45">
            <Sparkles className="h-3 w-3 text-[#5AC8FA]" />
            <span>{t.plotMotifsLabel}</span>
          </span>
          {discoveredSubjects.map((subj) => (
            <span
              key={subj}
              className="rounded-md border border-[#5AC8FA]/20 bg-[#0A84FF]/10 px-2 py-0.5 text-[10px] font-medium text-[#8AD8FF]"
            >
              {subj}
            </span>
          ))}
        </div>
      )}

      {/* Breadcrumb navigation trail */}
      {!compact && trail.length > 1 && (
        <div className="relative z-10 flex items-center gap-1.5 overflow-x-auto border-b border-white/[0.07] bg-black/25 px-4 py-2 text-[11px]">
          <button
            type="button"
            onClick={() => onFocusMovie(trail[trail.length - 2])}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/[0.1] bg-white/[0.05] px-2 py-0.5 text-white/75 hover:bg-white/[0.1] hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-3 w-3" />
            <span>{t.back}</span>
          </button>
          <div className="flex items-center gap-1 text-white/55">
            {trail.map((mid, idx) => {
              const m = allMovies.find((item) => item.id === mid);
              if (!m) return null;
              const isLast = idx === trail.length - 1;
              const title = getMovieDisplayText(m, lang).primaryTitle;
              return (
                <React.Fragment key={`${mid}-${idx}`}>
                  {idx > 0 && <ChevronRight className="h-3 w-3 shrink-0 text-white/30" />}
                  <button
                    type="button"
                    onClick={() => !isLast && onFocusMovie(mid)}
                    className={`max-w-[140px] truncate rounded px-1 py-0.5 ${
                      isLast ? 'font-semibold text-[#5AC8FA]' : 'hover:text-white cursor-pointer'
                    }`}
                  >
                    {title}
                  </button>
                </React.Fragment>
              );
            })}
          </div>
        </div>
      )}

      {/* Main Graph Canvas */}
      <div className={`relative ${compact ? 'h-[350px]' : 'h-[560px] sm:h-[640px]'}`}>
        <svg
          viewBox={`${-viewWidth / 2} ${-viewHeight / 2} ${viewWidth} ${viewHeight}`}
          className={`h-full w-full select-none ${isPanning ? 'cursor-grabbing' : 'cursor-grab'}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={handleWheel}
        >
          <defs>
            <filter id={`${svgUid}-glow`} x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {graph.nodes.map((node) => (
              <clipPath key={`clip-${node.id}`} id={`${svgUid}-clip-${node.id}`}>
                <circle cx={node.x} cy={node.y} r={node.radius - 2} />
              </clipPath>
            ))}
          </defs>

          <g transform={`scale(${zoom}) translate(${pan.x}, ${pan.y})`}>
            {/* Subtle orbital guide rings */}
            <circle
              cx={0}
              cy={0}
              r={compact ? 155 : 195}
              fill="none"
              stroke="rgba(255,255,255,0.06)"
              strokeDasharray="4 6"
              strokeWidth={1}
            />
            {depth === 2 && (
              <circle
                cx={0}
                cy={0}
                r={compact ? 275 : 375}
                fill="none"
                stroke="rgba(255,255,255,0.04)"
                strokeDasharray="3 8"
                strokeWidth={1}
              />
            )}

            {/* Connection Edges */}
            {graph.edges.map((edge) => {
              const s = nodeById[edge.source];
              const tgt = nodeById[edge.target];
              if (!s || !tgt) return null;

              const isConnectedToHover =
                hoveredId !== null && (edge.source === hoveredId || edge.target === hoveredId);
              const isDimmed = hoveredId !== null && !isConnectedToHover;

              const baseOpacity = edge.fromDatabase
                ? 0.88
                : edge.kind === 'primary'
                ? 0.62 + (edge.score / 100) * 0.3
                : edge.kind === 'nested'
                ? 0.5
                : 0.28;

              const strokeColor = isConnectedToHover
                ? '#7DD3FC'
                : edge.fromDatabase
                ? '#C084FC'
                : edge.kind === 'primary'
                ? '#38BDF8'
                : edge.kind === 'nested'
                ? '#94A3B8'
                : '#64748B';

              const strokeWidth = isConnectedToHover
                ? 3
                : edge.fromDatabase
                ? 2.5
                : edge.kind === 'primary'
                ? 1.8 + (edge.score / 100) * 1.4
                : edge.kind === 'nested'
                ? 1.5
                : 1.05;

              return (
                <line
                  key={edge.id}
                  x1={s.x}
                  y1={s.y}
                  x2={tgt.x}
                  y2={tgt.y}
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  strokeLinecap="round"
                  strokeOpacity={isDimmed ? 0.08 : isConnectedToHover ? 1 : baseOpacity}
                  strokeDasharray={edge.kind === 'cross' && !edge.fromDatabase ? '4 5' : undefined}
                  className="transition-opacity duration-150"
                />
              );
            })}

            {/* Movie Nodes */}
            {graph.nodes.map((node) => {
              const isCenter = node.depth === 0;
              const isHovered = hoveredId === node.id;
              const isNeighbor =
                hoveredId === null || Boolean(neighborsById[hoveredId]?.has(node.id));
              const displayTitle = getMovieDisplayText(node.movie, lang).primaryTitle;
              const shortTitle =
                displayTitle.length > (isCenter ? 26 : 19)
                  ? `${displayTitle.slice(0, isCenter ? 25 : 18)}…`
                  : displayTitle;

              return (
                <g
                  key={node.id}
                  data-graph-node="true"
                  onMouseEnter={() => setHoveredId(node.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => handleNodeClick(node)}
                  onDoubleClick={() => handleNodeDoubleClick(node)}
                  className="cursor-pointer transition-opacity duration-200"
                  style={{ opacity: isNeighbor ? 1 : 0.22 }}
                >
                  {(isCenter || isHovered) && (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={node.radius + (isCenter ? 8 : 6)}
                      fill="none"
                      stroke={isCenter ? '#5AC8FA' : node.color}
                      strokeOpacity={isCenter ? 0.5 : 0.75}
                      strokeWidth={isCenter ? 2 : 1.8}
                      filter={`url(#${svgUid}-glow)`}
                    />
                  )}

                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={node.radius}
                    fill="#111827"
                    stroke={
                      isCenter
                        ? '#5AC8FA'
                        : isHovered
                        ? '#FFFFFF'
                        : node.fromDatabase
                        ? '#C084FC'
                        : node.color
                    }
                    strokeWidth={isCenter ? 2.8 : isHovered ? 2.2 : 1.8}
                  />

                  {node.movie.posterUrl ? (
                    <image
                      href={node.movie.posterUrl}
                      x={node.x - node.radius + 2}
                      y={node.y - node.radius + 2}
                      width={(node.radius - 2) * 2}
                      height={(node.radius - 2) * 2}
                      preserveAspectRatio="xMidYMid slice"
                      clipPath={`url(#${svgUid}-clip-${node.id})`}
                    />
                  ) : (
                    <text
                      x={node.x}
                      y={node.y + 4}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize={isCenter ? 14 : 11}
                      fontWeight={700}
                    >
                      {displayTitle.slice(0, 2).toUpperCase()}
                    </text>
                  )}

                  {node.depth === 1 && (
                    <g
                      transform={`translate(${node.x + node.radius * 0.72}, ${
                        node.y - node.radius * 0.72
                      })`}
                    >
                      <rect
                        x={-15}
                        y={-9}
                        width={30}
                        height={17}
                        rx={8}
                        fill="#0A1222"
                        stroke={
                          node.fromDatabase
                            ? '#A78BFA'
                            : isHovered
                            ? '#5AC8FA'
                            : 'rgba(255,255,255,0.2)'
                        }
                        strokeWidth={1}
                      />
                      <text
                        x={0}
                        y={3}
                        textAnchor="middle"
                        fill={node.fromDatabase ? '#C4B5FD' : '#5AC8FA'}
                        fontSize={9}
                        fontWeight={700}
                        fontFamily="ui-monospace, SFMono-Regular, monospace"
                      >
                        {node.similarityToCenter}%
                      </text>
                    </g>
                  )}

                  <g transform={`translate(${node.x}, ${node.y + node.radius + 15})`}>
                    <text
                      textAnchor="middle"
                      fill="#070B14"
                      stroke="#070B14"
                      strokeWidth={4}
                      strokeLinejoin="round"
                      fontSize={isCenter ? 12.5 : node.depth === 1 ? 11 : 9.8}
                      fontWeight={isCenter || isHovered ? 700 : 500}
                    >
                      {shortTitle}
                    </text>
                    <text
                      textAnchor="middle"
                      fill={
                        isCenter ? '#FFFFFF' : isHovered ? '#FFFFFF' : 'rgba(255,255,255,0.84)'
                      }
                      fontSize={isCenter ? 12.5 : node.depth === 1 ? 11 : 9.8}
                      fontWeight={isCenter || isHovered ? 700 : 500}
                    >
                      {shortTitle}
                    </text>
                  </g>
                </g>
              );
            })}
          </g>
        </svg>

        {/* Floating Obsidian Inspector Card (full-screen mode only; docked below canvas in compact mode) */}
        {!compact && activeNode && activeMovieDisplay && (
          <div className="apple-glass-sheet pointer-events-auto absolute bottom-3 left-3 right-3 sm:right-auto sm:w-[355px] rounded-2xl p-3.5">
            <div className="flex items-start gap-3">
              <div className="h-14 w-10 shrink-0 overflow-hidden rounded-lg border border-white/[0.14] bg-black/40">
                {activeNode.movie.posterUrl ? (
                  <img
                    src={activeNode.movie.posterUrl}
                    alt={activeMovieDisplay.primaryTitle}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[10px] font-bold text-white/40">
                    {activeMovieDisplay.primaryTitle.slice(0, 2)}
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="truncate text-xs font-bold text-white">
                    {activeMovieDisplay.primaryTitle}
                  </h4>
                  {activeNode.depth > 0 && (
                    <span
                      className={`shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                        activeNode.fromDatabase
                          ? 'bg-[#A78BFA]/20 text-[#C4B5FD]'
                          : 'bg-[#0A84FF]/25 text-[#5AC8FA]'
                      }`}
                    >
                      {activeNode.similarityToCenter}% {t.match}
                    </span>
                  )}
                </div>

                <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] text-white/55">
                  {activeNode.movie.year && (
                    <span className="font-mono tabular-nums">{activeNode.movie.year}</span>
                  )}
                  {activeNode.movie.director && (
                    <>
                      <span>·</span>
                      <span className="truncate text-white/75">{activeNode.movie.director}</span>
                    </>
                  )}
                  {activeBreakdown?.smartScore !== null &&
                  activeBreakdown?.smartScore !== undefined ? (
                    <>
                      <span>·</span>
                      <span className="inline-flex items-center gap-0.5 font-mono font-semibold text-[#5AC8FA]">
                        <Star className="h-2.5 w-2.5 fill-[#5AC8FA] text-[#5AC8FA]" />
                        {activeBreakdown.smartScore.toFixed(1)}
                      </span>
                    </>
                  ) : activeNode.movie.externalRating ? (
                    <>
                      <span>·</span>
                      <span className="font-mono text-[#FFD60A]">
                        {activeNode.movie.externalRating}
                      </span>
                    </>
                  ) : null}
                </div>

                {activeReasons.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {activeReasons.map((reason, idx) => (
                      <span
                        key={idx}
                        className={`rounded-md border px-1.5 py-0.5 text-[10px] ${
                          reason.type === 'wikidata' || reason.type === 'manual'
                            ? 'border-[#A78BFA]/35 bg-[#A78BFA]/15 text-[#DDD6FE]'
                            : reason.type === 'plot_motif'
                            ? 'border-[#5AC8FA]/30 bg-[#0A84FF]/15 text-[#BAE6FD]'
                            : 'border-white/[0.1] bg-white/[0.05] text-white/80'
                        }`}
                      >
                        {formatSimilarityReason(reason, lang)}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-3 flex items-center gap-1.5">
              {activeNode.id !== graph.centerId && (
                <button
                  type="button"
                  onClick={() => onFocusMovie(activeNode.id)}
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-[#0A84FF] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#2997FF] cursor-pointer"
                >
                  <Compass className="h-3 w-3" />
                  <span>{t.focusNode}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenMovieDetail(activeNode.movie, false)}
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-white/[0.14] bg-white/[0.06] px-2.5 py-1.5 text-[11px] font-semibold text-white/90 hover:bg-white/[0.12] cursor-pointer"
              >
                <ExternalLink className="h-3 w-3" />
                <span>{t.openDetails}</span>
              </button>
              {onToggleWatched && (
                <button
                  type="button"
                  onClick={() => onToggleWatched(activeNode.movie.id)}
                  className={`inline-flex items-center justify-center rounded-xl border p-1.5 transition-colors cursor-pointer ${
                    activeWatched
                      ? 'border-[#30D158]/50 bg-[#30D158]/20 text-[#30D158]'
                      : 'border-white/[0.14] bg-white/[0.06] text-white/70 hover:text-white'
                  }`}
                  title={COPY[lang].card.watchedBtn}
                >
                  <Eye className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        )}

        {!compact && (
          <div className="pointer-events-none absolute right-3 top-3 hidden sm:flex flex-col items-end gap-1 rounded-xl border border-white/[0.08] bg-[#0A101D]/70 px-3 py-2 text-[10px] text-white/55 backdrop-blur-md">
            <span>{t.hintClick}</span>
            <span>{t.hintPan}</span>
          </div>
        )}
      </div>

      {/* Compact mode: Docked Inspector Bar cleanly below canvas so it never obscures nodes/edges */}
      {compact && activeNode && activeMovieDisplay && (
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] bg-[#0A101D]/85 px-4 py-2.5">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="truncate text-xs font-bold text-white">
                  {activeMovieDisplay.primaryTitle}
                </span>
                {activeNode.depth > 0 && (
                  <span
                    className={`shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                      activeNode.fromDatabase
                        ? 'bg-[#A78BFA]/20 text-[#C4B5FD]'
                        : 'bg-[#0A84FF]/25 text-[#5AC8FA]'
                    }`}
                  >
                    {activeNode.similarityToCenter}% {t.match}
                  </span>
                )}
              </div>
              {activeReasons.length > 0 && (
                <div className="mt-1 flex flex-wrap gap-1">
                  {activeReasons.map((reason, idx) => (
                    <span
                      key={idx}
                      className={`rounded-md border px-1.5 py-0.5 text-[10px] ${
                        reason.type === 'wikidata' || reason.type === 'manual'
                          ? 'border-[#A78BFA]/35 bg-[#A78BFA]/15 text-[#DDD6FE]'
                          : reason.type === 'plot_motif'
                          ? 'border-[#5AC8FA]/30 bg-[#0A84FF]/15 text-[#BAE6FD]'
                          : 'border-white/[0.1] bg-white/[0.05] text-white/80'
                      }`}
                    >
                      {formatSimilarityReason(reason, lang)}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
          {activeNode.id !== graph.centerId && (
            <button
              type="button"
              onClick={() => onFocusMovie(activeNode.id)}
              className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#0A84FF] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#2997FF] cursor-pointer"
            >
              <Compass className="h-3 w-3" />
              <span>{t.focusNode}</span>
            </button>
          )}
        </div>
      )}

      {/* External Plot-Similar Suggestions (Not in Club Yet -> 1-click Add & Link!) */}
      {onAddExternalAndLink && (
        <div className="relative z-10 border-t border-white/[0.09] bg-[#0A101D]/85 px-4 py-3">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-white/80">
              <Sparkles className="h-3.5 w-3.5 text-[#A78BFA]" />
              <span>{t.externalTitle}</span>
              {scanningPlot && (
                <Loader2 className="ml-1 h-3 w-3 animate-spin text-[#5AC8FA]" />
              )}
            </div>
            <button
              type="button"
              disabled={scanningPlot}
              onClick={() => setScanTick((n) => n + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-white/[0.1] bg-white/[0.04] px-2 py-0.5 text-[10px] font-medium text-white/65 transition-colors hover:bg-white/[0.1] hover:text-white disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`h-2.5 w-2.5 ${scanningPlot ? 'animate-spin' : ''}`} />
              <span>{t.rescanLinks}</span>
            </button>
          </div>

          {scanningPlot && visibleExternalSuggestions.length === 0 ? (
            <div className="space-y-2">
              <p className="text-[11px] text-[#8AD8FF]/80">{t.scanningExternal}</p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2].map((skeleton) => (
                  <div
                    key={skeleton}
                    className="h-12 rounded-xl border border-white/[0.07] bg-white/[0.03] animate-pulse"
                  />
                ))}
              </div>
            </div>
          ) : visibleExternalSuggestions.length > 0 ? (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {visibleExternalSuggestions.slice(0, compact ? 4 : 6).map((ext) => {
                const isAdding = addingExternalId === ext.wikidataId;
                const isAdded = Boolean(addedExternalIds[ext.wikidataId]);
                return (
                  <div
                    key={ext.wikidataId}
                    className="flex items-center justify-between gap-2.5 rounded-xl border border-white/[0.09] bg-white/[0.035] px-2.5 py-2 transition-colors hover:border-[#A78BFA]/30 hover:bg-white/[0.055]"
                  >
                    {ext.posterUrl && (
                      <img
                        src={ext.posterUrl}
                        alt={ext.title}
                        referrerPolicy="no-referrer"
                        className="h-10 w-7 shrink-0 rounded-md border border-white/[0.12] object-cover"
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-1.5">
                        <span className="truncate text-xs font-semibold text-white">
                          {ext.title}
                        </span>
                        {ext.year && (
                          <span className="shrink-0 font-mono text-[10px] text-white/45">
                            {ext.year}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-[10px] text-[#C4B5FD]">
                        {lang === 'ru' ? ext.reasonRu : ext.reason}
                      </p>
                    </div>
                    {isAdded ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#30D158]/40 bg-[#30D158]/15 px-2 py-1 text-[10px] font-semibold text-[#30D158]">
                        <Check className="h-3 w-3" />
                        <span>{t.addedLinked}</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={isAdding}
                        onClick={() => handleAddExternal(ext)}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#A78BFA]/40 bg-[#A78BFA]/20 px-2 py-1 text-[10px] font-semibold text-white hover:bg-[#A78BFA]/35 disabled:opacity-60 cursor-pointer whitespace-nowrap"
                      >
                        {isAdding ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Plus className="h-3 w-3" />
                        )}
                        <span>{isAdding ? t.addingLink : t.addAndLink}</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          ) : scanCompleted ? (
            <p className="text-[11px] text-white/50">{t.noExternalFound}</p>
          ) : null}
        </div>
      )}

      {/* Compact quick-hop strip inside MovieDetailModal */}
      {compact && directNeighbors.length > 0 && (
        <div className="relative z-10 flex items-center gap-1.5 overflow-x-auto border-t border-white/[0.08] bg-[#0A101D]/65 px-3.5 py-2.5">
          <span className="shrink-0 text-[10px] font-semibold text-white/45">{t.quickHop}</span>
          {directNeighbors.map((node) => {
            const title = getMovieDisplayText(node.movie, lang).primaryTitle;
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => onFocusMovie(node.id)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.04] px-2 py-1 text-[11px] font-medium text-white/85 transition-colors hover:border-[#5AC8FA]/50 hover:bg-[#0A84FF]/20 hover:text-white cursor-pointer"
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: node.fromDatabase ? '#A78BFA' : node.color }}
                />
                <span className="max-w-[130px] truncate">{title}</span>
                <span className="font-mono text-[10px] text-[#5AC8FA] tabular-nums">
                  {node.similarityToCenter}%
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
