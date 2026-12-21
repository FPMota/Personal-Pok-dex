import { useRef } from 'react';
import { Download, Globe, Heart, LogIn, LogOut, Moon, RotateCcw, Sparkles, Sun, Upload } from 'lucide-react';
import { LANGUAGES, type LanguageCode, type Translations } from '../i18n';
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
  language: LanguageCode;
  t: Translations;
  onToggleTheme: () => void;
  onLanguageChange: (lang: LanguageCode) => void;
  onExport: () => void;
  onImport: (file: File) => void;
  onReset: () => void;
  userEmail: string | null;
  cloudConfigured: boolean;
  cloudSyncStatus: 'local' | 'loading' | 'synced' | 'error';
  onGoogleSignIn: () => void;
  onSignOut: () => void;
}

export function Header({
  activeGame,
  caughtInView,
  totalInView,
  totalCaughtGlobal,
  totalPokemonGlobal,
  shinyCount,
  theme,
  language,
  t,
  onToggleTheme,
  onLanguageChange,
  onExport,
  onImport,
  onReset,
  userEmail,
  cloudConfigured,
  cloudSyncStatus,
  onGoogleSignIn,
  onSignOut,
}: HeaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pct = totalInView > 0 ? (caughtInView / totalInView) * 100 : 0;
  const globalPct = totalPokemonGlobal > 0 ? (totalCaughtGlobal / totalPokemonGlobal) * 100 : 0;
  const isDark = theme === 'dark';

  const activeRegion = activeGame.id === 'all' ? t.allRegions : activeGame.region;
  const activeConsole = activeGame.id === 'all' ? t.allConsoles : activeGame.console;
  const activeLabel = activeGame.id === 'all' ? t.nationalDex : activeGame.label;

  return (
    <header className="relative z-10 border-b border-slate-500/15 bg-transparent">
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
        {/* Top Navigation Row */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/logo.svg"
              alt="Pokédex Uno"
              className="h-10 w-10 shrink-0 rounded-2xl shadow-lg shadow-rose-500/25 ring-1 ring-white/15"
            />
            <div className="flex items-center gap-2">
              <h1
                className={`text-xl font-extrabold tracking-tight sm:text-2xl ${
                  isDark ? 'text-white' : 'text-slate-900'
                }`}
              >
                Pokédex{' '}
                <span className="bg-gradient-to-r from-rose-400 to-orange-400 bg-clip-text text-transparent">
                  Uno
                </span>
              </h1>
              <span className="rounded-full bg-rose-500/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-rose-400 ring-1 ring-rose-500/25">
                @{snapshot.meta.owner}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {userEmail ? (
              <button
                type="button"
                onClick={onSignOut}
                title={`Sincronizado como ${userEmail}. Terminar sessão`}
                className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold ring-1 ${isDark ? 'bg-emerald-500/10 text-emerald-300 ring-emerald-500/25 hover:bg-emerald-500/20' : 'bg-emerald-50 text-emerald-700 ring-emerald-200 hover:bg-emerald-100'}`}
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="max-w-32 truncate">{userEmail}</span>
                <span className="opacity-70">{cloudSyncStatus === 'loading' ? 'A sincronizar…' : cloudSyncStatus === 'error' ? 'Erro sync' : 'Sync'}</span>
              </button>
            ) : (
              <>
              <span className={`rounded-xl px-2 py-2 text-[10px] font-semibold ring-1 ${isDark ? 'text-slate-400 ring-slate-700/70' : 'text-slate-500 ring-slate-200'}`}>
                Modo local
              </span>
              <button
                type="button"
                onClick={onGoogleSignIn}
                disabled={!cloudConfigured}
                title={cloudConfigured ? 'Entrar com Google e sincronizar o progresso' : 'Configura VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY para ativar'}
                className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold ring-1 disabled:cursor-not-allowed disabled:opacity-50 ${isDark ? 'bg-slate-800/80 text-slate-200 ring-slate-700/80 hover:bg-slate-700' : 'bg-white text-slate-700 ring-slate-200 hover:bg-slate-100'}`}
              >
                <LogIn className="h-3.5 w-3.5 text-sky-400" />
                Entrar com Google
              </button>
              </>
            )}
            <a
              href="https://github.com/sponsors/FPMota"
              target="_blank"
              rel="noreferrer"
              className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-semibold transition ring-1 ${
                isDark
                  ? 'bg-pink-500/10 text-pink-300 ring-pink-500/25 hover:bg-pink-500/20'
                  : 'bg-pink-50 text-pink-700 ring-pink-200 hover:bg-pink-100'
              }`}
            >
              <Heart className="h-3.5 w-3.5 fill-pink-500 text-pink-500" />
              {t.sponsor}
            </a>

            {/* Compact Shiny pill */}
            <div
              title={t.shiniesRegistered}
              className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold ring-1 ${
                isDark
                  ? 'bg-amber-500/10 text-amber-300 ring-amber-500/25'
                  : 'bg-amber-50 text-amber-700 ring-amber-200'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-400" />
              <span className="font-mono">{shinyCount}</span>
              <span className="hidden sm:inline font-medium opacity-80">{t.shinies}</span>
            </div>

            <button
              type="button"
              onClick={onExport}
              title={t.exportBackup}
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
              title={t.importBackup}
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
              title={t.resetProgress}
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
              onClick={onToggleTheme}
              title={isDark ? t.toggleThemeLight : t.toggleThemeDark}
              className={`inline-flex h-8.5 w-8.5 items-center justify-center rounded-xl transition cursor-pointer ${
                isDark
                  ? 'bg-slate-800/80 text-amber-300 hover:bg-slate-700/80 ring-1 ring-slate-700/80'
                  : 'bg-white text-slate-700 hover:bg-slate-100 ring-1 ring-slate-200 shadow-sm'
              }`}
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Language Selector (top-right) */}
            <div
              className={`relative inline-flex items-center rounded-xl ring-1 ${
                isDark
                  ? 'bg-slate-800/80 text-slate-200 ring-slate-700/80'
                  : 'bg-white text-slate-700 ring-slate-200 shadow-sm'
              }`}
            >
              <Globe className="pointer-events-none ml-2.5 h-3.5 w-3.5 text-sky-400" />
              <select
                value={language}
                onChange={(e) => onLanguageChange(e.target.value as LanguageCode)}
                aria-label="Language"
                className={`appearance-none bg-transparent py-1.5 pl-1.5 pr-3 text-xs font-semibold outline-none cursor-pointer ${
                  isDark ? 'text-slate-200' : 'text-slate-700'
                }`}
              >
                {LANGUAGES.map((lang) => (
                  <option
                    key={lang.code}
                    value={lang.code}
                    className={isDark ? 'bg-slate-900 text-slate-100' : 'bg-white text-slate-900'}
                  >
                    {lang.flag} {lang.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Progress Dashboard Row */}
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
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
                    {activeRegion}
                  </span>
                  <span className={`text-[11px] font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    {activeConsole} · {activeGame.year}
                  </span>
                </div>
                <h2 className={`mt-1 text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {activeLabel}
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
              {t.nationalProgress}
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
              {globalPct.toFixed(1)}% · {t.missingCount} {totalPokemonGlobal - totalCaughtGlobal}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
