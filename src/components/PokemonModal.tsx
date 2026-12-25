import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Crown,
  GitBranch,
  Sparkles,
  X,
} from 'lucide-react';
import {
  formatDexNumber,
  GAME_MAP,
  GENERATIONS,
  getFallbackSpriteUrl,
  getSpriteUrl,
  getTypeMatchups,
  POKEMON_TYPES,
} from '../constants';
import { snapshot } from '../hooks/usePokedexState';
import type { Translations } from '../i18n';
import type { EvolutionVariant, PokemonEntry } from '../types';

interface PokemonModalProps {
  pokemon: PokemonEntry;
  caughtIds: Set<number>;
  shinyIds: Set<number>;
  theme: 'dark' | 'light';
  t: Translations;
  onClose: () => void;
  onToggleCaught: (id: number) => void;
  onToggleShiny: (id: number) => void;
  onSelectPokemon: (pokemon: PokemonEntry) => void;
}

const STAT_META = [
  { key: 'hp', label: 'HP', color: '#22c55e' },
  { key: 'atk', label: 'ATK', color: '#f97316' },
  { key: 'def', label: 'DEF', color: '#eab308' },
  { key: 'spa', label: 'SP.A', color: '#38bdf8' },
  { key: 'spd', label: 'SP.D', color: '#a855f7' },
  { key: 'spe', label: 'VEL', color: '#f43f5e' },
] as const;

