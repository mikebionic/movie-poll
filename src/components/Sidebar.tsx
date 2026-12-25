import React, { useState } from 'react';
import {
  Check,
  Eye,
  EyeOff,
  FolderHeart,
  Layers,
  Plus,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { COPY } from '../lib/i18n';
import { Category, Language, Movie, MovieCollection, UserProfile, WatchFilter } from '../types';

const CATEGORY_COLORS = [
  '#0A84FF',
  '#5AC8FA',
  '#30D158',
  '#BF5AF2',
  '#FF375F',
  '#FF9F0A',
  '#FFD60A',
  '#5E5CE6',
  '#64D2FF',
  '#FF453A',
  '#AC8E68',
  '#98989D',
];

interface SidebarProps {
  lang: Language;
  categories: Category[];
  collections: MovieCollection[];
  movies: Movie[];
  users: UserProfile[];
  currentUserId: string;
  selectedCategoryIds: string[];
  onToggleCategory: (categoryId: string) => void;
  onClearCategories: () => void;
  selectedCollectionId: string | null;
  onSelectCollection: (collectionId: string | null) => void;
  watchFilter: WatchFilter;
  onSelectWatchFilter: (filter: WatchFilter) => void;
  onAddCategory: (name: string, color: string) => void;
  onDeleteCategory: (categoryId: string) => void;
  onAddCollection: (name: string, description: string) => void;
  onDeleteCollection: (collectionId: string) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  lang,
  categories,
  collections,
  movies,
  users,
  currentUserId,
  selectedCategoryIds,
  onToggleCategory,
  onClearCategories,
  selectedCollectionId,
  onSelectCollection,
  watchFilter,
  onSelectWatchFilter,
  onAddCategory,
  onDeleteCategory,
  onAddCollection,
  onDeleteCollection,
  mobileOpen,
  onCloseMobile,
}) => {
  const t = COPY[lang].sidebar;
  const [creatingCategory, setCreatingCategory] = useState(false);
  const [catName, setCatName] = useState('');
  const [catColor, setCatColor] = useState(CATEGORY_COLORS[0]);

  const [creatingCollection, setCreatingCollection] = useState(false);
  const [colName, setColName] = useState('');
  const [colDesc, setColDesc] = useState('');

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    onAddCategory(catName, catColor);
    setCatName('');
    setCreatingCategory(false);
  };

  const handleCreateCollection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!colName.trim()) return;
    onAddCollection(colName, colDesc);
    setColName('');
    setColDesc('');
    setCreatingCollection(false);
  };

  const totalUsers = users.length;
  const watchCounts = {
    all: movies.length,
    unwatched_by_me: movies.filter((m) => !m.watchedBy.includes(currentUserId)).length,
    unwatched_by_all: movies.filter((m) => m.watchedBy.length === 0).length,
    watched_by_all: movies.filter(
      (m) => totalUsers > 0 && users.every((u) => m.watchedBy.includes(u.id))
    ).length,
  };

  const categoryCounts: Record<string, number> = {};
  for (const m of movies) {
    for (const cid of m.categoryIds) {
      categoryCounts[cid] = (categoryCounts[cid] || 0) + 1;
    }
  }

  const sidebarContent = (
    <div className="flex h-full flex-col overflow-y-auto px-4 py-5 space-y-7">
      {/* Collections */}
      <div>
        <div className="mb-2 flex items-center justify-between px-2">
          <h2 className="text-xs font-semibold text-white/50">{t.collections}</h2>
          <button
            type="button"
            onClick={() => setCreatingCollection((v) => !v)}
            className="inline-flex h-6 w-6 items-center justify-center rounded-lg text-white/50 transition-colors hover:bg-white/[0.1] hover:text-white cursor-pointer"
            title={t.newCollection}
          >
            {creatingCollection ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          </button>
        </div>

        {creatingCollection && (
          <form
            onSubmit={handleCreateCollection}
            className="apple-glass-subtle mb-3 space-y-2 rounded-2xl p-3"
          >
            <input
              type="text"
              value={colName}
              onChange={(e) => setColName(e.target.value)}
              placeholder={t.collectionNamePlaceholder}
              className="apple-input w-full rounded-xl px-2.5 py-1.5 text-xs"
              autoFocus
            />
            <input
              type="text"
              value={colDesc}
              onChange={(e) => setColDesc(e.target.value)}
              placeholder={t.collectionDescPlaceholder}
              className="apple-input w-full rounded-xl px-2.5 py-1.5 text-xs"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-[#0A84FF] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#2997FF] cursor-pointer"
            >
              {t.createCollection}
            </button>
          </form>
        )}

        <div className="space-y-0.5">
          <button
            type="button"
            onClick={() => {
              onSelectCollection(null);
              onCloseMobile();
            }}
            className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
              selectedCollectionId === null
                ? 'bg-white/[0.12] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                : 'text-white/65 hover:bg-white/[0.06] hover:text-white'
            }`}
          >
            <span className="flex items-center gap-2.5 truncate">
              <Layers className="h-3.5 w-3.5 shrink-0 text-[#5AC8FA]" />
              <span className="truncate">{t.allMovies}</span>
            </span>
            <span className="font-mono text-[11px] tabular-nums text-white/45">
              {movies.length}
            </span>
          </button>

          {collections.map((col) => {
            const active = selectedCollectionId === col.id;
            const validCount = col.movieIds.filter((id) =>
              movies.some((m) => m.id === id)
            ).length;
            return (
              <div
                key={col.id}
                className={`group flex items-center justify-between rounded-xl transition-colors ${
                  active
                    ? 'bg-[#0A84FF]/20 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]'
                    : 'text-white/65 hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelectCollection(col.id);
                    onCloseMobile();
                  }}
                  className="flex min-w-0 flex-1 items-center gap-2.5 px-2.5 py-2 text-left text-xs font-medium cursor-pointer"
                  title={col.description || col.name}
                >
                  <FolderHeart
                    className={`h-3.5 w-3.5 shrink-0 ${
                      active ? 'text-[#5AC8FA]' : 'text-white/40'
                    }`}
                  />
                  <span className="truncate">{col.name}</span>
                </button>
                <div className="flex items-center gap-1 pr-2">
                  <span className="font-mono text-[11px] tabular-nums text-white/45 group-hover:hidden">
                    {validCount}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedCollectionId === col.id) onSelectCollection(null);
                      onDeleteCollection(col.id);
                    }}
                    className="hidden h-5 w-5 items-center justify-center rounded-md text-white/45 hover:bg-red-500/20 hover:text-red-300 group-hover:inline-flex cursor-pointer"
                    title={t.deleteCollection}
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Watch Status */}
      <div>
        <h2 className="mb-2 px-2 text-xs font-semibold text-white/50">{t.watchStatus}</h2>
        <div className="space-y-0.5">
          {(
            [
              { id: 'all', label: t.allMovies, icon: Eye, count: watchCounts.all },
              {
                id: 'unwatched_by_me',
                label: t.unwatchedByMe,
                icon: EyeOff,
                count: watchCounts.unwatched_by_me,
              },
              {
                id: 'unwatched_by_all',
                label: t.unwatchedByAll,
                icon: EyeOff,
                count: watchCounts.unwatched_by_all,
              },
              {
                id: 'watched_by_all',
                label: t.watchedByAll,
                icon: Users,
                count: watchCounts.watched_by_all,
              },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = watchFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectWatchFilter(item.id);
                  onCloseMobile();
                }}
                className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-white/[0.12] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                    : 'text-white/65 hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      active ? 'text-[#30D158]' : 'text-white/40'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                <span className="font-mono text-[11px] tabular-nums text-white/45">
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Categories */}
      <div className="flex-1">
        <div className="mb-2 flex items-center justify-between px-2">
          <div className="flex items-center gap-2">
            <h2 className="text-xs font-semibold text-white/50">{t.categories}</h2>
            {selectedCategoryIds.length > 0 && (
              <button
                type="button"
                onClick={onClearCategories}
                className="text-[11px] font-medium text-[#5AC8FA] hover:text-white cursor-pointer"
              >
                {t.reset} ({selectedCategoryIds.length})
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setCreatingCategory((v) => !v)}
            className="inline-flex h-6 w-6 items-center justify-center rounded-lg text-white/50 transition-colors hover:bg-white/[0.1] hover:text-white cursor-pointer"
            title={t.newCategory}
          >
            {creatingCategory ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          </button>
        </div>

        {creatingCategory && (
          <form
            onSubmit={handleCreateCategory}
            className="apple-glass-subtle mb-3 space-y-2.5 rounded-2xl p-3"
          >
            <input
              type="text"
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder={t.categoryNamePlaceholder}
              className="apple-input w-full rounded-xl px-2.5 py-1.5 text-xs"
              autoFocus
            />
            <div className="flex flex-wrap gap-1.5">
              {CATEGORY_COLORS.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setCatColor(color)}
                  className={`h-5 w-5 rounded-full transition-transform cursor-pointer ${
                    catColor === color
                      ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-[#0D131F]'
                      : 'opacity-80 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: color }}
                  aria-label={color}
                />
              ))}
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-[#0A84FF] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#2997FF] cursor-pointer"
            >
              {t.addCategory}
            </button>
          </form>
        )}

        <div className="space-y-0.5">
          {categories.map((cat) => {
            const active = selectedCategoryIds.includes(cat.id);
            const count = categoryCounts[cat.id] || 0;
            return (
              <div
                key={cat.id}
                className={`group flex items-center justify-between rounded-xl transition-colors ${
                  active
                    ? 'bg-white/[0.12] text-white'
                    : 'text-white/65 hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onToggleCategory(cat.id)}
                  className="flex min-w-0 flex-1 items-center gap-2.5 px-2.5 py-1.5 text-left text-xs font-medium cursor-pointer"
                >
                  <span
                    className="flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[5px] border"
                    style={{
                      borderColor: active ? cat.color : 'rgba(255,255,255,0.22)',
                      backgroundColor: active ? cat.color : 'transparent',
                    }}
                  >
                    {active && <Check className="h-2.5 w-2.5 text-[#070A10] stroke-[3]" />}
                  </span>
                  <span
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: cat.color }}
                  />
                  <span className="truncate">{cat.name}</span>
                </button>
                <div className="flex items-center gap-1 pr-2">
                  <span className="font-mono text-[11px] tabular-nums text-white/45 group-hover:hidden">
                    {count}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteCategory(cat.id)}
                    className="hidden h-5 w-5 items-center justify-center rounded-md text-white/45 hover:bg-red-500/20 hover:text-red-300 group-hover:inline-flex cursor-pointer"
                    title={t.deleteCategory}
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-[268px] shrink-0 border-r border-white/[0.09] bg-white/[0.025] backdrop-blur-2xl">
        <div className="sticky top-16 h-[calc(100vh-4rem)]">{sidebarContent}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/65 backdrop-blur-md"
            onClick={onCloseMobile}
          />
          <aside className="apple-glass-sheet relative flex h-full w-72 max-w-[85vw] flex-col">
            <div className="flex h-14 items-center justify-between border-b border-white/[0.1] px-4">
              <span className="text-sm font-semibold text-white">{t.filtersTitle}</span>
              <button
                type="button"
                onClick={onCloseMobile}
                className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-white/60 hover:bg-white/[0.1] hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-hidden">{sidebarContent}</div>
          </aside>
        </div>
      )}
    </>
  );
};
