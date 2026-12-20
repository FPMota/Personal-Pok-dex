import { CheckCheck, RotateCcw } from 'lucide-react';
import { formatDexNumber } from '../constants';
import type { PokemonEntry } from '../types';
import { PokemonCard } from './PokemonCard';

interface BoxViewProps {
  pokemonList: PokemonEntry[];
  caughtIds: Set<number>;
  shinyIds: Set<number>;
  notes: Record<number, string>;
  theme: 'dark' | 'light';
  onToggleCaught: (id: number) => void;
  onBulkCaught: (ids: number[], caught: boolean) => void;
  onOpenDetail: (pokemon: PokemonEntry) => void;
}

const BOX_SIZE = 30;

export function BoxView({
  pokemonList,
  caughtIds,
  shinyIds,
  notes,
  theme,
  onToggleCaught,
  onBulkCaught,
  onOpenDetail,
}: BoxViewProps) {
  const isDark = theme === 'dark';
  const boxes: PokemonEntry[][] = [];
  for (let i = 0; i < pokemonList.length; i += BOX_SIZE) {
    boxes.push(pokemonList.slice(i, i + BOX_SIZE));
  }

  return (
    <div className="space-y-6">
      {boxes.map((boxItems, idx) => {
        const boxCaught = boxItems.reduce(
          (acc, p) => (caughtIds.has(p.id) ? acc + 1 : acc),
          0
        );
        const allCaught = boxCaught === boxItems.length;
        const pct = boxItems.length > 0 ? (boxCaught / boxItems.length) * 100 : 0;
        const firstId = boxItems[0]?.id ?? 0;
        const lastId = boxItems[boxItems.length - 1]?.id ?? 0;

        return (
          <section
            key={`box-${idx}-${firstId}`}
            className={`rounded-3xl p-4 sm:p-5 ring-1 backdrop-blur-sm ${
              isDark
                ? 'bg-slate-900/55 ring-slate-800'
                : 'bg-white/90 ring-slate-200 shadow-sm'
            }`}
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl font-mono text-xs font-bold ${
                    allCaught
                      ? 'bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-500/40'
                      : isDark
                      ? 'bg-slate-800 text-slate-300 ring-1 ring-slate-700'
                      : 'bg-slate-100 text-slate-700 ring-1 ring-slate-200'
                  }`}
                >
                  {String(idx + 1).padStart(2, '0')}
                </div>
                <div>
                  <h3 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    Box {idx + 1}
                    <span className={`ml-2 font-mono text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      {formatDexNumber(firstId)} – {formatDexNumber(lastId)}
                    </span>
                  </h3>
                  <div className="mt-1 flex items-center gap-2">
                    <div
                      className={`h-1.5 w-28 overflow-hidden rounded-full ${
                        isDark ? 'bg-slate-800' : 'bg-slate-200'
                      }`}
                    >
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className={`font-mono text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                      {boxCaught}/{boxItems.length}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {!allCaught ? (
                  <button
                    type="button"
                    onClick={() =>
                      onBulkCaught(
                        boxItems.map((p) => p.id),
                        true
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-400 ring-1 ring-emerald-500/30 transition hover:bg-emerald-500/25 cursor-pointer"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Marcar Box
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      onBulkCaught(
                        boxItems.map((p) => p.id),
                        false
                      )
                    }
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium ring-1 transition cursor-pointer ${
                      isDark
                        ? 'bg-slate-800 text-slate-300 ring-slate-700 hover:bg-rose-500/15 hover:text-rose-300'
                        : 'bg-slate-100 text-slate-600 ring-slate-200 hover:bg-rose-50 hover:text-rose-600'
                    }`}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Limpar Box
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-6">
              {boxItems.map((pokemon) => (
                <PokemonCard
                  key={pokemon.id}
                  pokemon={pokemon}
                  caught={caughtIds.has(pokemon.id)}
                  shiny={shinyIds.has(pokemon.id)}
                  hasNote={Boolean(notes[pokemon.id])}
                  compact
                  theme={theme}
                  onToggleCaught={onToggleCaught}
                  onOpenDetail={onOpenDetail}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
