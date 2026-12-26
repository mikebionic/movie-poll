import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Film,
  GitFork,
  LayoutGrid,
  LogOut,
  Menu,
  Pencil,
  Plus,
  Rows3,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { COPY } from '../lib/i18n';
import { ActiveTab, Language, UserProfile } from '../types';
import { UserAvatar } from './UserAvatar';

interface HeaderProps {
  lang: Language;
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  users: UserProfile[];
  currentUser: UserProfile;
  onSelectUser: (userId: string) => void;
  onUpdateDisplayName: (newName: string) => void;
  onSetUserAdmin?: (userId: string, makeAdmin: boolean) => void;
  isSupabaseConfigured: boolean;
  supabaseAuthenticated: boolean;
  onOpenAuthModal: () => void;
  onSignOut: () => void;
  onOpenAddMovie: () => void;
  onToggleMobileSidebar: () => void;
  onExitLocalPreview?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  lang,
  activeTab,
  onTabChange,
  users,
  currentUser,
  onSelectUser,
  onUpdateDisplayName,
  onSetUserAdmin,
  isSupabaseConfigured,
  supabaseAuthenticated,
  onOpenAuthModal,
  onSignOut,
  onOpenAddMovie,
  onToggleMobileSidebar,
  onExitLocalPreview,
}) => {
  const t = COPY[lang];
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [manageAdminsOpen, setManageAdminsOpen] = useState(false);
  const [nameDraft, setNameDraft] = useState(currentUser.name);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setNameDraft(currentUser.name);
  }, [currentUser.name]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
        setEditingName(false);
        setManageAdminsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameDraft.trim()) return;
    onUpdateDisplayName(nameDraft.trim());
    setEditingName(false);
    setUserMenuOpen(false);
  };

  return (
    <header className="apple-glass-header sticky top-0 z-30 h-16">
      <div className="mx-auto flex h-full max-w-[1600px] items-center justify-between gap-4 px-4 sm:px-6 lg:gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleMobileSidebar}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.12] bg-white/[0.05] text-white/80 hover:bg-white/[0.1] hover:text-white lg:hidden cursor-pointer"
            aria-label={t.header.openFilters}
          >
            <Menu className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => onTabChange('catalog')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus:outline-none"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#0A84FF]/90 to-[#5AC8FA]/80 text-white shadow-[0_4px_14px_rgba(10,132,255,0.4),inset_0_1px_0_rgba(255,255,255,0.35)]">
              <Film className="h-4 w-4" />
            </span>
            <span className="text-[17px] font-bold tracking-tight text-white">
              {t.brand}
            </span>
          </button>
        </div>

        {/* Zone 2: Clean Single-Line Navigation Links */}
        <nav
          className="hidden md:flex items-center gap-7 text-sm font-medium"
          aria-label="Primary navigation"
        >
          {(
            [
              { id: 'catalog', label: t.nav.catalog, icon: LayoutGrid },
              { id: 'board', label: t.nav.board, icon: Rows3 },
              { id: 'graph', label: t.nav.graph, icon: GitFork },
              { id: 'criteria', label: t.nav.criteria, icon: SlidersHorizontal },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`relative flex items-center gap-1.5 py-5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'text-white font-semibold' : 'text-white/60 hover:text-white/95'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#0A84FF] shadow-[0_0_10px_rgba(10,132,255,0.7)]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Account + Primary Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          {!isSupabaseConfigured && users.length > 0 ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-xl border border-white/[0.13] bg-white/[0.06] px-2.5 py-1.5 text-xs font-medium text-white/90 backdrop-blur-xl transition-colors hover:bg-white/[0.11] cursor-pointer whitespace-nowrap shrink-0"
              >
                <UserAvatar user={currentUser} size="md" className="shadow-inner" />
                <span className="hidden sm:inline max-w-[110px] truncate">{currentUser.name}</span>
                <ChevronDown className="h-3.5 w-3.5 text-white/50" />
              </button>

              {userMenuOpen && (
                <div className="apple-glass-sheet absolute right-0 mt-2 w-60 rounded-2xl p-1.5">
                  <div className="px-2.5 py-1.5 text-[11px] font-medium text-white/50">
                    {t.header.localMembers}
                  </div>
                  <div className="mt-0.5 space-y-0.5">
                    {users.map((user) => {
                      const active = user.id === currentUser.id;
                      return (
                        <button
                          key={user.id}
                          type="button"
                          onClick={() => {
                            onSelectUser(user.id);
                            setUserMenuOpen(false);
                          }}
                          className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#0A84FF]/20 text-white font-semibold'
                              : 'text-white/75 hover:bg-white/[0.08] hover:text-white'
                          }`}
                        >
                          <span className="flex items-center gap-2.5">
                            <UserAvatar user={user} size="md" />
                            <span>{user.name}</span>
                          </span>
                          {active && <Check className="h-3.5 w-3.5 text-[#5AC8FA]" />}
                        </button>
                      );
                    })}
                  </div>
                  {onExitLocalPreview && (
                    <div className="mt-1.5 border-t border-white/[0.1] pt-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setUserMenuOpen(false);
                          onExitLocalPreview();
                        }}
                        className="flex w-full items-center justify-center rounded-xl px-2.5 py-2 text-xs font-semibold text-[#5AC8FA] hover:bg-white/[0.07] cursor-pointer"
                      >
                        {t.header.backToCloud}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : supabaseAuthenticated ? (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-xl border border-white/[0.13] bg-white/[0.06] px-2.5 py-1.5 text-xs font-medium text-white/90 backdrop-blur-xl transition-colors hover:bg-white/[0.11] cursor-pointer whitespace-nowrap shrink-0"
              >
                <UserAvatar user={currentUser} size="md" />
                <span className="hidden sm:inline max-w-[120px] truncate">{currentUser.name}</span>
                <ChevronDown className="h-3.5 w-3.5 text-white/50" />
              </button>

              {userMenuOpen && (
                <div className="apple-glass-sheet absolute right-0 mt-2 w-64 rounded-2xl p-2 space-y-2">
                  <div className="px-2 py-1">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                      <span className="truncate">{currentUser.name}</span>
                      {currentUser.isAdmin && (
                        <span className="shrink-0 rounded-md border border-[#5AC8FA]/40 bg-[#0A84FF]/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#5AC8FA]">
                          {t.header.adminBadge}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-white/50 truncate">
                      {currentUser.email || (currentUser.isAnonymous ? t.header.guestBadge : 'movie-poll')}
                    </div>
                  </div>

                  {editingName ? (
                    <form onSubmit={handleSaveName} className="flex gap-1.5 px-1">
                      <input
                        type="text"
                        value={nameDraft}
                        onChange={(e) => setNameDraft(e.target.value)}
                        className="apple-input flex-1 rounded-lg px-2.5 py-1.5 text-xs"
                        autoFocus
                      />
                      <button
                        type="submit"
                        className="rounded-lg bg-[#0A84FF] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#2997FF] cursor-pointer"
                      >
                        {t.header.saveName}
                      </button>
                    </form>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setEditingName(true)}
                      className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs text-white/80 hover:bg-white/[0.08] hover:text-white cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5 text-white/50" />
                      <span>{t.header.editName}</span>
                    </button>
                  )}

                  {currentUser.isAdmin && onSetUserAdmin && users.length > 0 && (
                    <div className="border-t border-white/[0.1] pt-1.5">
                      <button
                        type="button"
                        onClick={() => setManageAdminsOpen((v) => !v)}
                        className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs text-white/80 hover:bg-white/[0.08] hover:text-white cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <ShieldCheck className="h-3.5 w-3.5 text-[#5AC8FA]" />
                          <span>{t.header.manageAdmins}</span>
                        </span>
                        <ChevronDown
                          className={`h-3.5 w-3.5 text-white/50 transition-transform ${
                            manageAdminsOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {manageAdminsOpen && (
                        <div className="mt-1 max-h-44 space-y-1 overflow-y-auto px-1 pb-1">
                          {users.map((u) => {
                            const isSelf = u.id === currentUser.id;
                            const isMemberAdmin = Boolean(u.isAdmin || isSelf);
                            return (
                              <div
                                key={u.id}
                                className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.03] px-2 py-1.5 text-[11px]"
                              >
                                <span className="flex items-center gap-1.5 min-w-0">
                                  <UserAvatar user={u} size="xs" />
                                  <span className="truncate text-white/85">{u.name}</span>
                                </span>
                                {isSelf ? (
                                  <span className="shrink-0 rounded-md bg-[#0A84FF]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#5AC8FA]">
                                    {t.header.youBadge}
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => onSetUserAdmin(u.id, !isMemberAdmin)}
                                    className={`shrink-0 rounded-lg border px-2 py-0.5 text-[10px] font-semibold transition-colors cursor-pointer ${
                                      isMemberAdmin
                                        ? 'border-red-400/35 bg-red-500/15 text-red-200 hover:bg-red-500/25'
                                        : 'border-[#5AC8FA]/35 bg-[#0A84FF]/15 text-[#5AC8FA] hover:bg-[#0A84FF]/30 hover:text-white'
                                    }`}
                                  >
                                    {isMemberAdmin ? t.header.removeAdmin : t.header.makeAdmin}
                                  </button>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="border-t border-white/[0.1] pt-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        setManageAdminsOpen(false);
                        onSignOut();
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs text-red-300 hover:bg-red-500/15 cursor-pointer"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>{t.header.signOut}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuthModal}
              className="rounded-xl border border-white/[0.14] bg-white/[0.06] px-3.5 py-2 text-xs font-semibold text-white/90 backdrop-blur-xl hover:bg-white/[0.12] cursor-pointer whitespace-nowrap shrink-0"
            >
              {t.header.signIn}
            </button>
          )}

          <button
            type="button"
            onClick={onOpenAddMovie}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A84FF] px-3.5 py-2 text-xs font-semibold text-white shadow-[0_6px_20px_rgba(10,132,255,0.38),inset_0_1px_0_rgba(255,255,255,0.28)] transition-all duration-150 hover:bg-[#2997FF] active:scale-[0.98] cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="h-4 w-4 stroke-[2.25]" />
            <span className="hidden sm:inline">{t.header.addMovie}</span>
            <span className="sm:hidden">{t.header.addShort}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