export function PokemonModal({
  pokemon,
  caughtIds,
  shinyIds,
  theme,
  t,
  onClose,
  onToggleCaught,
  onToggleShiny,
  onSelectPokemon,
}: PokemonModalProps) {
  const [normalSrc, setNormalSrc] = useState(() => getSpriteUrl(pokemon.id, false));
  const [shinySrc, setShinySrc] = useState(() => getSpriteUrl(pokemon.id, true));

  useEffect(() => {
    setNormalSrc(getSpriteUrl(pokemon.id, false));
    setShinySrc(getSpriteUrl(pokemon.id, true));
  }, [pokemon.id]);

  const caught = caughtIds.has(pokemon.id);
  const shiny = shinyIds.has(pokemon.id);
  const isDark = theme === 'dark';
  const primaryType = POKEMON_TYPES[pokemon.types[0]] ?? POKEMON_TYPES.normal;
  const secondaryType = pokemon.types[1]
    ? POKEMON_TYPES[pokemon.types[1]] ?? primaryType
    : primaryType;
  const genLabel =
    GENERATIONS.find((g) => g.id === pokemon.generation)?.label ??
    `Gen ${pokemon.generation}`;

  const totalStats =
    pokemon.stats.hp +
    pokemon.stats.atk +
    pokemon.stats.def +
    pokemon.stats.spa +
    pokemon.stats.spd +
    pokemon.stats.spe;

  const matchups = useMemo(() => getTypeMatchups(pokemon.types), [pokemon.types]);

  // Resolve evolution stages to actual PokemonEntry objects
  // Prefer matching regional form in the chain when viewing a regional form
  const evolutionStages = useMemo(() => {
    if (!pokemon.evolutionChainId) return [];
    const rawChain = snapshot.evolutionChains[String(pokemon.evolutionChainId)];
    if (!rawChain) return [];
    const rawStages: number[][] = Array.isArray(rawChain) ? rawChain as number[][] : rawChain.stages;
    const conditions: Record<string, EvolutionVariant[]> = Array.isArray(rawChain) ? {} : rawChain.conditions;
    if (!rawStages || rawStages.length <= 1) return [];

    const byNational = new Map<number, PokemonEntry[]>();
    for (const p of snapshot.pokemon) {
      const list = byNational.get(p.nationalId) ?? [];
      list.push(p);
      byNational.set(p.nationalId, list);
    }

    return rawStages
      .map((stageIds) =>
        stageIds
          .map((nid) => {
            const candidates = byNational.get(nid);
            if (!candidates || candidates.length === 0) return null;
            if (pokemon.form) {
              const sameForm = candidates.find((c) => c.form === pokemon.form);
              if (sameForm) return sameForm;
            }
            return candidates.find((c) => c.form === null) ?? candidates[0];
          })
          .filter((x): x is PokemonEntry => x !== null)
      )
      .filter((stage) => stage.length > 0)
      .map((stage, index) => ({
        stage: stage.flatMap((entry) => {
          if (index === 0) return [{ entry, condition: '', formName: undefined, spriteId: undefined }];
          const variants = conditions[String(entry.nationalId)];
          if (!variants?.length) return [{ entry, condition: '', formName: undefined, spriteId: undefined }];
          return variants.map((variant) => {
            const formEntry = variant.formName
              ? byNational.get(entry.nationalId)?.find((candidate) => candidate.formLabel === variant.formName)
              : undefined;
            return { entry: formEntry ?? entry, ...variant };
          });
        }).filter((item, itemIndex, items) =>
          items.findIndex((candidate) => candidate.entry.id === item.entry.id) === itemIndex
        ),
      }));
  }, [pokemon.evolutionChainId, pokemon.form]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className={`animate-modal-in relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl p-5 sm:p-6 ring-1 shadow-2xl ${
          isDark
            ? 'bg-[#0d1326] text-slate-100 ring-slate-700/80'
            : 'bg-white text-slate-900 ring-slate-200'
        }`}
        style={{
          backgroundImage: isDark
            ? `radial-gradient(rgba(148, 163, 184, 0.08) 1px, transparent 1px), radial-gradient(circle at 15% 10%, ${primaryType.color}2e, transparent 42%), radial-gradient(circle at 88% 92%, ${secondaryType.color}24, transparent 44%)`
            : `radial-gradient(rgba(100, 116, 139, 0.08) 1px, transparent 1px), radial-gradient(circle at 15% 10%, ${primaryType.color}1c, transparent 42%), radial-gradient(circle at 88% 92%, ${secondaryType.color}18, transparent 44%)`,
          backgroundSize: '22px 22px, 100% 100%, 100% 100%',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar detalhes"
          className={`absolute right-4 top-4 rounded-xl p-2 transition cursor-pointer ${
            isDark
              ? 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          <X className="h-4 w-4" />
        </button>

        {/* Top Info Header */}
        <div className="pr-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm font-bold text-slate-400">
              {formatDexNumber(pokemon.nationalId)}
            </span>
            {pokemon.formLabel && (
              <span className="rounded-full bg-sky-500/20 px-2 py-0.5 text-[10px] font-semibold text-sky-300 ring-1 ring-sky-500/30">
                {pokemon.formLabel}
              </span>
            )}
            <span className={`text-xs font-medium ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              · {genLabel}
            </span>
            {(pokemon.isLegendary || pokemon.isMythical) && (
              <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/20 px-2 py-0.5 text-[10px] font-semibold text-violet-300 ring-1 ring-violet-500/30">
                <Crown className="h-3 w-3" />
                {pokemon.isMythical ? t.mythical : t.legendary}
              </span>
            )}
          </div>

          <h2 className="mt-1 text-3xl font-extrabold tracking-tight">
            {pokemon.name}
          </h2>

          {/* Tiny regional dex games list right below the name (neutral dark gray) */}
          <div className="mt-1 flex flex-wrap items-center gap-1 text-[10px] leading-tight">
            <span className={isDark ? 'text-slate-500' : 'text-slate-400'}>
              {t.regionalDex}
            </span>
            {pokemon.games.length > 0 ? (
              pokemon.games.map((gId) => {
                const g = GAME_MAP[gId];
                return (
                  <span
                    key={gId}
                    className={`rounded px-1.5 py-0.5 text-[9px] font-medium ${
                      isDark
                        ? 'bg-slate-800/80 text-slate-300 ring-1 ring-slate-700/70'
                        : 'bg-slate-200/80 text-slate-700'
                    }`}
                  >
                    {g.shortLabel}
                  </span>
                );
              })
            ) : (
              <span className={isDark ? 'text-slate-500' : 'text-slate-400'}>
                {t.transferOnly}
              </span>
            )}
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            {pokemon.types.map((typeKey) => {
              const meta = POKEMON_TYPES[typeKey] ?? POKEMON_TYPES.normal;
              return (
                <span
                  key={typeKey}
                  className="rounded-lg px-2.5 py-1 text-xs font-bold uppercase tracking-wide"
                  style={{ backgroundColor: meta.bg, color: meta.color }}
                >
                  {t.types[typeKey] ?? meta.label}
                </span>
              );
            })}
          </div>
        </div>

        {/* Action Buttons FIRST */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleCaught(pokemon.id)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
              caught
                ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/25 hover:bg-emerald-400'
                : isDark
                ? 'bg-slate-800 text-slate-200 ring-1 ring-slate-700 hover:bg-emerald-500/20 hover:text-emerald-300'
                : 'bg-slate-100 text-slate-700 ring-1 ring-slate-200 hover:bg-emerald-50 hover:text-emerald-700'
            }`}
          >
            <Check className="h-3.5 w-3.5 stroke-[3]" />
            {caught ? t.caught : t.markCaught}
          </button>

          <button
            type="button"
            onClick={() => onToggleShiny(pokemon.id)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
              shiny
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/25 hover:bg-amber-400'
                : isDark
                ? 'bg-slate-800 text-amber-300 ring-1 ring-slate-700 hover:bg-amber-500/20'
                : 'bg-slate-100 text-amber-700 ring-1 ring-slate-200 hover:bg-amber-50'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {shiny ? t.shinyRegistered : t.markShiny}
          </button>
        </div>

        {/* Normal & Shiny Images AFTER buttons — no selected ring around Shiny */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div
            className={`relative flex flex-col items-center justify-center rounded-2xl p-3 ring-1 ${
              isDark ? 'bg-slate-900/60 ring-slate-800' : 'bg-slate-50 ring-slate-200'
            }`}
            style={{
              backgroundImage: `radial-gradient(circle at 50% 50%, ${primaryType.color}28, transparent 70%)`,
            }}
          >
            <span
              className={`absolute left-3 top-2.5 text-[10px] font-bold uppercase tracking-wider ${
                isDark ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              {t.normal}
            </span>
            <img
              src={normalSrc}
              alt={`${pokemon.name} Normal`}
              onError={() => {
                const fallback = getFallbackSpriteUrl(pokemon.id, false);
                if (normalSrc !== fallback) setNormalSrc(fallback);
              }}
              className="animate-float-slow mt-2 h-28 w-28 object-contain drop-shadow-[0_8px_18px_rgba(0,0,0,0.4)] sm:h-32 sm:w-32"
            />
          </div>

          <div
            className={`relative flex flex-col items-center justify-center rounded-2xl p-3 ring-1 ${
              isDark ? 'bg-slate-900/60 ring-slate-800' : 'bg-slate-50 ring-slate-200'
            }`}
            style={{
              backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(245, 158, 11, 0.2), transparent 70%)',
            }}
          >
            <span className="absolute left-3 top-2.5 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-400">
              <Sparkles className="h-3 w-3" />
              {t.shiny}
            </span>
            <img
              src={shinySrc}
              alt={`${pokemon.name} Shiny`}
              onError={() => {
                const fallback = getFallbackSpriteUrl(pokemon.id, true);
                if (shinySrc !== fallback) setShinySrc(fallback);
              }}
              className="animate-float-slow mt-2 h-28 w-28 object-contain drop-shadow-[0_8px_18px_rgba(0,0,0,0.4)] sm:h-32 sm:w-32"
            />
          </div>
        </div>

        {/* Evolution Line */}
        {evolutionStages.length > 0 && (
          <div
            className={`mt-5 rounded-2xl p-4 ring-1 ${
              isDark ? 'bg-slate-900/70 ring-slate-800' : 'bg-slate-50 ring-slate-200'
            }`}
          >
            <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
              <GitBranch className="h-3.5 w-3.5 text-emerald-400" />
              {t.evolutionLine}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {evolutionStages.map(({ stage }, stageIdx) => (
                <React.Fragment key={`stage-${stageIdx}`}>
                  <div className={`flex items-center justify-center gap-2 ${stage.length > 2 ? 'flex-1 flex-wrap' : ''}`}>
                    {stage.map(({ entry: evo, condition, formName, spriteId, types }, variantIdx) => {
                      const isCurrent = evo.id === pokemon.id;
                      const isEvoCaught = caughtIds.has(evo.id);
                      return (
                        <div key={`${evo.id}-${formName ?? variantIdx}`} className={`flex items-center gap-1 ${stage.length > 2 ? 'flex-col' : ''}`}>
                        {stageIdx > 0 && <div className="flex max-w-24 flex-col items-center gap-1 text-center">
                          <ArrowRight className={`h-4 w-4 shrink-0 ${isDark ? 'text-slate-600' : 'text-slate-400'}`} />
                          {condition && <span className={`text-[10px] leading-tight ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{condition}</span>}
                        </div>}
                        <div
                          key={evo.id}
                          onClick={() => onSelectPokemon(evo)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              onSelectPokemon(evo);
                            }
                          }}
                          className={`group relative flex w-24 flex-col items-center rounded-2xl p-2 transition cursor-pointer ring-1 ${
                            isCurrent
                              ? isDark
                                ? 'bg-slate-800/90 ring-rose-500/60'
                                : 'bg-white ring-rose-400 shadow-sm'
                              : isEvoCaught
                              ? isDark
                                ? 'bg-emerald-950/35 ring-emerald-500/40 hover:ring-emerald-400/70'
                                : 'bg-emerald-50 ring-emerald-400/70 hover:ring-emerald-500'
                              : isDark
                              ? 'bg-slate-950/50 ring-slate-800 hover:bg-slate-800/60 hover:ring-slate-600'
                              : 'bg-white ring-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleCaught(evo.id);
                            }}
                            title={
                              isEvoCaught
                                ? `${t.unmark} ${evo.name}`
                                : `${t.markAsCaught}: ${evo.name}`
                            }
                            className={`absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full transition cursor-pointer ${
                              isEvoCaught
                                ? 'bg-emerald-500 text-white shadow-sm'
                                : isDark
                                ? 'bg-slate-800 text-slate-400 hover:bg-emerald-500/30 hover:text-emerald-300'
                                : 'bg-slate-200 text-slate-500 hover:bg-emerald-100 hover:text-emerald-700'
                            }`}
                          >
                            <Check className="h-3 w-3 stroke-[3]" />
                          </button>

                          <img
                            src={getSpriteUrl(spriteId ?? evo.id, false)}
                            alt={`${evo.name}${formName ? ` ${formName}` : ''}`}
                            loading="lazy"
                            onError={(e) => {
                              const target = e.currentTarget;
                              const fallback = getFallbackSpriteUrl(spriteId ?? evo.id, false);
                              if (target.src !== fallback) target.src = fallback;
                            }}
                            className={`h-14 w-14 object-contain transition-transform group-hover:scale-110 ${
                              isEvoCaught ? 'opacity-100' : 'opacity-65 grayscale group-hover:opacity-100 group-hover:grayscale-0'
                            }`}
                          />
                          <span className="mt-1 font-mono text-[9px] text-slate-400">
                            {formatDexNumber(evo.nationalId)}
                          </span>
                          <span
                            className={`w-full truncate text-center text-[10px] font-semibold ${
                              isDark ? 'text-slate-200' : 'text-slate-800'
                            }`}
                          >
                            {formName ? `${evo.name} · ${formName}` : evo.name}
                          </span>
                          <div className="mt-1 flex flex-wrap justify-center gap-1">
                            {(types ?? evo.types).map((typeId) => {
                              const typeMeta = POKEMON_TYPES[typeId];
                              if (!typeMeta) return null;
                              return <span key={typeId} className="rounded-full px-1.5 py-0.5 text-[8px] font-bold" style={{ color: typeMeta.color, backgroundColor: typeMeta.bg }}>{typeMeta.label}</span>;
                            })}
                          </div>
                        </div>
                        </div>
                      );
                    })}
                  </div>
                </React.Fragment>
              ))}
            </div>
          </div>
        )}

        {/* Base Stats */}
        <div
          className={`mt-4 rounded-2xl p-4 ring-1 ${
            isDark ? 'bg-slate-900/70 ring-slate-800' : 'bg-slate-50 ring-slate-200'
          }`}
        >
          <div className="mb-3 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-400">
            <span>{t.baseStats}</span>
            <span className="font-mono text-slate-300">{t.total}: {totalStats}</span>
          </div>
          <div className="space-y-2">
            {STAT_META.map(({ key, label, color }) => {
              const value = pokemon.stats[key];
              const width = Math.min(100, (value / 200) * 100);
              return (
                <div
                  key={key}
                  className="grid grid-cols-[44px_38px_1fr] items-center gap-2 text-xs"
                >
                  <span className="font-mono font-semibold text-slate-400">
                    {label}
                  </span>
                  <span className="font-mono font-bold text-right">{value}</span>
                  <div
                    className={`h-2 overflow-hidden rounded-full ${
                      isDark ? 'bg-slate-800' : 'bg-slate-200'
                    }`}
                  >
                    <div
                      className="animate-stat-bar h-full rounded-full transition-all duration-500"
                      style={{ width: `${width}%`, backgroundColor: color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Type Weaknesses / Resistances / Immunities */}
        <div
          className={`mt-4 rounded-2xl p-4 ring-1 ${
            isDark ? 'bg-slate-900/70 ring-slate-800' : 'bg-slate-50 ring-slate-200'
          }`}
        >
          <div className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
            {t.typeMatchups}
          </div>
          <div className="space-y-3">
            {matchups.weaknesses.length > 0 && (
              <div>
                <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-rose-400">
                  {t.weaknesses}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {matchups.weaknesses.map(({ type, multiplier }) => {
                    const meta = POKEMON_TYPES[type] ?? POKEMON_TYPES.normal;
                    return (
                      <span
                        key={type}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold uppercase tracking-wide ring-1 ring-white/10"
                        style={{ backgroundColor: meta.bg, color: meta.color }}
                      >
                        {t.types[type] ?? meta.label}
                        <span className="rounded bg-black/30 px-1 font-mono text-[9px] text-rose-300">
                          {multiplier}×
                        </span>
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            {matchups.resistances.length > 0 && (
              <div>
                <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                  {t.resistances}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {matchups.resistances.map(({ type, multiplier }) => {
                    const meta = POKEMON_TYPES[type] ?? POKEMON_TYPES.normal;
                    return (
                      <span
                        key={type}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold uppercase tracking-wide ring-1 ring-white/10"
                        style={{ backgroundColor: meta.bg, color: meta.color }}
                      >
                        {t.types[type] ?? meta.label}
                        <span className="rounded bg-black/30 px-1 font-mono text-[9px] text-emerald-300">
                          {multiplier === 0.25 ? '¼×' : '½×'}
                        </span>
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            {matchups.immunities.length > 0 && (
              <div>
                <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-sky-400">
                  {t.immunities}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {matchups.immunities.map(({ type }) => {
                    const meta = POKEMON_TYPES[type] ?? POKEMON_TYPES.normal;
                    return (
                      <span
                        key={type}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold uppercase tracking-wide ring-1 ring-white/10"
                        style={{ backgroundColor: meta.bg, color: meta.color }}
                      >
                        {t.types[type] ?? meta.label}
                        <span className="rounded bg-black/30 px-1 font-mono text-[9px] text-sky-300">
                          0×
                        </span>
                      </span>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
