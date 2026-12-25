import React, { useState } from 'react';
import { Plus, RotateCcw, SlidersHorizontal, Trash2 } from 'lucide-react';
import { COPY } from '../lib/i18n';
import { Criterion, Language } from '../types';
import { BAYESIAN_MIN_VOTES, getNormalizedWeights } from '../utils/smartScore';

interface CriteriaManagerProps {
  lang: Language;
  criteria: Criterion[];
  globalMean: number;
  ratedMoviesCount: number;
  totalVotesCount: number;
  isSupabaseConfigured: boolean;
  onAddCriterion: (name: string, weight: number) => void;
  onUpdateCriterion: (id: string, name: string, weight: number) => void;
  onDeleteCriterion: (id: string) => void;
  onResetCriteria: () => void;
  onResetDemoData: () => void;
}

export const CriteriaManager: React.FC<CriteriaManagerProps> = ({
  lang,
  criteria,
  globalMean,
  ratedMoviesCount,
  totalVotesCount,
  isSupabaseConfigured,
  onAddCriterion,
  onUpdateCriterion,
  onDeleteCriterion,
  onResetCriteria,
  onResetDemoData,
}) => {
  const t = COPY[lang].criteria;
  const [newName, setNewName] = useState('');
  const [newWeight, setNewWeight] = useState(15);
  const [confirmResetDemo, setConfirmResetDemo] = useState(false);

  const normalized = getNormalizedWeights(criteria);
  const rawTotal = criteria.reduce((acc, c) => acc + c.weight, 0);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddCriterion(newName, newWeight);
    setNewName('');
    setNewWeight(15);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">{t.title}</h1>
        <p className="mt-1.5 text-sm text-white/60">{t.subtitle}</p>
      </div>

      {/* Formula & live Bayesian stats */}
      <div className="apple-glass rounded-3xl p-6">
        <div className="space-y-2.5">
          <h2 className="text-sm font-semibold text-white">{t.formulaTitle}</h2>
          <div className="rounded-2xl border border-white/[0.1] bg-black/30 px-4 py-3 font-mono text-xs sm:text-sm text-[#5AC8FA]">
            SmartScore = (v / (v + m)) · R + (m / (v + m)) · C
          </div>
          <p className="max-w-2xl text-xs leading-relaxed text-white/55">{t.formulaDesc}</p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-white/[0.1] pt-5 sm:grid-cols-4">
          <div>
            <div className="text-[11px] text-white/50">{t.baselineC}</div>
            <div className="mt-1 font-mono text-xl font-bold tabular-nums text-[#5AC8FA]">
              {globalMean.toFixed(2)}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-white/50">{t.minVotesM}</div>
            <div className="mt-1 font-mono text-xl font-bold tabular-nums text-white">
              {BAYESIAN_MIN_VOTES}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-white/50">{t.ratedMovies}</div>
            <div className="mt-1 font-mono text-xl font-bold tabular-nums text-white">
              {ratedMoviesCount}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-white/50">{t.totalVotes}</div>
            <div className="mt-1 font-mono text-xl font-bold tabular-nums text-white">
              {totalVotesCount}
            </div>
          </div>
        </div>
      </div>

      {/* Active criteria list */}
      <div className="apple-glass rounded-3xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-[#5AC8FA]" />
            <h2 className="text-sm font-semibold text-white">{t.activeCriteria}</h2>
            <span className="font-mono text-xs tabular-nums text-white/45">
              ({t.weightSum(rawTotal)})
            </span>
          </div>

          <button
            type="button"
            onClick={onResetCriteria}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.12] bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-white/80 hover:bg-white/[0.1] hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t.resetDefaults}</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {criteria.map((crit) => (
            <div
              key={crit.id}
              className="flex flex-col gap-3 rounded-2xl border border-white/[0.1] bg-black/25 p-3.5 sm:flex-row sm:items-center"
            >
              <input
                type="text"
                value={crit.name}
                onChange={(e) => onUpdateCriterion(crit.id, e.target.value, crit.weight)}
                className="apple-input flex-1 rounded-xl px-3 py-1.5 text-sm font-semibold"
              />

              <div className="flex items-center gap-3 sm:w-72">
                <input
                  type="range"
                  min={5}
                  max={60}
                  step={5}
                  value={crit.weight}
                  onChange={(e) =>
                    onUpdateCriterion(crit.id, crit.name, parseInt(e.target.value, 10))
                  }
                  className="flex-1 accent-[#0A84FF] cursor-pointer"
                />
                <div className="w-24 text-right font-mono text-xs tabular-nums">
                  <span className="font-bold text-[#5AC8FA]">{normalized[crit.id]}%</span>
                  <span className="ml-1 text-white/45">({crit.weight})</span>
                </div>
                <button
                  type="button"
                  disabled={criteria.length <= 1}
                  onClick={() => onDeleteCriterion(crit.id)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-white/45 transition-colors hover:bg-red-500/20 hover:text-red-300 disabled:opacity-30 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleAdd}
          className="flex flex-col gap-3 border-t border-white/[0.1] pt-5 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <label className="mb-1.5 block text-xs font-medium text-white/60">
              {t.addLabel}
            </label>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={t.addPlaceholder}
              className="apple-input h-10 w-full rounded-xl px-3.5 text-sm"
            />
          </div>
          <div className="w-full sm:w-28">
            <label className="mb-1.5 block text-xs font-medium text-white/60">
              {t.weightLabel}
            </label>
            <input
              type="number"
              min={5}
              max={100}
              value={newWeight}
              onChange={(e) => setNewWeight(parseInt(e.target.value, 10) || 10)}
              className="apple-input h-10 w-full rounded-xl px-3 font-mono text-sm"
            />
          </div>
          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#0A84FF] px-4 text-xs font-semibold text-white hover:bg-[#2997FF] cursor-pointer whitespace-nowrap"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            <span>{t.addBtn}</span>
          </button>
        </form>
      </div>

      {!isSupabaseConfigured && (
        <div className="apple-glass flex flex-wrap items-center justify-between gap-4 rounded-3xl p-5">
          <div>
            <h3 className="text-sm font-semibold text-white">{t.localModeTitle}</h3>
            <p className="mt-0.5 text-xs text-white/55">{t.localModeDesc}</p>
          </div>

          {!confirmResetDemo ? (
            <button
              type="button"
              onClick={() => setConfirmResetDemo(true)}
              className="rounded-xl border border-white/[0.14] bg-white/[0.05] px-4 py-2 text-xs font-semibold text-white/80 hover:border-red-400/40 hover:bg-red-500/15 hover:text-red-200 cursor-pointer whitespace-nowrap"
            >
              {t.resetDemo}
            </button>
          ) : (
            <div className="flex items-center gap-2 text-xs">
              <span className="text-white/75">{t.confirmReset}</span>
              <button
                type="button"
                onClick={() => {
                  onResetDemoData();
                  setConfirmResetDemo(false);
                }}
                className="rounded-xl bg-red-500 px-3 py-1.5 font-semibold text-white hover:bg-red-400 cursor-pointer"
              >
                {t.confirmResetYes}
              </button>
              <button
                type="button"
                onClick={() => setConfirmResetDemo(false)}
                className="rounded-xl border border-white/[0.12] px-3 py-1.5 text-white/75 hover:text-white cursor-pointer"
              >
                {COPY[lang].detail.cancel}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
