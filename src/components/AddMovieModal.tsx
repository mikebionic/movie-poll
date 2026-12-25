import React, { useEffect, useState } from 'react';
import { Check, Film, Globe, Loader2, Search, Star, X } from 'lucide-react';
import { COPY } from '../lib/i18n';
import { DiscoveredMovie, discoverMoviesFromOpenDbs } from '../lib/movieDiscovery';
import { NewMoviePayload } from '../store/useCinemaStore';
import { Category, Language, MediaType, MovieCollection } from '../types';

interface AddMovieModalProps {
  lang: Language;
  categories: Category[];
  collections: MovieCollection[];
  initialDiscovered?: DiscoveredMovie | null;
  onClose: () => void;
  onAddMovie: (payload: NewMoviePayload) => void;
}

export const AddMovieModal: React.FC<AddMovieModalProps> = ({
  lang,
  categories,
  collections,
  initialDiscovered = null,
  onClose,
  onAddMovie,
}) => {
  const t = COPY[lang].addModal;

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<DiscoveredMovie[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchMessage, setSearchMessage] = useState<string | null>(null);

  const [title, setTitle] = useState(initialDiscovered?.title || '');
  const [titleRu, setTitleRu] = useState(initialDiscovered?.titleRu || '');
  const [director, setDirector] = useState(initialDiscovered?.director || '');
  const [year, setYear] = useState(initialDiscovered?.year ? String(initialDiscovered.year) : '');
  const [runtimeMinutes, setRuntimeMinutes] = useState(
    initialDiscovered?.runtimeMinutes ? String(initialDiscovered.runtimeMinutes) : ''
  );
  const [externalRating, setExternalRating] = useState(initialDiscovered?.externalRating || '');
  const [externalRatingSource, setExternalRatingSource] = useState(
    initialDiscovered?.externalRatingSource || ''
  );
  const [imdbId, setImdbId] = useState(initialDiscovered?.imdbId || '');
  const [genres, setGenres] = useState<string[]>(initialDiscovered?.genres || []);
  const [mediaType, setMediaType] = useState<MediaType>(initialDiscovered?.mediaType || 'movie');
  const [posterUrl, setPosterUrl] = useState(initialDiscovered?.posterUrl || '');
  const [description, setDescription] = useState(initialDiscovered?.description || '');
  const [descriptionRu, setDescriptionRu] = useState(initialDiscovered?.descriptionRu || '');
  const [externalUrl, setExternalUrl] = useState(initialDiscovered?.externalUrl || '');
  const [note, setNote] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedCollections, setSelectedCollections] = useState<string[]>([]);
  const [previewError, setPreviewError] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const handleOpenDbSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    setSearchMessage(null);
    try {
      const found = await discoverMoviesFromOpenDbs(query);
      setResults(found);
      if (found.length === 0) {
        setSearchMessage(t.noResults);
      }
    } catch {
      setSearchMessage(t.noResults);
    } finally {
      setSearching(false);
    }
  };

  const applyDiscovered = (item: DiscoveredMovie) => {
    setTitle(item.title);
    setTitleRu(item.titleRu || '');
    setDirector(item.director || '');
    setYear(item.year ? String(item.year) : '');
    setRuntimeMinutes(item.runtimeMinutes ? String(item.runtimeMinutes) : '');
    setExternalRating(item.externalRating || '');
    setExternalRatingSource(item.externalRatingSource || '');
    setImdbId(item.imdbId || '');
    setGenres(item.genres || []);
    setMediaType(item.mediaType);
    setPosterUrl(item.posterUrl || '');
    setDescription(item.description || '');
    setDescriptionRu(item.descriptionRu || '');
    setExternalUrl(item.externalUrl || '');
    setPreviewError(false);
    setResults([]);
  };

  const toggleCategory = (id: string) => {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleCollection = (id: string) => {
    setSelectedCollections((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const parsedYear = year.trim() ? parseInt(year.trim(), 10) : undefined;
    const parsedRuntime = runtimeMinutes.trim() ? parseInt(runtimeMinutes.trim(), 10) : undefined;

    onAddMovie({
      title: title.trim(),
      titleRu: titleRu.trim() || undefined,
      originalTitle: title.trim(),
      director: director.trim() || undefined,
      year: Number.isFinite(parsedYear) ? parsedYear : undefined,
      runtimeMinutes: Number.isFinite(parsedRuntime) ? parsedRuntime : undefined,
      externalRating: externalRating.trim() || undefined,
      externalRatingSource: externalRatingSource.trim() || undefined,
      imdbId: imdbId.trim() || undefined,
      genres,
      posterUrl: posterUrl.trim() || undefined,
      description: description.trim(),
      descriptionRu: descriptionRu.trim() || undefined,
      externalUrl: externalUrl.trim() || undefined,
      mediaType,
      note: note.trim() || undefined,
      categoryIds: selectedCategories,
      collectionIds: selectedCollections,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-6 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-movie-title"
    >
      <div
        className="apple-glass-sheet relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/[0.1] px-6 py-4">
          <h2 id="add-movie-title" className="text-base font-bold text-white">
            {t.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-white/55 hover:bg-white/[0.1] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Open Public Movie Database Discovery */}
          <div className="apple-glass-subtle rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <Globe className="h-3.5 w-3.5 text-[#5AC8FA]" />
                <span>{t.discoverTitle}</span>
              </div>
              <span className="text-[11px] text-white/45">{t.discoverSubtitle}</span>
            </div>

            <form onSubmit={handleOpenDbSearch} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/45" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.discoverPlaceholder}
                  className="apple-input h-10 w-full rounded-xl pl-9 pr-3 text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={searching}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#0A84FF] px-4 text-xs font-semibold text-white hover:bg-[#2997FF] disabled:opacity-60 cursor-pointer whitespace-nowrap"
              >
                {searching ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>{t.searching}</span>
                  </>
                ) : (
                  <span>{t.searchBtn}</span>
                )}
              </button>
            </form>

            {searchMessage && <p className="text-xs text-white/60">{searchMessage}</p>}

            {results.length > 0 && (
              <div className="max-h-60 space-y-1.5 overflow-y-auto pr-1">
                {results.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => applyDiscovered(item)}
                    className="flex w-full items-center gap-3 rounded-xl border border-white/[0.08] bg-black/25 p-2.5 text-left transition-colors hover:border-[#0A84FF]/50 hover:bg-white/[0.06] cursor-pointer"
                  >
                    {item.posterUrl ? (
                      <img
                        src={item.posterUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="h-14 w-9 rounded-lg object-cover shrink-0"
                      />
                    ) : (
                      <div className="flex h-14 w-9 items-center justify-center rounded-lg bg-white/[0.06] shrink-0">
                        <Film className="h-3.5 w-3.5 text-white/40" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <span className="truncate text-xs font-semibold text-white">
                          {item.title}
                        </span>
                        {item.titleRu && (
                          <span className="truncate text-[11px] text-white/50">
                            {item.titleRu}
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-white/55">
                        {item.year && <span className="font-mono tabular-nums">{item.year}</span>}
                        {item.director && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{item.director}</span>
                          </>
                        )}
                        {item.externalRating && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-0.5 font-mono text-[#5AC8FA]">
                              <Star className="h-2.5 w-2.5 fill-[#5AC8FA]" />
                              {item.externalRating}
                            </span>
                          </>
                        )}
                      </div>
                      {item.description && (
                        <p className="mt-0.5 line-clamp-1 text-[11px] text-white/45">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Bilingual Metadata Form (Saved to DB) */}
          <form id="add-movie-form" onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
              <div className="sm:col-span-3">
                <div className="aspect-[2/3] w-full overflow-hidden rounded-2xl border border-white/[0.12] bg-black/25 flex items-center justify-center">
                  {posterUrl.trim() && !previewError ? (
                    <img
                      src={posterUrl.trim()}
                      alt="Poster preview"
                      referrerPolicy="no-referrer"
                      onError={() => setPreviewError(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-1.5 px-2 text-center text-[11px] text-white/40">
                      <Film className="h-5 w-5 text-white/30" />
                      <span>{t.posterFallback}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-3 sm:col-span-9">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-white/75">
                      {t.titleEnRequired}
                    </label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Blade Runner 2049"
                      className="apple-input w-full rounded-xl px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-white/60">
                      {t.titleRu}
                    </label>
                    <input
                      type="text"
                      value={titleRu}
                      onChange={(e) => setTitleRu(e.target.value)}
                      placeholder="Бегущий по лезвию 2049"
                      className="apple-input w-full rounded-xl px-3.5 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-white/60">
                      {t.director}
                    </label>
                    <input
                      type="text"
                      value={director}
                      onChange={(e) => setDirector(e.target.value)}
                      placeholder="Denis Villeneuve"
                      className="apple-input w-full rounded-xl px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-white/60">
                      {t.format}
                    </label>
                    <select
                      value={mediaType}
                      onChange={(e) => setMediaType(e.target.value as MediaType)}
                      className="apple-input w-full rounded-xl px-3 py-2 text-sm"
                    >
                      <option value="movie" className="bg-[#0F1522]">
                        {t.movie}
                      </option>
                      <option value="series" className="bg-[#0F1522]">
                        {t.series}
                      </option>
                      <option value="episode" className="bg-[#0F1522]">
                        {t.episode}
                      </option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-white/60">{t.year}</label>
                    <input
                      type="number"
                      min={1890}
                      max={2035}
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      placeholder="2024"
                      className="apple-input w-full rounded-xl px-3 py-2 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-white/60">
                      {t.runtime}
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={999}
                      value={runtimeMinutes}
                      onChange={(e) => setRuntimeMinutes(e.target.value)}
                      placeholder="148"
                      className="apple-input w-full rounded-xl px-3 py-2 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-white/60">
                      {t.extRating}
                    </label>
                    <input
                      type="text"
                      value={externalRating}
                      onChange={(e) => setExternalRating(e.target.value)}
                      placeholder="8.7/10"
                      className="apple-input w-full rounded-xl px-3 py-2 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-white/60">
                      {t.extSource}
                    </label>
                    <input
                      type="text"
                      value={externalRatingSource}
                      onChange={(e) => setExternalRatingSource(e.target.value)}
                      placeholder="IMDb"
                      className="apple-input w-full rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-white/60">
                    {t.posterUrl}
                  </label>
                  <input
                    type="url"
                    value={posterUrl}
                    onChange={(e) => {
                      setPosterUrl(e.target.value);
                      setPreviewError(false);
                    }}
                    placeholder="https://upload.wikimedia.org/..."
                    className="apple-input w-full rounded-xl px-3.5 py-2 text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-white/75">{t.descEn}</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="apple-input w-full rounded-xl px-3.5 py-2.5 text-xs leading-relaxed"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-white/60">{t.descRu}</label>
                <textarea
                  rows={3}
                  value={descriptionRu}
                  onChange={(e) => setDescriptionRu(e.target.value)}
                  className="apple-input w-full rounded-xl px-3.5 py-2.5 text-xs leading-relaxed"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-white/60">
                  {t.externalLink}
                </label>
                <input
                  type="url"
                  value={externalUrl}
                  onChange={(e) => setExternalUrl(e.target.value)}
                  placeholder="https://www.imdb.com/title/..."
                  className="apple-input w-full rounded-xl px-3.5 py-2 text-xs"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-white/60">{t.note}</label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="apple-input w-full rounded-xl px-3.5 py-2 text-xs"
                />
              </div>
            </div>

            {/* Categories selector */}
            <div>
              <label className="mb-2 block text-xs font-medium text-white/70">
                {t.categories}
              </label>
              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => {
                  const active = selectedCategories.includes(cat.id);
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => toggleCategory(cat.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? ''
                          : 'border-white/[0.1] bg-white/[0.04] text-white/60 hover:bg-white/[0.08] hover:text-white'
                      }`}
                      style={
                        active
                          ? {
                              borderColor: `${cat.color}70`,
                              backgroundColor: `${cat.color}24`,
                              color: cat.color,
                            }
                          : undefined
                      }
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span>{cat.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {collections.length > 0 && (
              <div>
                <label className="mb-2 block text-xs font-medium text-white/70">
                  {t.collections}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {collections.map((col) => {
                    const active = selectedCollections.includes(col.id);
                    return (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => toggleCollection(col.id)}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-[#0A84FF]/55 bg-[#0A84FF]/20 text-white'
                            : 'border-white/[0.1] bg-white/[0.04] text-white/60 hover:bg-white/[0.08] hover:text-white'
                        }`}
                      >
                        {active && <Check className="h-3 w-3 text-[#5AC8FA]" />}
                        <span>{col.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </form>
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-white/[0.1] px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/[0.14] bg-white/[0.05] px-4 py-2 text-xs font-semibold text-white/80 hover:bg-white/[0.1] cursor-pointer"
          >
            {t.cancel}
          </button>
          <button
            type="submit"
            form="add-movie-form"
            className="rounded-xl bg-[#0A84FF] px-5 py-2 text-xs font-semibold text-white shadow-[0_6px_18px_rgba(10,132,255,0.38)] hover:bg-[#2997FF] cursor-pointer"
          >
            {t.submit}
          </button>
        </div>
      </div>
    </div>
  );
};
