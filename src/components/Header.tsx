import { useEffect, useRef, useState } from 'react';
import { Download, Globe, Heart, LogOut, Moon, RotateCcw, Settings, Sparkles, Sun, Upload, Users } from 'lucide-react';
import { LANGUAGES, type LanguageCode, type Translations } from '../i18n';
import type { GameDefinition } from '../types';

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
  userName: string;
  userEmail: string;
  cloudSyncStatus: 'local' | 'loading' | 'synced' | 'error';
  onSignOut: () => void;
  activeTab: 'pokedex' | 'teams';
  onTabChange: (tab: 'pokedex' | 'teams') => void;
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
  userName,
  userEmail,
  cloudSyncStatus,
  onSignOut,
  activeTab,
  onTabChange,
}: HeaderProps) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pct = totalInView > 0 ? (caughtInView / totalInView) * 100 : 0;
  const globalPct = totalPokemonGlobal > 0 ? (totalCaughtGlobal / totalPokemonGlobal) * 100 : 0;
  const isDark = theme === 'dark';
  const activeRegion = activeGame.id === 'all' ? t.allRegions : activeGame.region;
  const activeConsole = activeGame.id === 'all' ? t.allConsoles : activeGame.console;
  const activeLabel = activeGame.id === 'all' ? t.nationalDex : activeGame.label;
  const syncLabel = cloudSyncStatus === 'loading' ? t.syncing : cloudSyncStatus === 'error' ? t.syncError : t.synced;

  useEffect(() => {
    if (!settingsOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!settingsRef.current?.contains(event.target as Node)) setSettingsOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSettingsOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [settingsOpen]);

  const menuButtonClass = `flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition ${
    isDark ? 'text-slate-200 hover:bg-slate-800' : 'text-slate-700 hover:bg-slate-100'
  }`;

  return (
    <header className="relative z-30 border-b border-slate-500/15 bg-transparent">
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img src="/logo.svg" alt="Pokédex Uno" className="h-10 w-10 shrink-0 rounded-2xl shadow-lg shadow-rose-500/25 ring-1 ring-white/15" />
            <h1 className={`text-xl font-extrabold tracking-tight sm:text-2xl ${isDark ? 'text-white' : 'text-slate-900'}`}>
              Pokédex <span className="bg-gradient-to-r from-rose-400 to-orange-400 bg-clip-text text-transparent">Uno</span>
            </h1>
            <button
              type="button"
              onClick={() => onTabChange(activeTab === 'teams' ? 'pokedex' : 'teams')}
              className={`ml-1 inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold ring-1 transition cursor-pointer ${
                activeTab === 'teams'
                  ? 'bg-gradient-to-r from-rose-500 to-orange-500 text-white ring-rose-400/50 shadow-sm'
                  : isDark
                  ? 'bg-slate-800/80 text-slate-200 ring-slate-700/80 hover:bg-slate-700'
                  : 'bg-white text-slate-700 ring-slate-200 hover:bg-slate-100 shadow-sm'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              Teams
            </button>
          </div>

          <a
            href="https://github.com/sponsors/FPMota"
            target="_blank"
            rel="noreferrer"
            className={`order-3 mx-auto inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition ring-1 sm:absolute sm:left-1/2 sm:top-1/2 sm:order-none sm:mx-0 sm:-translate-x-1/2 sm:-translate-y-1/2 ${
              isDark ? 'bg-pink-500/10 text-pink-300 ring-pink-500/25 hover:bg-pink-500/20' : 'bg-pink-50 text-pink-700 ring-pink-200 hover:bg-pink-100'
            }`}
          >
            <Heart className="h-4 w-4 fill-pink-500 text-pink-500" />
            {t.sponsor}
          </a>

          <div className="ml-auto flex items-center gap-2" ref={settingsRef}>
            <span className={`max-w-36 truncate text-xs font-semibold sm:max-w-52 sm:text-sm ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
              <span className="hidden sm:inline">{t.welcome}, </span>{userName}
            </span>
            <button
              type="button"
              onClick={() => setSettingsOpen((open) => !open)}
              aria-label={t.settings}
              aria-expanded={settingsOpen}
              title={t.settings}
              className={`flex h-10 w-10 items-center justify-center rounded-xl ring-1 transition ${
                settingsOpen
                  ? 'bg-rose-500 text-white ring-rose-400'
                  : isDark
                    ? 'bg-slate-800/80 text-slate-200 ring-slate-700 hover:bg-slate-700'
                    : 'bg-white text-slate-700 ring-slate-200 hover:bg-slate-100'
              }`}
            >
              <Settings className={`h-4.5 w-4.5 transition-transform ${settingsOpen ? 'rotate-45' : ''}`} />
            </button>

            {settingsOpen && (
              <div className={`absolute right-0 top-full z-50 mt-3 w-[min(21rem,calc(100vw-2rem))] origin-top-right animate-modal-in rounded-2xl p-2 shadow-2xl ring-1 ${isDark ? 'bg-[#111827] text-slate-100 ring-slate-700' : 'bg-white text-slate-900 ring-slate-200'}`}>
                <div className={`mb-1 flex items-center gap-3 rounded-xl px-3 py-3 ${isDark ? 'bg-slate-900/80' : 'bg-slate-50'}`}>
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-rose-400 to-orange-400 text-sm font-black text-white">
                    {(userName.trim()[0] || userEmail[0] || 'U').toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold">{userName}</p>
                    <p className={`truncate text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{userEmail}</p>
                  </div>
                  <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${cloudSyncStatus === 'error' ? 'bg-rose-400' : cloudSyncStatus === 'loading' ? 'animate-pulse bg-amber-400' : 'bg-emerald-400'}`} title={syncLabel} />
                </div>

                <div className={`my-1 flex items-center gap-3 rounded-xl px-3 py-2 text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                  <Sparkles className="h-4 w-4 text-amber-400" />
                  <span>{t.shiniesRegistered}</span>
                  <span className="ml-auto font-mono font-bold text-amber-400">{shinyCount}</span>
                </div>

                <div className={`my-1 border-t ${isDark ? 'border-slate-800' : 'border-slate-100'}`} />
                <button type="button" className={menuButtonClass} onClick={() => { onExport(); setSettingsOpen(false); }}>
                  <Download className="h-4 w-4 text-emerald-400" /> {t.exportBackup}
                </button>
                <button type="button" className={menuButtonClass} onClick={() => fileInputRef.current?.click()}>
                  <Upload className="h-4 w-4 text-amber-400" /> {t.importBackup}
                </button>
                <input ref={fileInputRef} type="file" accept="application/json" className="hidden" onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) onImport(file);
                  event.target.value = '';
                  setSettingsOpen(false);
                }} />
                <button type="button" className={menuButtonClass} onClick={() => { onReset(); setSettingsOpen(false); }}>
                  <RotateCcw className="h-4 w-4 text-orange-400" /> {t.resetProgress}
                </button>

                <div className={`my-1 border-t ${isDark ? 'border-slate-800' : 'border-slate-100'}`} />
                <button type="button" className={menuButtonClass} onClick={onToggleTheme}>
                  {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-indigo-400" />}
                  {isDark ? t.toggleThemeLight : t.toggleThemeDark}
                </button>
                <label className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                  <Globe className="h-4 w-4 text-sky-400" />
                  <span>{t.language}</span>
                  <select value={language} onChange={(event) => onLanguageChange(event.target.value as LanguageCode)} aria-label={t.language} className={`ml-auto max-w-36 rounded-lg px-2 py-1.5 text-xs outline-none ${isDark ? 'bg-slate-800 text-slate-100' : 'bg-slate-100 text-slate-800'}`}>
                    {LANGUAGES.map((option) => <option key={option.code} value={option.code}>{option.flag} {option.label}</option>)}
                  </select>
                </label>
                <div className={`my-1 border-t ${isDark ? 'border-slate-800' : 'border-slate-100'}`} />
                <button type="button" className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-bold text-rose-500 transition hover:bg-rose-500/10" onClick={() => { setSettingsOpen(false); onSignOut(); }}>
                  <LogOut className="h-4 w-4" /> {t.signOut}
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className={`rounded-2xl p-4 ring-1 backdrop-blur-md sm:col-span-2 ${isDark ? 'bg-slate-900/75 ring-slate-700/60' : 'bg-white/85 ring-slate-200/90 shadow-sm'}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${activeGame.badgeBg} ${activeGame.badgeText}`}>{activeRegion}</span>
                  <span className={`font-mono text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{activeConsole} · {activeGame.year}</span>
                </div>
                <h2 className={`mt-1 text-base font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>{activeLabel}</h2>
              </div>
              <div className="text-right">
                <div className="font-mono text-xl font-bold tracking-tight text-emerald-400">{pct.toFixed(1)}%</div>
                <div className={`font-mono text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{caughtInView} / {totalInView}</div>
              </div>
            </div>
            <div className={`mt-3 h-2.5 w-full overflow-hidden rounded-full ${isDark ? 'bg-slate-800' : 'bg-slate-200'}`}>
              <div className={`h-full rounded-full bg-gradient-to-r ${activeGame.accent} transition-all duration-500 ease-out`} style={{ width: `${Math.min(100, pct)}%` }} />
            </div>
          </div>

          <div className={`flex items-center justify-between gap-3 rounded-2xl p-4 ring-1 backdrop-blur-md ${isDark ? 'bg-slate-900/75 ring-slate-700/60' : 'bg-white/85 ring-slate-200/90 shadow-sm'}`}>
            <div className="min-w-0">
              <div className={`text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{t.nationalProgress}</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className={`font-mono text-2xl font-extrabold ${isDark ? 'text-white' : 'text-slate-900'}`}>{totalCaughtGlobal}</span>
                <span className={`font-mono text-sm ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>/ {totalPokemonGlobal}</span>
              </div>
              <div className="mt-1 text-xs font-medium text-sky-400">{t.missingCount} {Math.max(0, totalPokemonGlobal - totalCaughtGlobal)}</div>
            </div>
            <div className="relative grid h-[5.25rem] w-[5.25rem] shrink-0 place-items-center" role="img" aria-label={`${t.nationalProgress}: ${globalPct.toFixed(1)}%`}>
              <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90">
                <defs>
                  <linearGradient id="national-progress-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#fb7185" />
                    <stop offset="100%" stopColor="#38bdf8" />
                  </linearGradient>
                </defs>
                <circle cx="50" cy="50" r="42" fill="none" stroke={isDark ? '#1e293b' : '#e2e8f0'} strokeWidth="8" />
                <circle cx="50" cy="50" r="42" fill="none" stroke="url(#national-progress-gradient)" strokeWidth="8" strokeLinecap="round" strokeDasharray={2 * Math.PI * 42} strokeDashoffset={(2 * Math.PI * 42) * (1 - Math.min(100, globalPct) / 100)} className="transition-[stroke-dashoffset] duration-700" />
              </svg>
              <span className={`font-mono text-sm font-extrabold ${isDark ? 'text-white' : 'text-slate-800'}`}>{globalPct.toFixed(0)}%</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
