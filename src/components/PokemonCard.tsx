import React, { useState } from 'react';
import { Check, Info, Sparkles } from 'lucide-react';
import {
  formatDexNumber,
  getFallbackSpriteUrl,
  getSpriteUrl,
  POKEMON_TYPES,
} from '../constants';
import type { PokemonEntry } from '../types';

interface PokemonCardProps {
  pokemon: PokemonEntry;
  caught: boolean;
  shiny: boolean;
  hasNote: boolean;
  compact?: boolean;
  theme: 'dark' | 'light';
  onToggleCaught: (id: number) => void;
  onOpenDetail: (pokemon: PokemonEntry) => void;
}

export const PokemonCard = React.memo(function PokemonCard({
  pokemon,
  caught,
  shiny,
  hasNote,
  compact = false,
  theme,
  onToggleCaught,
  onOpenDetail,
}: PokemonCardProps) {
  const [imgSrc, setImgSrc] = useState(() => getSpriteUrl(pokemon.id, shiny));
  const [prevKey, setPrevKey] = useState(`${pokemon.id}-${shiny}`);
  const currentKey = `${pokemon.id}-${shiny}`;

  if (prevKey !== currentKey) {
    setPrevKey(currentKey);
    setImgSrc(getSpriteUrl(pokemon.id, shiny));
  }

  const isDark = theme === 'dark';
  const primaryType = POKEMON_TYPES[pokemon.types[0]] ?? POKEMON_TYPES.normal;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onToggleCaught(pokemon.id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onToggleCaught(pokemon.id);
        }
      }}
      className={`group relative flex flex-col items-center rounded-2xl transition-all duration-150 cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-rose-500 ${
        compact ? 'p-2' : 'p-3'
      } ${
        caught
          ? isDark
            ? 'bg-emerald-950/35 ring-1 ring-emerald-500/45 shadow-md shadow-emerald-950/40 hover:ring-emerald-400/70'
            : 'bg-emerald-50/90 ring-1 ring-emerald-400/70 shadow-sm hover:ring-emerald-500'
          : isDark
          ? 'bg-slate-900/60 ring-1 ring-slate-800 hover:bg-slate-800/70 hover:ring-slate-600'
          : 'bg-white ring-1 ring-slate-200 hover:bg-slate-50 hover:ring-slate-300 shadow-sm'
      }`}
      style={
        caught
          ? {
              boxShadow: isDark
                ? `0 0 0 1px rgba(16, 185, 129, 0.25), 0 8px 24px -12px ${primaryType.color}55`
                : undefined,
            }
          : undefined
      }
    >
      {/* Top Badges Row */}
      <div className="flex w-full items-center justify-between gap-1">
        <span
          className={`font-mono font-semibold ${compact ? 'text-[9px]' : 'text-[10px]'} ${
            caught
              ? isDark
                ? 'text-emerald-300'
                : 'text-emerald-700'
              : isDark
              ? 'text-slate-500'
              : 'text-slate-400'
          }`}
        >
          {formatDexNumber(pokemon.nationalId)}
        </span>

        <div className="flex items-center gap-1">
          {shiny && (
            <span
              title="Shiny registado"
              className="inline-flex h-4.5 w-4.5 items-center justify-center rounded-full bg-amber-500/20 text-amber-400"
            >
              <Sparkles className="h-2.5 w-2.5" />
            </span>
          )}
          {hasNote && !compact && (
            <span
              title="Tem nota pessoal"
              className="h-2 w-2 rounded-full bg-sky-400"
            />
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenDetail(pokemon);
            }}
            title={`Ver detalhes de ${pokemon.name}`}
            className={`inline-flex h-5 w-5 items-center justify-center rounded-full transition cursor-pointer ${
              isDark
                ? 'text-slate-500 opacity-60 hover:bg-slate-700 hover:text-white group-hover:opacity-100'
                : 'text-slate-400 opacity-70 hover:bg-slate-200 hover:text-slate-800 group-hover:opacity-100'
            }`}
          >
            <Info className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Sprite Container */}
      <div
        className={`relative flex items-center justify-center ${
          compact ? 'my-1 h-12 w-12' : 'my-1.5 h-20 w-20 sm:h-22 sm:w-22'
        }`}
      >
        <img
          src={imgSrc}
          alt={pokemon.name}
          loading="lazy"
          decoding="async"
          onError={() => {
            const fallback = getFallbackSpriteUrl(pokemon.id, shiny);
            if (imgSrc !== fallback) setImgSrc(fallback);
          }}
          className={`h-full w-full object-contain transition-all duration-200 group-hover:scale-110 ${
            caught
              ? 'opacity-100 drop-shadow-[0_4px_10px_rgba(0,0,0,0.35)]'
              : isDark
              ? 'opacity-45 grayscale contrast-75 group-hover:opacity-80 group-hover:grayscale-0'
              : 'opacity-45 grayscale group-hover:opacity-85 group-hover:grayscale-0'
          }`}
        />

        {caught && (
          <span
            className={`absolute -bottom-0.5 -right-0.5 flex items-center justify-center rounded-full bg-emerald-500 text-white shadow-md ring-2 ${
              compact ? 'h-4 w-4' : 'h-5 w-5'
            } ${isDark ? 'ring-slate-900' : 'ring-white'}`}
          >
            <Check className={compact ? 'h-2.5 w-2.5 stroke-[3]' : 'h-3 w-3 stroke-[3]'} />
          </span>
        )}
      </div>

      {/* Name */}
      <span
        className={`w-full truncate text-center font-semibold tracking-tight ${
          compact ? 'text-[10px]' : 'text-xs'
        } ${
          caught
            ? isDark
              ? 'text-white'
              : 'text-slate-900'
            : isDark
            ? 'text-slate-400 group-hover:text-slate-200'
            : 'text-slate-600 group-hover:text-slate-900'
        }`}
      >
        {pokemon.name}
      </span>

      {/* Type Badges */}
      {!compact && (
        <div className="mt-1.5 flex flex-wrap items-center justify-center gap-1">
          {pokemon.types.map((t) => {
            const meta = POKEMON_TYPES[t] ?? POKEMON_TYPES.normal;
            return (
              <span
                key={t}
                className="rounded-md px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide"
                style={{
                  backgroundColor: meta.bg,
                  color: meta.color,
                  opacity: caught ? 1 : 0.65,
                }}
              >
                {meta.label}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
});
