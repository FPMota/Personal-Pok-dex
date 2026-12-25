import { Grid3X3, LayoutGrid, Search, Sparkles, X } from 'lucide-react';
import { GAMES, GENERATIONS, TYPE_LIST } from '../constants';
import type { Translations } from '../i18n';
import type { GameId, StatusFilter, ViewMode } from '../types';

interface FilterBarProps {
  search: string;
  gameFilter: GameId;
  statusFilter: StatusFilter;
  genFilter: number | 'all';
  typeFilter: string;
  viewMode: ViewMode;
  theme: 'dark' | 'light';
  t: Translations;
  resultCount: number;
  searchInputRef: React.RefObject<HTMLInputElement>;
  onSearchChange: (value: string) => void;
  onGameChange: (game: GameId) => void;
  onStatusChange: (status: StatusFilter) => void;
  onGenChange: (gen: number | 'all') => void;
  onTypeChange: (type: string) => void;
  onViewModeChange: (mode: ViewMode) => void;
  onClearFilters: () => void;
}

const CONSOLE_BADGES: Array<{ key: 'DS' | '3DS' | 'Switch'; label: string }> = [
  { key: 'DS', label: 'DS' },
  { key: '3DS', label: '3DS' },
  { key: 'Switch', label: 'Switch' },
];

