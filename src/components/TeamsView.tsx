import { useEffect, useMemo, useState } from 'react';
import { Plus, Search, Sparkles, Star, Users, X } from 'lucide-react';
import {
  formatDexNumber,
  GAMES,
  getFallbackSpriteUrl,
  getSpriteUrl,
  POKEMON_TYPES,
} from '../constants';
import { snapshot } from '../hooks/usePokedexState';
import type { GameId, PokemonEntry } from '../types';

interface GameTeamData {
  team: Array<number | null>; // always length 6
  honorable: number[];
}

type TeamsStore = Partial<Record<Exclude<GameId, 'all'>, GameTeamData>>;

const TEAMS_STORAGE_KEY = 'pokedex_uno_teams_v1';
const PLAYABLE_GAMES = GAMES.filter(
  (g): g is typeof g & { id: Exclude<GameId, 'all'> } => g.id !== 'all'
);

function createEmptyTeam(): GameTeamData {
  return {
    team: [null, null, null, null, null, null],
    honorable: [],
  };
}

function readTeamsStore(): TeamsStore {
  try {
    const raw = localStorage.getItem(TEAMS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') return parsed as TeamsStore;
  } catch {
    // ignore storage errors
  }
  return {};
}

interface TeamsViewProps {
  theme: 'dark' | 'light';
}

export function TeamsView({ theme }: TeamsViewProps) {
  const isDark = theme === 'dark';
  const [selectedGame, setSelectedGame] = useState<Exclude<GameId, 'all'>>('xy');
  const [store, setStore] = useState<TeamsStore>(() => readTeamsStore());
  const [pickerTarget, setPickerTarget] = useState<
    { kind: 'team'; slot: number } | { kind: 'honorable' } | null
  >(null);
  const [pickerSearch, setPickerSearch] = useState('');
  const [pickerOnlyGame, setPickerOnlyGame] = useState(true);

  useEffect(() => {
    try {
      localStorage.setItem(TEAMS_STORAGE_KEY, JSON.stringify(store));
    } catch {
      // ignore storage errors
    }
  }, [store]);

  const pokemonById = useMemo(
    () => new Map(snapshot.pokemon.map((p) => [p.id, p])),
    []
  );

  const currentData: GameTeamData = store[selectedGame] ?? createEmptyTeam();
  const activeGameDef =
    PLAYABLE_GAMES.find((g) => g.id === selectedGame) ?? PLAYABLE_GAMES[0];

  const updateGameData = (
    updater: (prev: GameTeamData) => GameTeamData
  ) => {
    setStore((prev) => {
      const existing = prev[selectedGame] ?? createEmptyTeam();
      return {
        ...prev,
        [selectedGame]: updater({
          team: [...existing.team],
          honorable: [...existing.honorable],
        }),
      };
    });
  };

  const handleSelectPokemon = (pokemon: PokemonEntry) => {
    if (!pickerTarget) return;
    if (pickerTarget.kind === 'team') {
      updateGameData((d) => {
        d.team[pickerTarget.slot] = pokemon.id;
        return d;
      });
    } else {
      updateGameData((d) => {
        if (!d.honorable.includes(pokemon.id)) {
          d.honorable.push(pokemon.id);
        }
        return d;
      });
    }
    setPickerTarget(null);
    setPickerSearch('');
  };

  const handleRemoveTeamSlot = (slot: number) => {
    updateGameData((d) => {
      d.team[slot] = null;
      return d;
    });
  };

  const handleRemoveHonorable = (id: number) => {
    updateGameData((d) => {
      d.honorable = d.honorable.filter((x) => x !== id);
      return d;
    });
  };

  const pickerList = useMemo(() => {
    const base = pickerOnlyGame
      ? (snapshot.gameDexes[selectedGame] ?? [])
          .map((id) => pokemonById.get(id))
          .filter((x): x is PokemonEntry => Boolean(x))
      : snapshot.pokemon;

    const q = pickerSearch.trim().toLowerCase().replace(/^#/, '');
    if (!q) return base.slice(0, 120);
    return base
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.slug.includes(q) ||
          String(p.nationalId).includes(q) ||
          (p.formLabel?.toLowerCase().includes(q) ?? false)
      )
      .slice(0, 120);
  }, [pickerOnlyGame, pickerSearch, selectedGame, pokemonById]);

  const filledCount = currentData.team.filter((x) => x !== null).length;

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      {/* Header & Game Selector */}
      <div
        className={`rounded-3xl p-5 ring-1 ${
          isDark
            ? 'bg-slate-900/70 ring-slate-800'
            : 'bg-white ring-slate-200 shadow-sm'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-orange-500 text-white shadow-md shadow-rose-500/25">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold tracking-tight">Teams</h2>
              <p
                className={`text-xs ${
                  isDark ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                Escolhe um jogo e monta a tua equipa de 6 + menções honrosas.
              </p>
            </div>
          </div>

          <span
            className={`rounded-full px-3 py-1 font-mono text-xs font-semibold ${activeGameDef.badgeBg} ${activeGameDef.badgeText}`}
          >
            {activeGameDef.console} · {filledCount}/6
          </span>
        </div>

        {/* Game Pills */}
        <div className="mt-4 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {PLAYABLE_GAMES.map((g) => {
            const active = selectedGame === g.id;
            const gCount = (store[g.id]?.team ?? []).filter(
              (x) => x !== null
            ).length;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setSelectedGame(g.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? `bg-gradient-to-r ${g.accent} text-white shadow-sm`
                    : isDark
                    ? 'bg-slate-800/80 text-slate-300 ring-1 ring-slate-700/70 hover:bg-slate-700'
                    : 'bg-slate-100 text-slate-700 ring-1 ring-slate-200 hover:bg-slate-200'
                }`}
              >
                {g.shortLabel}
                {gCount > 0 && (
                  <span
                    className={`rounded-full px-1.5 text-[10px] font-mono ${
                      active ? 'bg-black/25 text-white' : 'bg-emerald-500/20 text-emerald-400'
                    }`}
                  >
                    {gCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Team (6 Slots) */}
      <section
        className={`rounded-3xl p-5 ring-1 ${
          isDark
            ? 'bg-slate-900/70 ring-slate-800'
            : 'bg-white ring-slate-200 shadow-sm'
        }`}
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-rose-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider">
              {activeGameDef.label} — Team ({filledCount}/6)
            </h3>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {currentData.team.map((pokemonId, slotIdx) => {
            const p = pokemonId !== null ? pokemonById.get(pokemonId) : null;
            if (!p) {
              return (
                <button
                  key={`slot-${slotIdx}`}
                  type="button"
                  onClick={() => {
                    setPickerSearch('');
                    setPickerOnlyGame(true);
                    setPickerTarget({ kind: 'team', slot: slotIdx });
                  }}
                  className={`flex min-h-[156px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-3 transition cursor-pointer ${
                    isDark
                      ? 'border-slate-700/80 bg-slate-950/40 text-slate-500 hover:border-rose-500/50 hover:text-rose-300'
                      : 'border-slate-300 bg-slate-50 text-slate-400 hover:border-rose-400 hover:text-rose-500'
                  }`}
                >
                  <Plus className="h-6 w-6" />
                  <span className="text-[11px] font-semibold">
                    Slot {slotIdx + 1}
                  </span>
                </button>
              );
            }

            const primaryType = POKEMON_TYPES[p.types[0]] ?? POKEMON_TYPES.normal;
            return (
              <div
                key={`slot-${slotIdx}-${p.id}`}
                onClick={() => {
                  setPickerSearch('');
                  setPickerOnlyGame(true);
                  setPickerTarget({ kind: 'team', slot: slotIdx });
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setPickerTarget({ kind: 'team', slot: slotIdx });
                  }
                }}
                className={`group relative flex min-h-[156px] flex-col items-center justify-between rounded-2xl p-3 ring-1 transition cursor-pointer ${
                  isDark
                    ? 'bg-slate-950/60 ring-slate-700/80 hover:ring-rose-500/60'
                    : 'bg-slate-50 ring-slate-200 hover:ring-rose-400'
                }`}
                style={{
                  backgroundImage: `radial-gradient(circle at 50% 35%, ${primaryType.color}24, transparent 70%)`,
                }}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="font-mono text-[10px] font-semibold text-slate-400">
                    {formatDexNumber(p.nationalId)}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveTeamSlot(slotIdx);
                    }}
                    aria-label={`Remover ${p.name}`}
                    className={`rounded-full p-1 transition cursor-pointer ${
                      isDark
                        ? 'text-slate-500 hover:bg-rose-500/20 hover:text-rose-300'
                        : 'text-slate-400 hover:bg-rose-100 hover:text-rose-600'
                    }`}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <img
                  src={getSpriteUrl(p.id, false)}
                  alt={p.name}
                  loading="lazy"
                  onError={(e) => {
                    const target = e.currentTarget;
                    const fallback = getFallbackSpriteUrl(p.id, false);
                    if (target.src !== fallback) target.src = fallback;
                  }}
                  className="my-1 h-20 w-20 object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.35)]"
                />

                <div className="w-full text-center">
                  <div className="truncate text-xs font-bold">{p.name}</div>
                  <div className="mt-1 flex flex-wrap items-center justify-center gap-1">
                    {p.types.map((tk) => {
                      const meta = POKEMON_TYPES[tk] ?? POKEMON_TYPES.normal;
                      return (
                        <span
                          key={tk}
                          className="rounded px-1.5 py-0.5 text-[9px] font-semibold uppercase"
                          style={{ backgroundColor: meta.bg, color: meta.color }}
                        >
                          {meta.label}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Honorable Mentions */}
      <section
        className={`rounded-3xl p-5 ring-1 ${
          isDark
            ? 'bg-slate-900/70 ring-slate-800'
            : 'bg-white ring-slate-200 shadow-sm'
        }`}
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Star className="h-4 w-4 text-amber-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider">
              Menções Honrosas ({currentData.honorable.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              setPickerSearch('');
              setPickerOnlyGame(true);
              setPickerTarget({ kind: 'honorable' });
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-400 ring-1 ring-amber-500/30 transition hover:bg-amber-500/25 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            Adicionar
          </button>
        </div>

        {currentData.honorable.length === 0 ? (
          <div
            className={`rounded-2xl border-2 border-dashed py-10 text-center text-xs ${
              isDark
                ? 'border-slate-800 text-slate-500'
                : 'border-slate-200 text-slate-400'
            }`}
          >
            Ainda não adicionaste menções honrosas para {activeGameDef.shortLabel}.
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8">
            {currentData.honorable.map((id) => {
              const p = pokemonById.get(id);
              if (!p) return null;
              return (
                <div
                  key={`hm-${id}`}
                  className={`relative flex flex-col items-center rounded-2xl p-2.5 ring-1 ${
                    isDark
                      ? 'bg-slate-950/60 ring-slate-800'
                      : 'bg-slate-50 ring-slate-200'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleRemoveHonorable(id)}
                    aria-label={`Remover ${p.name}`}
                    className={`absolute right-1.5 top-1.5 rounded-full p-0.5 cursor-pointer ${
                      isDark
                        ? 'text-slate-500 hover:bg-rose-500/20 hover:text-rose-300'
                        : 'text-slate-400 hover:bg-rose-100 hover:text-rose-600'
                    }`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                  <img
                    src={getSpriteUrl(p.id, false)}
                    alt={p.name}
                    loading="lazy"
                    onError={(e) => {
                      const target = e.currentTarget;
                      const fallback = getFallbackSpriteUrl(p.id, false);
                      if (target.src !== fallback) target.src = fallback;
                    }}
                    className="h-14 w-14 object-contain"
                  />
                  <span className="mt-1 font-mono text-[9px] text-slate-400">
                    {formatDexNumber(p.nationalId)}
                  </span>
                  <span className="w-full truncate text-center text-[10px] font-semibold">
                    {p.name}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Pokemon Picker Modal */}
      {pickerTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
          onClick={() => setPickerTarget(null)}
        >
          <div
            className={`animate-modal-in relative flex max-h-[85vh] w-full max-w-2xl flex-col rounded-3xl p-5 ring-1 shadow-2xl ${
              isDark
                ? 'bg-[#0d1326] text-slate-100 ring-slate-700/80'
                : 'bg-white text-slate-900 ring-slate-200'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className="text-base font-extrabold">
                {pickerTarget.kind === 'team'
                  ? `Escolher Pokémon — Slot ${pickerTarget.slot + 1}`
                  : 'Adicionar Menção Honrosa'}
              </h3>
              <button
                type="button"
                onClick={() => setPickerTarget(null)}
                className={`rounded-xl p-1.5 cursor-pointer ${
                  isDark
                    ? 'bg-slate-800 text-slate-300 hover:text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-3 flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-[180px]">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  autoFocus
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                  placeholder="Pesquisar Pokémon ou #ID..."
                  className={`w-full rounded-xl py-2 pl-9 pr-3 text-base sm:text-sm outline-none ring-1 ${
                    isDark
                      ? 'bg-slate-900 text-white placeholder:text-slate-500 ring-slate-700 focus:ring-rose-500/60'
                      : 'bg-slate-50 text-slate-900 placeholder:text-slate-400 ring-slate-200 focus:ring-rose-500/60'
                  }`}
                />
              </div>
              <button
                type="button"
                onClick={() => setPickerOnlyGame((v) => !v)}
                className={`rounded-xl px-3 py-2 text-xs font-semibold ring-1 transition cursor-pointer ${
                  pickerOnlyGame
                    ? 'bg-rose-500/15 text-rose-400 ring-rose-500/30'
                    : isDark
                    ? 'bg-slate-800 text-slate-300 ring-slate-700'
                    : 'bg-slate-100 text-slate-700 ring-slate-200'
                }`}
              >
                {pickerOnlyGame ? `Só ${activeGameDef.shortLabel}` : 'Todos os jogos'}
              </button>
            </div>

            <div className="grid flex-1 grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-5">
              {pickerList.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectPokemon(p)}
                  className={`flex flex-col items-center rounded-2xl p-2 ring-1 transition cursor-pointer ${
                    isDark
                      ? 'bg-slate-900/70 ring-slate-800 hover:bg-slate-800 hover:ring-rose-500/50'
                      : 'bg-slate-50 ring-slate-200 hover:bg-slate-100 hover:ring-rose-400'
                  }`}
                >
                  <img
                    src={getSpriteUrl(p.id, false)}
                    alt={p.name}
                    loading="lazy"
                    onError={(e) => {
                      const target = e.currentTarget;
                      const fallback = getFallbackSpriteUrl(p.id, false);
                      if (target.src !== fallback) target.src = fallback;
                    }}
                    className="h-12 w-12 object-contain"
                  />
                  <span className="mt-1 font-mono text-[9px] text-slate-400">
                    {formatDexNumber(p.nationalId)}
                  </span>
                  <span className="w-full truncate text-center text-[10px] font-semibold">
                    {p.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
