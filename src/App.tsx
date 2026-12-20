import { useEffect, useMemo, useRef, useState } from 'react';
import { Heart, SearchX } from 'lucide-react';
import { GAME_MAP } from './constants';
import { snapshot, usePokedexState } from './hooks/usePokedexState';
import { Header } from './components/Header';
import { FilterBar } from './components/FilterBar';
import { PokemonCard } from './components/PokemonCard';
import { BoxView } from './components/BoxView';
import { PokemonModal } from './components/PokemonModal';
import { DocsModal } from './components/DocsModal';
import type { GameId, PokemonEntry, StatusFilter, ViewMode } from './types';

interface ToastState {
  message: string;
  tone: 'success' | 'error' | 'info';
}

export function App() {
  const {
    caughtIds,
    shinyIds,
    notes,
    theme,
    syncing,
    setTheme,
    toggleCaught,
    toggleShiny,
    setBulkCaught,
    updateNote,
    resetToSnapshot,
    exportBackup,
    importBackup,
    syncFromPokedexTracker,
  } = usePokedexState();

  const [search, setSearch] = useState('');
  const [gameFilter, setGameFilter] = useState<GameId>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [genFilter, setGenFilter] = useState<number | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [selectedPokemon, setSelectedPokemon] = useState<PokemonEntry | null>(null);
  const [docsOpen, setDocsOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (message: string, tone: ToastState['tone'] = 'info') => {
    setToast({ message, tone });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  };

  // Keyboard shortcuts: "/" focuses search, "Escape" closes modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedPokemon(null);
        setDocsOpen(false);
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

  // List of Pokémon for the currently selected game (in regional order if a specific game is selected)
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
        const matchesName = p.name.toLowerCase().includes(q) || p.slug.includes(q);
        const matchesId = String(p.id).includes(q);
        if (!matchesName && !matchesId) return false;
      }
      return true;
    });
  }, [activeGamePokemon, search, statusFilter, genFilter, typeFilter, caughtIds, shinyIds]);

  const activeGame = GAME_MAP[gameFilter];
  const isDark = theme === 'dark';

  const handleSync = async () => {
    try {
      const { count } = await syncFromPokedexTracker();
      showToast(`Sincronizado com sucesso! ${count} espécies capturadas.`, 'success');
    } catch {
      showToast(
        'Não foi possível contactar o PokedexTracker diretamente (CORS). O snapshot local mantém os teus dados intactos!',
        'error'
      );
    }
  };

  const handleImport = async (file: File) => {
    try {
      const { count } = await importBackup(file);
      showToast(`Backup importado! ${count} Pokémon capturados.`, 'success');
    } catch {
      showToast('Erro ao importar backup. Verifica se o ficheiro JSON é válido.', 'error');
    }
  };

  const handleReset = () => {
    if (window.confirm('Queres repor os dados para o snapshot original do PokedexTracker?')) {
      resetToSnapshot();
      showToast('Dados repostos para o snapshot original.', 'info');
    }
  };

  const handleClearFilters = () => {
    setSearch('');
    setGameFilter('all');
    setStatusFilter('all');
    setGenFilter('all');
    setTypeFilter('all');
  };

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
        syncing={syncing}
        onToggleTheme={() => setTheme(isDark ? 'light' : 'dark')}
        onOpenDocs={() => setDocsOpen(true)}
        onSync={handleSync}
        onExport={() => {
          exportBackup();
          showToast('Backup JSON exportado!', 'success');
        }}
        onImport={handleImport}
        onReset={handleReset}
      />

      <FilterBar
        search={search}
        gameFilter={gameFilter}
        statusFilter={statusFilter}
        genFilter={genFilter}
        typeFilter={typeFilter}
        viewMode={viewMode}
        theme={theme}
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
              Nenhum Pokémon encontrado
            </h3>
            <p className="mt-1 text-xs">Tenta ajustar a pesquisa ou limpar os filtros ativos.</p>
            <button
              type="button"
              onClick={handleClearFilters}
              className="mt-4 rounded-xl bg-rose-500/15 px-4 py-2 text-xs font-semibold text-rose-400 ring-1 ring-rose-500/30 hover:bg-rose-500/25 cursor-pointer"
            >
              Limpar Filtros
            </button>
          </div>
        ) : viewMode === 'box' ? (
          <BoxView
            pokemonList={filteredPokemon}
            caughtIds={caughtIds}
            shinyIds={shinyIds}
            notes={notes}
            theme={theme}
            onToggleCaught={toggleCaught}
            onBulkCaught={setBulkCaught}
            onOpenDetail={setSelectedPokemon}
          />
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
                hasNote={Boolean(notes[pokemon.id])}
                compact={viewMode === 'compact'}
                theme={theme}
                onToggleCaught={toggleCaught}
                onOpenDetail={setSelectedPokemon}
              />
            ))}
          </div>
        )}
      </main>

      <footer
        className={`mt-10 border-t py-6 text-center text-xs ${
          isDark
            ? 'border-slate-800/80 text-slate-500'
            : 'border-slate-200 text-slate-500'
        }`}
      >
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 sm:flex-row sm:px-6 lg:px-8">
          <p className="inline-flex items-center gap-1">
            Feito com <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" /> para organizar a Pokédex pessoal de{' '}
            <strong className={isDark ? 'text-slate-300' : 'text-slate-700'}>@{snapshot.meta.username}</strong>
          </p>
          <p>
            Dados via{' '}
            <a href="https://pokeapi.co/" target="_blank" rel="noreferrer" className="text-sky-400 hover:underline">
              PokéAPI
            </a>{' '}
            &amp;{' '}
            <a href={snapshot.meta.sourceUrl} target="_blank" rel="noreferrer" className="text-rose-400 hover:underline">
              PokedexTracker
            </a>{' '}
            · Deploy automático na Vercel
          </p>
        </div>
      </footer>

      {selectedPokemon && (
        <PokemonModal
          pokemon={selectedPokemon}
          caught={caughtIds.has(selectedPokemon.id)}
          shiny={shinyIds.has(selectedPokemon.id)}
          note={notes[selectedPokemon.id] ?? ''}
          theme={theme}
          onClose={() => setSelectedPokemon(null)}
          onToggleCaught={toggleCaught}
          onToggleShiny={toggleShiny}
          onSaveNote={updateNote}
        />
      )}

      {docsOpen && <DocsModal theme={theme} onClose={() => setDocsOpen(false)} />}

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
