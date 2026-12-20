import { useRef } from 'react';
import {
  BookOpen,
  Download,
  ExternalLink,
  Moon,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Sun,
  Upload,
} from 'lucide-react';
import type { GameDefinition } from '../types';
import { snapshot } from '../hooks/usePokedexState';

interface HeaderProps {
  activeGame: GameDefinition;
  caughtInView: number;
  totalInView: number;
  totalCaughtGlobal: number;
  totalPokemonGlobal: number;
  shinyCount: number;
  theme: 'dark' | 'light';
  syncing: boolean;
  onToggleTheme: () => void;
  onOpenDocs: () => void;
  onSync: () => void;
  onExport: () => void;
  onImport: (file: File) => void;
  onReset: () => void;
}

export function Header({
  activeGame,
  caughtInView,
  totalInView,
  totalCaughtGlobal,
  totalPokemonGlobal,
  shinyCount,
  theme,
  syncing,
  onToggleTheme,
  onOpenDocs,
  onSync,
  onExport,
  onImport,
  onReset,
}: HeaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pct = totalInView > 0 ? (caughtInView / totalInView) * 100 : 0;
  const globalPct = totalPokemonGlobal > 0 ? (totalCaughtGlobal / totalPokemonGlobal) * 100 : 0;
  const isDark = theme === 'dark';

  return (
    <header className="relative z-10 border-b border-slate-500/15 bg-transparent">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Top Navigation Row */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-red-600 shadow-lg shadow-rose-500/25 ring-1 ring-white/20">
              <img src="/pokeball.svg" alt="Pokéball" className="h-7 w-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1
                  className={`text-xl font-extrabold tracking-tight sm:text-2xl ${
                    isDark ? 'text-white' : 'text-slate-900'
                  }`}
                >
                  Personal Pokédex
                </h1>
                <span className="rounded-full bg-rose-500/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-rose-400 ring-1 ring-rose-500/25">
                  @{snapshot.meta.username}
                </span>
              </div>
              <p className={`text-xs sm:text-sm ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
                Coleção pessoal de <span className="font-medium text-sky-400">X &amp; Y</span> até{' '}
                <span className="font-medium text-emerald-400">Legends: Arceus</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={snapshot.meta.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition ${
                isDark
                  ? 'bg-slate-800/80 text-slate-200 hover:bg-slate-700/80 ring-1 ring-slate-700/80'
                  : 'bg-white text-slate-700 hover:bg-slate-100 ring-1 ring-slate-200 shadow-sm'
              }`}
            >
              <ExternalLink className="h-3.5 w-3.5 text-rose-400" />
              PokedexTracker
            </a>

            <button
              type="button"
              onClick={onSync}
              disabled={syncing}
              title="Sincronizar com PokedexTracker"
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition cursor-pointer disabled:opacity-60 ${
                isDark
                  ? 'bg-slate-800/80 text-slate-200 hover:bg-slate-700/80 ring-1 ring-slate-700/80'
                  : 'bg-white text-slate-700 hover:bg-slate-100 ring-1 ring-slate-200 shadow-sm'
              }`}
            >
              <RefreshCw className={`h-3.5 w-3.5 text-sky-400 ${syncing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">{syncing ? 'A sincronizar...' : 'Sincronizar'}</span>
            </button>

            <button
              type="button"
              onClick={onExport}
              title="Exportar backup JSON"
              className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium transition cursor-pointer ${
                isDark
                  ? 'bg-slate-800/80 text-slate-200 hover:bg-slate-700/80 ring-1 ring-slate-700/80'
                  : 'bg-white text-slate-700 hover:bg-slate-100 ring-1 ring-slate-200 shadow-sm'
              }`}
            >
              <Download className="h-3.5 w-3.5 text-emerald-400" />
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Importar backup JSON"
              className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium transition cursor-pointer ${
                isDark
                  ? 'bg-slate-800/80 text-slate-200 hover:bg-slate-700/80 ring-1 ring-slate-700/80'
                  : 'bg-white text-slate-700 hover:bg-slate-100 ring-1 ring-slate-200 shadow-sm'
              }`}
            >
              <Upload className="h-3.5 w-3.5 text-amber-400" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onImport(file);
                e.target.value = '';
              }}
            />

            <button
              type="button"
              onClick={onReset}
              title="Repor snapshot original"
              className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium transition cursor-pointer ${
                isDark
                  ? 'bg-slate-800/80 text-slate-300 hover:bg-rose-500/20 hover:text-rose-300 ring-1 ring-slate-700/80'
                  : 'bg-white text-slate-600 hover:bg-rose-50 hover:text-rose-600 ring-1 ring-slate-200 shadow-sm'
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={onOpenDocs}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 px-3 py-2 text-xs font-semibold text-white shadow-md shadow-rose-500/20 transition hover:brightness-110 cursor-pointer"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Sobre &amp; Docs
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              title={isDark ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
              className={`inline-flex h-8.5 w-8.5 items-center justify-center rounded-xl transition cursor-pointer ${
                isDark
                  ? 'bg-slate-800/80 text-amber-300 hover:bg-slate-700/80 ring-1 ring-slate-700/80'
                  : 'bg-white text-slate-700 hover:bg-slate-100 ring-1 ring-slate-200 shadow-sm'
              }`}
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Progress Dashboard Row */}
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* Active Game Progress Card */}
          <div
            className={`sm:col-span-2 rounded-2xl p-4 ring-1 backdrop-blur-md ${
              isDark
                ? 'bg-slate-900/75 ring-slate-700/60'
                : 'bg-white/85 ring-slate-200/90 shadow-sm'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${activeGame.badgeBg} ${activeGame.badgeText}`}
                  >
                    {activeGame.region}
                  </span>
                  <span className={`text-[11px] font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    {activeGame.console} · {activeGame.year}
                  </span>
                </div>
                <h2 className={`mt-1 text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {activeGame.label}
                </h2>
              </div>
              <div className="text-right">
                <div className="font-mono text-xl font-bold tracking-tight text-emerald-400">
                  {pct.toFixed(1)}%
                </div>
                <div className={`font-mono text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  {caughtInView} / {totalInView}
                </div>
              </div>
            </div>
            <div
              className={`mt-3 h-2.5 w-full overflow-hidden rounded-full ${
                isDark ? 'bg-slate-800' : 'bg-slate-200'
              }`}
            >
              <div
                className={`h-full rounded-full bg-gradient-to-r ${activeGame.accent} transition-all duration-500 ease-out`}
                style={{ width: `${Math.min(100, pct)}%` }}
              />
            </div>
          </div>

          {/* Global National Dex Stat */}
          <div
            className={`rounded-2xl p-4 ring-1 backdrop-blur-md ${
              isDark
                ? 'bg-slate-900/75 ring-slate-700/60'
                : 'bg-white/85 ring-slate-200/90 shadow-sm'
            }`}
          >
            <div className={`text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Progresso Nacional
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className={`font-mono text-2xl font-extrabold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                {totalCaughtGlobal}
              </span>
              <span className={`font-mono text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                / {totalPokemonGlobal}
              </span>
            </div>
            <div className="mt-1 text-xs font-medium text-sky-400">
              {globalPct.toFixed(1)}% completo · faltam {totalPokemonGlobal - totalCaughtGlobal}
            </div>
          </div>

          {/* Shiny & Tracker Stat */}
          <div
            className={`rounded-2xl p-4 ring-1 backdrop-blur-md ${
              isDark
                ? 'bg-slate-900/75 ring-slate-700/60'
                : 'bg-white/85 ring-slate-200/90 shadow-sm'
            }`}
          >
            <div className={`flex items-center gap-1.5 text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              Shinies Registados
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-extrabold text-amber-400">
                {shinyCount}
              </span>
              <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                brilhantes
              </span>
            </div>
            <div className={`mt-1 text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Tracker bruto: <span className="font-mono">{snapshot.meta.caughtEntriesInTracker}/{snapshot.meta.totalEntriesInTracker}</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
