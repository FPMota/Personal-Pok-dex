import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Ban,
  GripVertical,
  Plus,
  Save,
  Search,
  Sparkles,
  Star,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  formatDexNumber,
  GAMES,
  getFallbackSpriteUrl,
  getSpriteUrl,
  POKEMON_TYPES,
} from '../constants';
import { snapshot } from '../hooks/usePokedexState';
import { getSupabaseClient, supabaseConfigured } from '../lib/supabase';
import type { GameId, PokemonEntry } from '../types';

const SKIPPED_MARKER = -1;

export interface SavedTeamRecord {
  id: string;
  gameId: Exclude<GameId, 'all'>;
  team: Array<number | null>;
  honorable: number[];
  position: number;
}

function isSkippedTeam(record: SavedTeamRecord): boolean {
  return record.honorable.length === 1 && record.honorable[0] === SKIPPED_MARKER;
}

const TEAMS_STORAGE_KEY = 'pokedex_uno_saved_teams_v2';
const PLAYABLE_GAMES = GAMES.filter(
  (g): g is typeof g & { id: Exclude<GameId, 'all'> } => g.id !== 'all'
);

function emptySlots(): Array<number | null> {
  return [null, null, null, null, null, null];
}

function readLocalTeams(): SavedTeamRecord[] {
  try {
    const raw = localStorage.getItem(TEAMS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed as SavedTeamRecord[];
  } catch {
    // ignore storage errors
  }
  return [];
}

function writeLocalTeams(list: SavedTeamRecord[]) {
  try {
    localStorage.setItem(TEAMS_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // ignore storage errors
  }
}

interface TeamsViewProps {
  theme: 'dark' | 'light';
}

export function TeamsView({ theme }: TeamsViewProps) {
  const isDark = theme === 'dark';

  const [selectedGame, setSelectedGame] = useState<Exclude<GameId, 'all'>>('xy');
  const [draftTeam, setDraftTeam] = useState<Array<number | null>>(emptySlots);
  const [draftHonorable, setDraftHonorable] = useState<number[]>([]);
  const [savedTeams, setSavedTeams] = useState<SavedTeamRecord[]>(() => readLocalTeams());
  const [editingRecord, setEditingRecord] = useState<SavedTeamRecord | null>(null);
  const [slotDragIdx, setSlotDragIdx] = useState<number | null>(null);
  const [syncState, setSyncState] = useState<'idle' | 'saving' | 'saved' | 'local'>('idle');
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const [pickerTarget, setPickerTarget] = useState<
    { kind: 'team'; slot: number } | { kind: 'honorable' } | null
  >(null);
  const [pickerSearch, setPickerSearch] = useState('');
  const [pickerOnlyGame, setPickerOnlyGame] = useState(true);

  const pokemonById = useMemo(
    () => new Map(snapshot.pokemon.map((p) => [p.id, p])),
    []
  );

  const activeGameDef =
    PLAYABLE_GAMES.find((g) => g.id === selectedGame) ?? PLAYABLE_GAMES[0];

  // Load saved teams from Supabase on mount (falls back to localStorage if unavailable)
  useEffect(() => {
    let active = true;
    (async () => {
      if (!supabaseConfigured) return;
      try {
        const client = await getSupabaseClient();
        if (!client) return;
        const { data: userData } = await client.auth.getUser();
        if (!userData.user) return;
        const { data, error } = await client
          .from('user_teams')
          .select('id, game_id, team, honorable, position')
          .eq('user_id', userData.user.id)
          .order('position', { ascending: true });
        if (!error && Array.isArray(data) && active) {
          const loaded: SavedTeamRecord[] = data.map((row, idx) => ({
            id: String(row.id),
            gameId: row.game_id as Exclude<GameId, 'all'>,
            team: Array.isArray(row.team) ? row.team.slice(0, 6) : emptySlots(),
            honorable: Array.isArray(row.honorable) ? row.honorable : [],
            position: typeof row.position === 'number' ? row.position : idx,
          }));
          setSavedTeams(loaded);
          writeLocalTeams(loaded);
        }
      } catch {
        // Table may not exist yet; keep local cache seamlessly
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const persistTeams = async (nextList: SavedTeamRecord[]) => {
    const normalized = nextList.map((item, idx) => ({ ...item, position: idx }));
    setSavedTeams(normalized);
    writeLocalTeams(normalized);

    if (!supabaseConfigured) {
      setSyncState('local');
      return;
    }

    setSyncState('saving');
    try {
      const client = await getSupabaseClient();
      if (!client) {
        setSyncState('local');
        return;
      }
      const { data: userData } = await client.auth.getUser();
      if (!userData.user) {
        setSyncState('local');
        return;
      }
      const userId = userData.user.id;
      const rows = normalized.map((t) => ({
        id: t.id,
        user_id: userId,
        game_id: t.gameId,
        team: t.team,
        honorable: t.honorable,
        position: t.position,
      }));
      const { error } = await client.from('user_teams').upsert(rows, { onConflict: 'id' });
      if (error) {
        setSyncState('local');
      } else {
        setSyncState('saved');
        setTimeout(() => setSyncState('idle'), 2000);
      }
    } catch {
      setSyncState('local');
    }
  };

  const usedGameIds = useMemo(
    () => new Set(savedTeams.map((t) => t.gameId)),
    [savedTeams]
  );

  const skippedGameIds = useMemo(
    () => new Set(savedTeams.filter(isSkippedTeam).map((t) => t.gameId)),
    [savedTeams]
  );

  // If the currently selected game already has a team, switch to the first available game
  useEffect(() => {
    if (usedGameIds.has(selectedGame)) {
      const nextAvailable = PLAYABLE_GAMES.find((g) => !usedGameIds.has(g.id));
      if (nextAvailable) setSelectedGame(nextAvailable.id);
    }
  }, [usedGameIds, selectedGame]);

  const allGamesUsed = usedGameIds.size >= PLAYABLE_GAMES.length;

  const handleSaveTeam = async () => {
    if (usedGameIds.has(selectedGame)) return;
    const id =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `team-${Date.now()}`;

    const record: SavedTeamRecord = {
      id,
      gameId: selectedGame,
      team: [...draftTeam],
      honorable: [...draftHonorable],
      position: savedTeams.length,
    };

    await persistTeams([...savedTeams, record]);
    setDraftTeam(emptySlots());
    setDraftHonorable([]);
  };

  const handleMarkSkipped = async () => {
    if (usedGameIds.has(selectedGame)) return;
    const id =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `skip-${Date.now()}`;
    const record: SavedTeamRecord = {
      id,
      gameId: selectedGame,
      team: emptySlots(),
      honorable: [SKIPPED_MARKER],
      position: savedTeams.length,
    };
    await persistTeams([...savedTeams, record]);
    setDraftTeam(emptySlots());
    setDraftHonorable([]);
  };

  const handleSaveEditedModal = async () => {
    if (!editingRecord) return;
    const nextList = savedTeams.map((t) =>
      t.id === editingRecord.id ? editingRecord : t
    );
    await persistTeams(nextList);
    setEditingRecord(null);
  };

  const moveModalSlot = (fromIdx: number, toIdx: number) => {
    if (!editingRecord || toIdx < 0 || toIdx >= 6 || fromIdx === toIdx) return;
    const nextTeam = [...editingRecord.team];
    const tmp = nextTeam[fromIdx];
    nextTeam[fromIdx] = nextTeam[toIdx];
    nextTeam[toIdx] = tmp;
    setEditingRecord({ ...editingRecord, team: nextTeam });
  };

  const moveDraftSlot = (fromIdx: number, toIdx: number) => {
    if (toIdx < 0 || toIdx >= 6 || fromIdx === toIdx) return;
    setDraftTeam((prev) => {
      const next = [...prev];
      const tmp = next[fromIdx];
      next[fromIdx] = next[toIdx];
      next[toIdx] = tmp;
      return next;
    });
  };

  const handleDeleteTeam = async (id: string) => {
    const nextList = savedTeams.filter((t) => t.id !== id);
    setSavedTeams(nextList);
    writeLocalTeams(nextList);
    if (editingRecord?.id === id) {
      setEditingRecord(null);
    }
    if (!supabaseConfigured) return;
    try {
      const client = await getSupabaseClient();
      if (client) {
        await client.from('user_teams').delete().eq('id', id);
      }
    } catch {
      // ignore
    }
  };

  const handleEditTeam = (record: SavedTeamRecord) => {
    setEditingRecord({
      id: record.id,
      gameId: record.gameId,
      team: [...record.team],
      honorable: [...record.honorable],
      position: record.position,
    });
  };

  const moveTeam = async (fromIdx: number, toIdx: number) => {
    if (toIdx < 0 || toIdx >= savedTeams.length || fromIdx === toIdx) return;
    const next = [...savedTeams];
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    await persistTeams(next);
  };

  const handleSelectPokemon = (pokemon: PokemonEntry) => {
    if (!pickerTarget) return;
    if (editingRecord) {
      if (pickerTarget.kind === 'team') {
        const nextTeam = [...editingRecord.team];
        nextTeam[pickerTarget.slot] = pokemon.id;
        setEditingRecord({ ...editingRecord, team: nextTeam });
      } else {
        setEditingRecord({
          ...editingRecord,
          honorable: editingRecord.honorable.includes(pokemon.id)
            ? editingRecord.honorable
            : [...editingRecord.honorable, pokemon.id],
        });
      }
    } else if (pickerTarget.kind === 'team') {
      setDraftTeam((prev) => {
        const next = [...prev];
        next[pickerTarget.slot] = pokemon.id;
        return next;
      });
    } else {
      setDraftHonorable((prev) =>
        prev.includes(pokemon.id) ? prev : [...prev, pokemon.id]
      );
    }
    setPickerTarget(null);
    setPickerSearch('');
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

  const filledCount = draftTeam.filter((x) => x !== null).length;

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      {/* Editor Card */}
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
              <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Escolhe um jogo, monta a equipa de 6 e guarda em baixo.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {syncState === 'saved' && (
              <span className="text-[11px] font-semibold text-emerald-400">
                Guardado na cloud
              </span>
            )}
            {syncState === 'local' && (
              <span className="text-[11px] font-semibold text-amber-400">
                Guardado localmente
              </span>
            )}
            <button
              type="button"
              onClick={handleMarkSkipped}
              disabled={allGamesUsed || usedGameIds.has(selectedGame)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold ring-1 transition disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed ${
                isDark
                  ? 'bg-slate-800/80 text-slate-300 ring-slate-700 hover:bg-slate-700'
                  : 'bg-slate-100 text-slate-600 ring-slate-200 hover:bg-slate-200'
              }`}
            >
              <Ban className="h-3.5 w-3.5" />
              Não vai ser jogado
            </button>
            <button
              type="button"
              onClick={handleSaveTeam}
              disabled={
                allGamesUsed ||
                usedGameIds.has(selectedGame) ||
                (filledCount === 0 && draftHonorable.length === 0)
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:brightness-110 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
            >
              <Save className="h-3.5 w-3.5" />
              Guardar Team
            </button>
          </div>
        </div>

        {/* Game Pills */}
        <div className="mt-4 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {PLAYABLE_GAMES.map((g) => {
            const active = selectedGame === g.id;
            const alreadyUsed = usedGameIds.has(g.id);
            const isSkipped = skippedGameIds.has(g.id);
            return (
              <button
                key={g.id}
                type="button"
                disabled={alreadyUsed}
                title={
                  isSkipped
                    ? 'Marcado como não vai ser jogado'
                    : alreadyUsed
                    ? 'Já tens uma team guardada para este jogo'
                    : g.label
                }
                onClick={() => setSelectedGame(g.id)}
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  isSkipped
                    ? isDark
                      ? 'bg-red-950/90 text-red-700 ring-1 ring-red-900/80 cursor-not-allowed line-through'
                      : 'bg-red-200 text-red-900 ring-1 ring-red-400 cursor-not-allowed line-through'
                    : alreadyUsed
                    ? isDark
                      ? 'bg-slate-900/50 text-slate-600 ring-1 ring-slate-800/80 cursor-not-allowed line-through'
                      : 'bg-slate-100 text-slate-400 ring-1 ring-slate-200 cursor-not-allowed line-through'
                    : active
                    ? `bg-gradient-to-r ${g.accent} text-white shadow-sm cursor-pointer`
                    : isDark
                    ? 'bg-slate-800/80 text-slate-300 ring-1 ring-slate-700/70 hover:bg-slate-700 cursor-pointer'
                    : 'bg-slate-100 text-slate-700 ring-1 ring-slate-200 hover:bg-slate-200 cursor-pointer'
                }`}
              >
                {g.shortLabel}
              </button>
            );
          })}
        </div>

        {/* 6 Team Slots */}
        <div className="mt-5">
          <div className="mb-3 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-rose-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider">
              {activeGameDef.label} ({filledCount}/6)
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {draftTeam.map((pokemonId, slotIdx) => {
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
                    className={`flex min-h-[146px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed p-3 transition cursor-pointer ${
                      isDark
                        ? 'border-slate-700/80 bg-slate-950/40 text-slate-500 hover:border-rose-500/50 hover:text-rose-300'
                        : 'border-slate-300 bg-slate-50 text-slate-400 hover:border-rose-400 hover:text-rose-500'
                    }`}
                  >
                    <Plus className="h-6 w-6" />
                    <span className="text-[11px] font-semibold">Slot {slotIdx + 1}</span>
                  </button>
                );
              }

              const primaryType = POKEMON_TYPES[p.types[0]] ?? POKEMON_TYPES.normal;
              return (
                <div
                  key={`slot-${slotIdx}-${p.id}`}
                  draggable
                  onDragStart={() => setSlotDragIdx(slotIdx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (slotDragIdx !== null && slotDragIdx !== slotIdx) {
                      moveDraftSlot(slotDragIdx, slotIdx);
                    }
                    setSlotDragIdx(null);
                  }}
                  onDragEnd={() => setSlotDragIdx(null)}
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
                  className={`relative flex min-h-[146px] flex-col items-center justify-between rounded-2xl p-3 ring-1 transition cursor-grab active:cursor-grabbing ${
                    slotDragIdx === slotIdx ? 'opacity-50 scale-[0.97]' : ''
                  } ${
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
                        setDraftTeam((prev) => {
                          const next = [...prev];
                          next[slotIdx] = null;
                          return next;
                        });
                      }}
                      aria-label={`Remover ${p.name}`}
                      className="rounded-full p-1 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300 cursor-pointer"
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
                    className="my-1 h-16 w-16 object-contain"
                  />
                  <div className="w-full truncate text-center text-xs font-bold">{p.name}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Honorable Mentions Draft */}
        <div className="mt-5 border-t border-slate-500/15 pt-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 text-amber-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider">
                Menções Honrosas ({draftHonorable.length})
              </h3>
            </div>
            <button
              type="button"
              onClick={() => {
                setPickerSearch('');
                setPickerOnlyGame(true);
                setPickerTarget({ kind: 'honorable' });
              }}
              className="inline-flex items-center gap-1 rounded-xl bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-400 ring-1 ring-amber-500/30 hover:bg-amber-500/25 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Adicionar
            </button>
          </div>

          {draftHonorable.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {draftHonorable.map((id) => {
                const p = pokemonById.get(id);
                if (!p) return null;
                return (
                  <div
                    key={`hm-draft-${id}`}
                    className={`flex items-center gap-2 rounded-xl px-2.5 py-1.5 ring-1 ${
                      isDark ? 'bg-slate-950/60 ring-slate-800' : 'bg-slate-50 ring-slate-200'
                    }`}
                  >
                    <img
                      src={getSpriteUrl(p.id, false)}
                      alt={p.name}
                      className="h-8 w-8 object-contain"
                    />
                    <span className="text-xs font-semibold">{p.name}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraftHonorable((prev) => prev.filter((x) => x !== id))
                      }
                      className="text-slate-400 hover:text-rose-400 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Saved Teams List (Drag & Drop Reorderable) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Teams Guardadas ({savedTeams.length}) · arrasta para ordenar
          </h3>
        </div>

        {savedTeams.length === 0 ? (
          <div
            className={`rounded-3xl border-2 border-dashed py-12 text-center text-xs ${
              isDark ? 'border-slate-800 text-slate-500' : 'border-slate-200 text-slate-400'
            }`}
          >
            Ainda não guardaste nenhuma team. Monta uma em cima e clica em Guardar Team.
          </div>
        ) : (
          <div className="space-y-3">
            {savedTeams.map((record, idx) => {
              const g = PLAYABLE_GAMES.find((x) => x.id === record.gameId) ?? PLAYABLE_GAMES[0];
              const skipped = isSkippedTeam(record);
              return (
                <div
                  key={record.id}
                  draggable
                  onDragStart={() => setDragIndex(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIndex !== null && dragIndex !== idx) {
                      moveTeam(dragIndex, idx);
                    }
                    setDragIndex(null);
                  }}
                  onDragEnd={() => setDragIndex(null)}
                  className={`rounded-3xl p-4 ring-1 transition ${
                    dragIndex === idx ? 'opacity-50 scale-[0.99]' : ''
                  } ${
                    skipped
                      ? isDark
                        ? 'bg-slate-900/40 ring-slate-800/70 opacity-75'
                        : 'bg-slate-50 ring-slate-200/80 opacity-80'
                      : isDark
                      ? 'bg-slate-900/75 ring-slate-800 hover:ring-slate-700'
                      : 'bg-white ring-slate-200 shadow-sm'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        title="Arrastar para reordenar"
                        className="cursor-grab text-slate-500 active:cursor-grabbing"
                      >
                        <GripVertical className="h-4 w-4" />
                      </span>
                      <span className="font-mono text-xs font-bold text-slate-400">
                        #{idx + 1}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${g.badgeBg} ${g.badgeText}`}
                      >
                        {g.label}
                      </span>
                      {skipped && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-800/80 px-2.5 py-0.5 text-[11px] font-semibold text-slate-400">
                          <Ban className="h-3 w-3" />
                          Não vai ser jogado
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveTeam(idx, idx - 1)}
                        disabled={idx === 0}
                        aria-label="Mover para cima"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveTeam(idx, idx + 1)}
                        disabled={idx === savedTeams.length - 1}
                        aria-label="Mover para baixo"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      {!skipped && (
                        <button
                          type="button"
                          onClick={() => handleEditTeam(record)}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                            isDark
                              ? 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          Editar
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteTeam(record.id)}
                        aria-label="Apagar team"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/20 hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {!skipped && (
                    <>
                  {/* Team sprites */}
                  <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
                    {record.team.map((pid, sIdx) => {
                      const p = pid !== null ? pokemonById.get(pid) : null;
                      if (!p) {
                        return (
                          <div
                            key={`saved-${record.id}-${sIdx}`}
                            className={`flex h-16 items-center justify-center rounded-xl text-[10px] ${
                              isDark ? 'bg-slate-950/40 text-slate-600' : 'bg-slate-50 text-slate-300'
                            }`}
                          >
                            Vazio
                          </div>
                        );
                      }
                      return (
                        <div
                          key={`saved-${record.id}-${sIdx}`}
                          className={`flex flex-col items-center rounded-xl p-2 ${
                            isDark ? 'bg-slate-950/55' : 'bg-slate-50'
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
                          <span className="mt-0.5 w-full truncate text-center text-[10px] font-semibold">
                            {p.name}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Honorable Mentions */}
                  {record.honorable.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-slate-500/15 pt-2.5">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-amber-400">
                        <Star className="h-3 w-3" />
                        Honrosas:
                      </span>
                      {record.honorable.map((hid) => {
                        const hp = pokemonById.get(hid);
                        if (!hp) return null;
                        return (
                          <span
                            key={`saved-hm-${record.id}-${hid}`}
                            className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[10px] font-medium ${
                              isDark ? 'bg-slate-800 text-slate-200' : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            <img
                              src={getSpriteUrl(hp.id, false)}
                              alt={hp.name}
                              className="h-5 w-5 object-contain"
                            />
                            {hp.name}
                          </span>
                        );
                      })}
                    </div>
                  )}
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Edit Team Modal */}
      {editingRecord && !pickerTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
          onClick={() => setEditingRecord(null)}
        >
          <div
            className={`animate-modal-in relative flex max-h-[90vh] w-full max-w-3xl flex-col overflow-y-auto rounded-3xl p-5 sm:p-6 ring-1 shadow-2xl ${
              isDark
                ? 'bg-[#0d1326] text-slate-100 ring-slate-700/80'
                : 'bg-white text-slate-900 ring-slate-200'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <h3 className="text-lg font-extrabold">Editar Team</h3>
              <button
                type="button"
                onClick={() => setEditingRecord(null)}
                aria-label="Fechar"
                className={`rounded-xl p-1.5 cursor-pointer ${
                  isDark
                    ? 'bg-slate-800 text-slate-300 hover:text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Game selector inside modal */}
            <div className="mb-4 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {PLAYABLE_GAMES.map((g) => {
                const active = editingRecord.gameId === g.id;
                const takenByOther = savedTeams.some(
                  (t) => t.id !== editingRecord.id && t.gameId === g.id
                );
                const isSkipped = skippedGameIds.has(g.id);
                return (
                  <button
                    key={g.id}
                    type="button"
                    disabled={takenByOther}
                    title={
                      isSkipped
                        ? 'Marcado como não vai ser jogado'
                        : takenByOther
                        ? 'Já tens uma team guardada para este jogo'
                        : g.label
                    }
                    onClick={() => setEditingRecord({ ...editingRecord, gameId: g.id })}
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition ${
                      isSkipped && takenByOther
                        ? isDark
                          ? 'bg-red-950/90 text-red-700 ring-1 ring-red-900/80 cursor-not-allowed line-through'
                          : 'bg-red-200 text-red-900 ring-1 ring-red-400 cursor-not-allowed line-through'
                        : takenByOther
                        ? isDark
                          ? 'bg-slate-900/50 text-slate-600 ring-1 ring-slate-800 cursor-not-allowed line-through'
                          : 'bg-slate-100 text-slate-400 cursor-not-allowed line-through'
                        : active
                        ? `bg-gradient-to-r ${g.accent} text-white shadow-sm cursor-pointer`
                        : isDark
                        ? 'bg-slate-800 text-slate-300 hover:bg-slate-700 cursor-pointer'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-pointer'
                    }`}
                  >
                    {g.shortLabel}
                  </button>
                );
              })}
            </div>

            {/* Reorderable 6 slots */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {editingRecord.team.map((pid, slotIdx) => {
                const p = pid !== null ? pokemonById.get(pid) : null;
                return (
                  <div
                    key={`edit-slot-${slotIdx}`}
                    draggable={Boolean(p)}
                    onDragStart={() => setSlotDragIdx(slotIdx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (slotDragIdx !== null && slotDragIdx !== slotIdx) {
                        moveModalSlot(slotDragIdx, slotIdx);
                      }
                      setSlotDragIdx(null);
                    }}
                    onDragEnd={() => setSlotDragIdx(null)}
                    className={`relative flex min-h-[140px] flex-col items-center justify-between rounded-2xl p-3 ring-1 transition ${
                      slotDragIdx === slotIdx ? 'opacity-50' : ''
                    } ${
                      isDark
                        ? 'bg-slate-900/75 ring-slate-800'
                        : 'bg-slate-50 ring-slate-200'
                    }`}
                  >
                    {p ? (
                      <>
                        <div className="flex w-full items-center justify-between">
                          <span className="font-mono text-[10px] text-slate-400">
                            {formatDexNumber(p.nationalId)}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const nextTeam = [...editingRecord.team];
                              nextTeam[slotIdx] = null;
                              setEditingRecord({ ...editingRecord, team: nextTeam });
                            }}
                            aria-label={`Remover ${p.name}`}
                            className="rounded-full p-0.5 text-slate-400 hover:bg-rose-500/20 hover:text-rose-300 cursor-pointer"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setPickerSearch('');
                            setPickerOnlyGame(true);
                            setPickerTarget({ kind: 'team', slot: slotIdx });
                          }}
                          className="flex flex-col items-center cursor-pointer"
                        >
                          <img
                            src={getSpriteUrl(p.id, false)}
                            alt={p.name}
                            className="h-14 w-14 object-contain"
                          />
                          <span className="mt-1 text-xs font-bold">{p.name}</span>
                        </button>
                        <span className="mt-1 font-mono text-[10px] text-slate-500">
                          #{slotIdx + 1}
                        </span>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setPickerSearch('');
                          setPickerOnlyGame(true);
                          setPickerTarget({ kind: 'team', slot: slotIdx });
                        }}
                        className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-slate-500 hover:text-rose-400 cursor-pointer"
                      >
                        <Plus className="h-5 w-5" />
                        <span className="text-[11px] font-semibold">Slot {slotIdx + 1}</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Honorable mentions inside modal */}
            <div className="mt-4 border-t border-slate-500/15 pt-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-400">
                  <Star className="h-3.5 w-3.5" />
                  Menções Honrosas ({editingRecord.honorable.length})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setPickerSearch('');
                    setPickerOnlyGame(true);
                    setPickerTarget({ kind: 'honorable' });
                  }}
                  className="inline-flex items-center gap-1 rounded-xl bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-400 ring-1 ring-amber-500/30 cursor-pointer"
                >
                  <Plus className="h-3 w-3" />
                  Adicionar
                </button>
              </div>
              {editingRecord.honorable.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {editingRecord.honorable.map((hid) => {
                    const hp = pokemonById.get(hid);
                    if (!hp) return null;
                    return (
                      <span
                        key={`edit-hm-${hid}`}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-xs font-semibold ring-1 ${
                          isDark ? 'bg-slate-900 ring-slate-800' : 'bg-slate-50 ring-slate-200'
                        }`}
                      >
                        <img
                          src={getSpriteUrl(hp.id, false)}
                          alt={hp.name}
                          className="h-6 w-6 object-contain"
                        />
                        {hp.name}
                        <button
                          type="button"
                          onClick={() =>
                            setEditingRecord({
                              ...editingRecord,
                              honorable: editingRecord.honorable.filter((x) => x !== hid),
                            })
                          }
                          className="text-slate-400 hover:text-rose-400 cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingRecord(null)}
                className={`rounded-xl px-4 py-2 text-xs font-semibold cursor-pointer ${
                  isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-700'
                }`}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSaveEditedModal}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2 text-xs font-bold text-white shadow-sm cursor-pointer hover:brightness-110"
              >
                <Save className="h-3.5 w-3.5" />
                Guardar Alterações
              </button>
            </div>
          </div>
        </div>
      )}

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
                  ? `Escolher Pokémon (Slot ${pickerTarget.slot + 1})`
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