export function FilterBar({
  search,
  gameFilter,
  statusFilter,
  genFilter,
  typeFilter,
  viewMode,
  theme,
  t,
  resultCount,
  searchInputRef,
  onSearchChange,
  onGameChange,
  onStatusChange,
  onGenChange,
  onTypeChange,
  onViewModeChange,
  onClearFilters,
}: FilterBarProps) {
  const isDark = theme === 'dark';
  const hasFilters =
    search !== '' ||
    gameFilter !== 'all' ||
    statusFilter !== 'all' ||
    genFilter !== 'all' ||
    typeFilter !== 'all';

  return (
    <section
      className={`sticky top-0 z-20 border-b backdrop-blur-xl transition-colors ${
        isDark
          ? 'border-slate-700/50 bg-[#080c18]/85'
          : 'border-slate-200/80 bg-slate-50/85'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8 space-y-3">
        {/* Game Filter Pills grouped by console (DS, 3DS, Switch) */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {/* Nacional pill */}
          {GAMES.filter((g) => g.id === 'all').map((g) => {
            const active = gameFilter === g.id;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => onGameChange(g.id)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? `bg-gradient-to-r ${g.accent} text-white shadow-sm shadow-black/20`
                    : isDark
                    ? 'bg-slate-800/75 text-slate-300 hover:bg-slate-700/80 hover:text-white ring-1 ring-slate-700/60'
                    : 'bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 ring-1 ring-slate-200'
                }`}
              >
                {t.nationalPill}
              </button>
            );
          })}

          {CONSOLE_BADGES.map((c) => {
            const consoleGames = GAMES.filter((g) => g.console === c.key);
            return (
              <div key={c.key} className="flex shrink-0 items-center gap-1.5">
                <span
                  className={`mx-1 h-4 w-px ${isDark ? 'bg-slate-700' : 'bg-slate-300'}`}
                  aria-hidden="true"
                />
                <span
                  className={`font-mono text-[10px] font-bold uppercase tracking-wider ${
                    isDark ? 'text-slate-500' : 'text-slate-400'
                  }`}
                >
                  {c.label}
                </span>
                {consoleGames.map((g) => {
                  const active = gameFilter === g.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => onGameChange(g.id)}
                      className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        active
                          ? `bg-gradient-to-r ${g.accent} text-white shadow-sm shadow-black/20`
                          : isDark
                          ? 'bg-slate-800/75 text-slate-300 hover:bg-slate-700/80 hover:text-white ring-1 ring-slate-700/60'
                          : 'bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 ring-1 ring-slate-200'
                      }`}
                    >
                      {g.shortLabel}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* Controls Row */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search Input (16px on mobile prevents iOS Safari auto-zoom) */}
          <div className="relative w-full min-w-[180px] sm:flex-1">
            <Search
              className={`pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 ${
                isDark ? 'text-slate-400' : 'text-slate-500'
              }`}
            />
            <input
              ref={searchInputRef}
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.searchPlaceholder}
              className={`w-full rounded-xl py-2 pl-9 pr-8 text-base sm:text-sm outline-none transition ring-1 ${
                isDark
                  ? 'bg-slate-900/90 text-white placeholder:text-slate-500 ring-slate-700/80 focus:ring-rose-500/60'
                  : 'bg-white text-slate-900 placeholder:text-slate-400 ring-slate-200 focus:ring-rose-500/60'
              }`}
            />
            {search && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-slate-400 hover:text-white cursor-pointer"
                aria-label={t.clearSearch}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Status Segmented Control */}
          <div
            className={`inline-flex rounded-xl p-1 ring-1 ${
              isDark ? 'bg-slate-900/90 ring-slate-700/80' : 'bg-white ring-slate-200'
            }`}
          >
            {(
              [
                { id: 'all', label: t.statusAll },
                { id: 'caught', label: t.statusCaught },
                { id: 'missing', label: t.statusMissing },
                { id: 'shiny', label: t.statusShiny },
              ] as const
            ).map((opt) => {
              const active = statusFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onStatusChange(opt.id)}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? opt.id === 'caught'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : opt.id === 'missing'
                        ? 'bg-rose-500/20 text-rose-400'
                        : opt.id === 'shiny'
                        ? 'bg-amber-500/20 text-amber-400'
                        : isDark
                        ? 'bg-slate-700 text-white'
                        : 'bg-slate-900 text-white'
                      : isDark
                      ? 'text-slate-400 hover:text-slate-200'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {opt.id === 'shiny' && <Sparkles className="h-3 w-3" />}
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Generation Select */}
          <select
            value={genFilter}
            onChange={(e) =>
              onGenChange(e.target.value === 'all' ? 'all' : Number(e.target.value))
            }
            aria-label="Filtrar por geração"
            className={`rounded-xl px-3 py-2 text-xs font-medium outline-none ring-1 cursor-pointer ${
              isDark
                ? 'bg-slate-900/90 text-slate-200 ring-slate-700/80 focus:ring-sky-500/60'
                : 'bg-white text-slate-700 ring-slate-200 focus:ring-sky-500/60'
            }`}
          >
            <option value="all">{t.allGenerations}</option>
            {GENERATIONS.map((gen) => (
              <option key={gen.id} value={gen.id}>
                {gen.label}
              </option>
            ))}
          </select>

          {/* Type Select */}
          <select
            value={typeFilter}
            onChange={(e) => onTypeChange(e.target.value)}
            aria-label={t.allTypes}
            className={`rounded-xl px-3 py-2 text-xs font-medium outline-none ring-1 cursor-pointer ${
              isDark
                ? 'bg-slate-900/90 text-slate-200 ring-slate-700/80 focus:ring-sky-500/60'
                : 'bg-white text-slate-700 ring-slate-200 focus:ring-sky-500/60'
            }`}
          >
            <option value="all">{t.allTypes}</option>
            {TYPE_LIST.map((typeItem) => (
              <option key={typeItem.id} value={typeItem.id}>
                {t.types[typeItem.id] ?? typeItem.label}
              </option>
            ))}
          </select>

          {/* View Mode Switcher: Compacta & Grelha only */}
          <div
            className={`inline-flex rounded-xl p-1 ring-1 ${
              isDark ? 'bg-slate-900/90 ring-slate-700/80' : 'bg-white ring-slate-200'
            }`}
          >
            {(
              [
                { id: 'compact', icon: Grid3X3, label: t.viewCompact },
                { id: 'grid', icon: LayoutGrid, label: t.viewGrid },
              ] as const
            ).map(({ id, icon: Icon, label }) => {
              const active = viewMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  title={label}
                  onClick={() => onViewModeChange(id)}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                    active
                      ? isDark
                        ? 'bg-slate-700 text-white'
                        : 'bg-slate-900 text-white'
                      : isDark
                      ? 'text-slate-400 hover:text-slate-200'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Result Count & Clear Filters */}
        <div className="flex items-center justify-between text-xs">
          <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>
            {t.showing} <strong className={isDark ? 'text-slate-200' : 'text-slate-800'}>{resultCount}</strong> Pokémon
            <span className="hidden sm:inline"> · {t.clickHint}</span>
          </span>
          {hasFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex items-center gap-1 font-medium text-rose-400 hover:text-rose-300 cursor-pointer"
            >
              <X className="h-3 w-3" />
              {t.clearFilters}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
