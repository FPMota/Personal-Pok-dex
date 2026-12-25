import { useEffect, useMemo, useRef, useState } from 'react';
import { Heart, SearchX } from 'lucide-react';
import { GAME_MAP } from './constants';
import { TRANSLATIONS } from './i18n';
import { snapshot, usePokedexState } from './hooks/usePokedexState';
import { Header } from './components/Header';
import { FilterBar } from './components/FilterBar';
import { PokemonCard } from './components/PokemonCard';
import { PokemonModal } from './components/PokemonModal';
import { InstallAppBanner } from './components/InstallAppBanner';
import { LoginPage } from './components/LoginPage';
import { TeamsView } from './components/TeamsView';
import type { GameId, PokemonEntry, StatusFilter, ViewMode } from './types';

interface ToastState {
  message: string;
  tone: 'success' | 'error' | 'info';
}

export function App() {
  const {
    caughtIds,
    shinyIds,
    theme,
    language,
    setTheme,
    setLanguage,
    toggleCaught,
    toggleShiny,
    resetToSnapshot,
    exportBackup,
    importBackup,
    userEmail,
    userName,
    authReady,
    cloudConfigured,
    cloudSyncStatus,
    cloudReady,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    signOut,
    retryCloudLoad,
  } = usePokedexState();

  const t = TRANSLATIONS[language];

  const [search, setSearch] = useState('');
  const [gameFilter, setGameFilter] = useState<GameId>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [genFilter, setGenFilter] = useState<number | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('compact');
  const [activeTab, setActiveTab] = useState<'pokedex' | 'teams'>('pokedex');
  const [selectedPokemon, setSelectedPokemon] = useState<PokemonEntry | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (message: string, tone: ToastState['tone'] = 'info') => {
    setToast({ message, tone });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  };

  const handleSignOut = () => {
    void signOut().catch((error: unknown) => {
      showToast(error instanceof Error ? error.message : 'Não foi possível terminar sessão.', 'error');
    });
  };

  // Keyboard shortcuts: "/" focuses search, "Escape" closes modal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedPokemon(null);
        return;
      }
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Build lookup map for fast game regional ordering
  const pokemonById = useMemo(
    () => new Map(snapshot.pokemon.map((p) => [p.id, p])),
    []
  );

  // List of Pokémon (including regional forms) for the currently selected game
  const activeGamePokemon = useMemo(() => {
    if (gameFilter === 'all') return snapshot.pokemon;
    const ids = snapshot.gameDexes[gameFilter] ?? [];
    const list: PokemonEntry[] = [];
    for (const id of ids) {
      const p = pokemonById.get(id);
      if (p) list.push(p);
    }
    return list;
  }, [gameFilter, pokemonById]);

  const caughtInActiveGame = useMemo(() => {
    let count = 0;
    for (const p of activeGamePokemon) {
      if (caughtIds.has(p.id)) count++;
    }
    return count;
  }, [activeGamePokemon, caughtIds]);

  // Apply search, status, generation, and type filters
  const filteredPokemon = useMemo(() => {
    const q = search.trim().toLowerCase().replace(/^#/, '');
    return activeGamePokemon.filter((p) => {
      if (statusFilter === 'caught' && !caughtIds.has(p.id)) return false;
      if (statusFilter === 'missing' && caughtIds.has(p.id)) return false;
      if (statusFilter === 'shiny' && !shinyIds.has(p.id)) return false;
      if (genFilter !== 'all' && p.generation !== genFilter) return false;
      if (typeFilter !== 'all' && !p.types.includes(typeFilter)) return false;
      if (q) {
        const matchesName =
          p.name.toLowerCase().includes(q) ||
          p.slug.includes(q) ||
          (p.formLabel?.toLowerCase().includes(q) ?? false);
        const matchesId = String(p.nationalId).includes(q);
        if (!matchesName && !matchesId) return false;
      }
      return true;
    });
  }, [activeGamePokemon, search, statusFilter, genFilter, typeFilter, caughtIds, shinyIds]);

  const activeGame = GAME_MAP[gameFilter];
  const isDark = theme === 'dark';

  const handleImport = async (file: File) => {
    try {
      const { count } = await importBackup(file);
      showToast(t.toastImported(count), 'success');
    } catch {
      showToast(t.toastImportError, 'error');
    }
  };

  const handleReset = () => {
    if (window.confirm(t.resetConfirm)) {
      resetToSnapshot();
      showToast(t.toastReset, 'info');
    }
  };

  const handleClearFilters = () => {
    setSearch('');
    setGameFilter('all');
    setStatusFilter('all');
    setGenFilter('all');
    setTypeFilter('all');
  };

  if (!authReady) {
    return <div className="flex min-h-screen items-center justify-center bg-[#080b14] text-sm font-medium text-slate-300">A preparar a tua Pokédex…</div>;
  }

  if (userEmail && !cloudReady) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#080b14] px-5 text-center text-slate-200">
        {cloudSyncStatus === 'error' ? (
          <>
            <p className="max-w-md text-sm">Could not load your cloud Pokédex. Check the Supabase table and connection, then try again.</p>
            <button type="button" onClick={retryCloudLoad} className="rounded-xl bg-rose-500 px-5 py-3 text-sm font-bold text-white hover:bg-rose-600">Retry cloud sync</button>
          </>
        ) : <p className="text-sm font-medium">Loading your cloud Pokédex…</p>}
      </div>
    );
  }

  if (!userEmail) {
    return (
      <LoginPage
        language={language}
        onLanguageChange={setLanguage}
        cloudConfigured={cloudConfigured}
        onGoogleSignIn={signInWithGoogle}
        onEmailSignIn={signInWithEmail}
        onEmailSignUp={signUpWithEmail}
      />
    );
  }

  return (
    <div
      className={`min-h-screen bg-pokedex-grid transition-colors duration-200 ${
        isDark ? 'bg-[#080c18] text-slate-100' : 'bg-slate-50 text-slate-900'
      }`}
    >
      <Header
        activeGame={activeGame}
        caughtInView={caughtInActiveGame}
        totalInView={activeGamePokemon.length}
        totalCaughtGlobal={caughtIds.size}
        totalPokemonGlobal={snapshot.pokemon.length}
        shinyCount={shinyIds.size}
        theme={theme}
        language={language}
        t={t}
        onToggleTheme={() => setTheme(isDark ? 'light' : 'dark')}
        onLanguageChange={setLanguage}
        onExport={() => {
          exportBackup();
          showToast(t.toastExported, 'success');
        }}
        onImport={handleImport}
        onReset={handleReset}
        userName={userName}
        userEmail={userEmail}
        cloudSyncStatus={cloudSyncStatus}
        onSignOut={() => {
          handleSignOut();
        }}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {activeTab === 'teams' ? (
        <TeamsView theme={theme} />
      ) : (
        <>
      <FilterBar
        search={search}
        gameFilter={gameFilter}
        statusFilter={statusFilter}
        genFilter={genFilter}
        typeFilter={typeFilter}
        viewMode={viewMode}
        theme={theme}
        t={t}
        resultCount={filteredPokemon.length}
        searchInputRef={searchInputRef}
        onSearchChange={setSearch}
        onGameChange={setGameFilter}
        onStatusChange={setStatusFilter}
        onGenChange={setGenFilter}
        onTypeChange={setTypeFilter}
        onViewModeChange={setViewMode}
        onClearFilters={handleClearFilters}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {filteredPokemon.length === 0 ? (
          <div
            className={`flex flex-col items-center justify-center rounded-3xl py-20 text-center ring-1 ${
              isDark
                ? 'bg-slate-900/40 ring-slate-800 text-slate-400'
                : 'bg-white ring-slate-200 text-slate-500'
            }`}
          >
            <SearchX className="h-12 w-12 opacity-50" />
            <h3 className={`mt-4 text-base font-bold ${isDark ? 'text-slate-200' : 'text-slate-800'}`}>
              {t.noPokemonFound}
            </h3>
            <p className="mt-1 text-xs">{t.noPokemonHint}</p>
            <button
              type="button"
              onClick={handleClearFilters}
              className="mt-4 rounded-xl bg-rose-500/15 px-4 py-2 text-xs font-semibold text-rose-400 ring-1 ring-rose-500/30 hover:bg-rose-500/25 cursor-pointer"
            >
              {t.clearFilters}
            </button>
          </div>
        ) : (
          <div
            className={
              viewMode === 'compact'
                ? 'grid grid-cols-3 gap-2 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10'
                : 'grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6'
            }
          >
            {filteredPokemon.map((pokemon) => (
              <PokemonCard
                key={pokemon.id}
                pokemon={pokemon}
                caught={caughtIds.has(pokemon.id)}
                shiny={shinyIds.has(pokemon.id)}
                compact={viewMode === 'compact'}
                theme={theme}
                t={t}
                onToggleCaught={toggleCaught}
                onOpenDetail={setSelectedPokemon}
              />
            ))}
          </div>
        )}
      </main>
        </>
      )}

      <footer
        className={`mt-10 border-t py-6 text-center text-xs ${
          isDark
            ? 'border-slate-800/80 text-slate-500'
            : 'border-slate-200 text-slate-500'
        }`}
      >
        <div className="mx-auto max-w-7xl space-y-2.5 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-2.5 sm:flex-row">
            <p className="inline-flex items-center gap-1.5">
              <img src="/logo.svg" alt="Pokédex Uno" className="h-4 w-4 rounded" />
              <strong className={isDark ? 'text-slate-300' : 'text-slate-700'}>Pokédex Uno</strong>
              <span>— {t.unofficialProject}</span>
              <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" />
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <p>
                {t.credits}{' '}
                <a href="https://pokeapi.co/" target="_blank" rel="noreferrer" className="text-sky-400 hover:underline">
                  PokéAPI
                </a>{' '}
                ·{' '}
                <a href="https://pokemondb.net/" target="_blank" rel="noreferrer" className="text-amber-400 hover:underline">
                  Pokémon Database
                </a>{' '}
                ·{' '}
                <a href="https://lucide.dev/" target="_blank" rel="noreferrer" className="text-emerald-400 hover:underline">
                  Lucide Icons
                </a>
              </p>
            </div>
          </div>

          <p className={`text-[11px] leading-relaxed ${isDark ? 'text-slate-500/85' : 'text-slate-400'}`}>
            <strong>{t.disclaimerTitle}</strong> {t.disclaimerBody}
          </p>
        </div>
      </footer>

      {selectedPokemon && (
        <PokemonModal
          pokemon={selectedPokemon}
          caughtIds={caughtIds}
          shinyIds={shinyIds}
          theme={theme}
          t={t}
          onClose={() => setSelectedPokemon(null)}
          onToggleCaught={toggleCaught}
          onToggleShiny={toggleShiny}
          onSelectPokemon={setSelectedPokemon}
        />
      )}

      <InstallAppBanner theme={theme} />

      {toast && (
        <div
          className={`animate-toast-in fixed bottom-5 right-5 z-50 max-w-sm rounded-2xl px-4 py-3 text-xs font-medium shadow-xl ring-1 backdrop-blur-md ${
            toast.tone === 'success'
              ? 'bg-emerald-950/90 text-emerald-200 ring-emerald-500/40'
              : toast.tone === 'error'
              ? 'bg-rose-950/90 text-rose-200 ring-rose-500/40'
              : 'bg-slate-900/90 text-slate-200 ring-slate-700'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}

export default App;
