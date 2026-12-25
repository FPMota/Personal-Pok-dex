import type { GameDefinition, GameId } from './types';

export const GAMES: GameDefinition[] = [
  {
    id: 'all',
    shortLabel: 'Nacional',
    label: 'National Dex (Completa)',
    region: 'Todas as Regiões',
    year: 'DS · 3DS · Switch',
    console: 'Todas',
    accent: 'from-rose-500 to-orange-500',
    badgeBg: 'bg-rose-500/15',
    badgeText: 'text-rose-400',
  },
  // Nintendo DS
  {
    id: 'dp',
    shortLabel: 'Diamond & Pearl',
    label: 'Pokémon Diamond & Pearl',
    region: 'Sinnoh',
    year: '2006',
    console: 'DS',
    accent: 'from-sky-500 to-fuchsia-500',
    badgeBg: 'bg-sky-500/15',
    badgeText: 'text-sky-400',
  },
  {
    id: 'pt',
    shortLabel: 'Platinum',
    label: 'Pokémon Platinum',
    region: 'Sinnoh (Ext.)',
    year: '2008',
    console: 'DS',
    accent: 'from-slate-400 to-rose-500',
    badgeBg: 'bg-slate-500/20',
    badgeText: 'text-slate-300',
  },
  {
    id: 'hgss',
    shortLabel: 'HG & SS',
    label: 'HeartGold & SoulSilver',
    region: 'Johto',
    year: '2009',
    console: 'DS',
    accent: 'from-amber-400 to-slate-400',
    badgeBg: 'bg-amber-500/15',
    badgeText: 'text-amber-400',
  },
  {
    id: 'bw',
    shortLabel: 'Black & White',
    label: 'Pokémon Black & White',
    region: 'Unova',
    year: '2010',
    console: 'DS',
    accent: 'from-zinc-500 to-slate-300',
    badgeBg: 'bg-zinc-500/20',
    badgeText: 'text-zinc-300',
  },
  {
    id: 'b2w2',
    shortLabel: 'B2 & W2',
    label: 'Pokémon Black 2 & White 2',
    region: 'Unova (B2W2)',
    year: '2012',
    console: 'DS',
    accent: 'from-blue-500 to-orange-500',
    badgeBg: 'bg-blue-500/15',
    badgeText: 'text-blue-400',
  },
  // Nintendo 3DS
  {
    id: 'xy',
    shortLabel: 'X & Y',
    label: 'Pokémon X & Y',
    region: 'Kalos',
    year: '2013',
    console: '3DS',
    accent: 'from-sky-500 to-rose-500',
    badgeBg: 'bg-sky-500/15',
    badgeText: 'text-sky-400',
  },
  {
    id: 'oras',
    shortLabel: 'OR & AS',
    label: 'Omega Ruby & Alpha Sapphire',
    region: 'Hoenn',
    year: '2014',
    console: '3DS',
    accent: 'from-red-500 to-blue-500',
    badgeBg: 'bg-red-500/15',
    badgeText: 'text-red-400',
  },
  {
    id: 'sm',
    shortLabel: 'Sun & Moon',
    label: 'Pokémon Sun & Moon',
    region: 'Alola',
    year: '2016',
    console: '3DS',
    accent: 'from-amber-400 to-indigo-500',
    badgeBg: 'bg-amber-500/15',
    badgeText: 'text-amber-400',
  },
  {
    id: 'usum',
    shortLabel: 'US & UM',
    label: 'Ultra Sun & Ultra Moon',
    region: 'Alola (USUM)',
    year: '2017',
    console: '3DS',
    accent: 'from-orange-500 to-violet-500',
    badgeBg: 'bg-orange-500/15',
    badgeText: 'text-orange-400',
  },
  // Nintendo Switch
  {
    id: 'lgpe',
    shortLabel: "Let's Go",
    label: "Let's Go, Pikachu! & Eevee!",
    region: 'Kanto',
    year: '2018',
    console: 'Switch',
    accent: 'from-yellow-400 to-amber-600',
    badgeBg: 'bg-yellow-500/15',
    badgeText: 'text-yellow-400',
  },
  {
    id: 'swsh',
    shortLabel: 'Sw & Sh',
    label: 'Sword & Shield (+ DLC)',
    region: 'Galar',
    year: '2019',
    console: 'Switch',
    accent: 'from-cyan-400 to-pink-500',
    badgeBg: 'bg-cyan-500/15',
    badgeText: 'text-cyan-400',
  },
  {
    id: 'bdsp',
    shortLabel: 'BD & SP',
    label: 'Brilliant Diamond & Shining Pearl',
    region: 'Sinnoh',
    year: '2021',
    console: 'Switch',
    accent: 'from-blue-400 to-fuchsia-400',
    badgeBg: 'bg-blue-500/15',
    badgeText: 'text-blue-400',
  },
  {
    id: 'pla',
    shortLabel: 'Legends: Arceus',
    label: 'Pokémon Legends: Arceus',
    region: 'Hisui',
    year: '2022',
    console: 'Switch',
    accent: 'from-emerald-400 to-teal-500',
    badgeBg: 'bg-emerald-500/15',
    badgeText: 'text-emerald-400',
  },
  {
    id: 'sv',
    shortLabel: 'Scarlet & Violet',
    label: 'Scarlet & Violet (+ DLC)',
    region: 'Paldea',
    year: '2022',
    console: 'Switch',
    accent: 'from-red-500 to-purple-600',
    badgeBg: 'bg-purple-500/15',
    badgeText: 'text-purple-400',
  },
];

export const GAME_MAP: Record<GameId, GameDefinition> = Object.fromEntries(
  GAMES.map((g) => [g.id, g])
) as Record<GameId, GameDefinition>;

export const GENERATIONS = [
  { id: 1, label: 'Gen I — Kanto' },
  { id: 2, label: 'Gen II — Johto' },
  { id: 3, label: 'Gen III — Hoenn' },
  { id: 4, label: 'Gen IV — Sinnoh' },
  { id: 5, label: 'Gen V — Unova' },
  { id: 6, label: 'Gen VI — Kalos' },
  { id: 7, label: 'Gen VII — Alola' },
  { id: 8, label: 'Gen VIII — Galar / Hisui' },
  { id: 9, label: 'Gen IX — Paldea' },
];

export interface TypeMeta {
  label: string;
  color: string;
  bg: string;
}

export const POKEMON_TYPES: Record<string, TypeMeta> = {
  normal: { label: 'Normal', color: '#A8A77A', bg: 'rgba(168, 167, 122, 0.2)' },
  fire: { label: 'Fogo', color: '#EE8130', bg: 'rgba(238, 129, 48, 0.2)' },
  water: { label: 'Água', color: '#6390F0', bg: 'rgba(99, 144, 240, 0.2)' },
  electric: { label: 'Elétrico', color: '#F7D02C', bg: 'rgba(247, 208, 44, 0.2)' },
  grass: { label: 'Planta', color: '#7AC74C', bg: 'rgba(122, 199, 76, 0.2)' },
  ice: { label: 'Gelo', color: '#96D9D6', bg: 'rgba(150, 217, 214, 0.2)' },
  fighting: { label: 'Lutador', color: '#C22E28', bg: 'rgba(194, 46, 40, 0.2)' },
  poison: { label: 'Veneno', color: '#A33EA1', bg: 'rgba(163, 62, 161, 0.2)' },
  ground: { label: 'Terra', color: '#E2BF65', bg: 'rgba(226, 191, 101, 0.2)' },
  flying: { label: 'Voador', color: '#A98FF3', bg: 'rgba(169, 143, 243, 0.2)' },
  psychic: { label: 'Psíquico', color: '#F95587', bg: 'rgba(249, 85, 135, 0.2)' },
  bug: { label: 'Inseto', color: '#A6B91A', bg: 'rgba(166, 185, 26, 0.2)' },
  rock: { label: 'Pedra', color: '#B6A136', bg: 'rgba(182, 161, 54, 0.2)' },
  ghost: { label: 'Fantasma', color: '#735797', bg: 'rgba(115, 87, 151, 0.2)' },
  dragon: { label: 'Dragão', color: '#6F35FC', bg: 'rgba(111, 53, 252, 0.2)' },
  dark: { label: 'Sombrio', color: '#705746', bg: 'rgba(112, 87, 70, 0.24)' },
  steel: { label: 'Aço', color: '#B7B7CE', bg: 'rgba(183, 183, 206, 0.2)' },
  fairy: { label: 'Fada', color: '#D685AD', bg: 'rgba(214, 133, 173, 0.2)' },
};

export const TYPE_LIST = Object.entries(POKEMON_TYPES).map(([id, meta]) => ({
  id,
  ...meta,
}));

export function getSpriteUrl(id: number, shiny = false): string {
  const folder = shiny ? 'home/shiny' : 'home';
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/${folder}/${id}.png`;
}

export function getFallbackSpriteUrl(id: number, shiny = false): string {
  const folder = shiny ? 'shiny/' : '';
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${folder}${id}.png`;
}

export function formatDexNumber(id: number): string {
  return `#${String(id).padStart(4, '0')}`;
}

/**
 * Attacking type effectiveness chart (standard Gen 6+ rules).
 * Maps attackingType -> defendingType -> multiplier (0, 0.5, 2; omitted = 1).
 */
const TYPE_EFFECTIVENESS: Record<string, Record<string, number>> = {
  normal: { rock: 0.5, ghost: 0, steel: 0.5 },
  fire: { fire: 0.5, water: 0.5, grass: 2, ice: 2, bug: 2, rock: 0.5, dragon: 0.5, steel: 2 },
  water: { fire: 2, water: 0.5, grass: 0.5, ground: 2, rock: 2, dragon: 0.5 },
  electric: { water: 2, electric: 0.5, grass: 0.5, ground: 0, flying: 2, dragon: 0.5 },
  grass: { fire: 0.5, water: 2, grass: 0.5, poison: 0.5, ground: 2, flying: 0.5, bug: 0.5, rock: 2, dragon: 0.5, steel: 0.5 },
  ice: { fire: 0.5, water: 0.5, grass: 2, ice: 0.5, ground: 2, flying: 2, dragon: 2, steel: 0.5 },
  fighting: { normal: 2, ice: 2, poison: 0.5, flying: 0.5, psychic: 0.5, bug: 0.5, rock: 2, ghost: 0, dark: 2, steel: 2, fairy: 0.5 },
  poison: { grass: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, fairy: 2 },
  ground: { fire: 2, electric: 2, grass: 0.5, poison: 2, flying: 0, bug: 0.5, rock: 2, steel: 2 },
  flying: { electric: 0.5, grass: 2, fighting: 2, bug: 2, rock: 0.5, steel: 0.5 },
  psychic: { fighting: 2, poison: 2, psychic: 0.5, dark: 0, steel: 0.5 },
  bug: { fire: 0.5, grass: 2, fighting: 0.5, poison: 0.5, flying: 0.5, psychic: 2, ghost: 0.5, dark: 2, steel: 0.5, fairy: 0.5 },
  rock: { fire: 2, ice: 2, fighting: 0.5, ground: 0.5, flying: 2, bug: 2, steel: 0.5 },
  ghost: { normal: 0, psychic: 2, ghost: 2, dark: 0.5 },
  dragon: { dragon: 2, steel: 0.5, fairy: 0 },
  dark: { fighting: 0.5, psychic: 2, ghost: 2, dark: 0.5, fairy: 0.5 },
  steel: { fire: 0.5, water: 0.5, electric: 0.5, ice: 2, rock: 2, steel: 0.5, fairy: 2 },
  fairy: { fire: 0.5, fighting: 2, poison: 0.5, dragon: 2, dark: 2, steel: 0.5 },
};

export interface TypeMatchupItem {
  type: string;
  multiplier: number;
}

export function getTypeMatchups(defendingTypes: string[]): {
  weaknesses: TypeMatchupItem[];
  resistances: TypeMatchupItem[];
  immunities: TypeMatchupItem[];
} {
  const weaknesses: TypeMatchupItem[] = [];
  const resistances: TypeMatchupItem[] = [];
  const immunities: TypeMatchupItem[] = [];

  for (const atkType of Object.keys(POKEMON_TYPES)) {
    let mult = 1;
    for (const defType of defendingTypes) {
      const m = TYPE_EFFECTIVENESS[atkType]?.[defType];
      if (m !== undefined) mult *= m;
    }
    if (mult === 0) immunities.push({ type: atkType, multiplier: 0 });
    else if (mult > 1) weaknesses.push({ type: atkType, multiplier: mult });
    else if (mult < 1) resistances.push({ type: atkType, multiplier: mult });
  }

  weaknesses.sort((a, b) => b.multiplier - a.multiplier);
  resistances.sort((a, b) => a.multiplier - b.multiplier);

  return { weaknesses, resistances, immunities };
}
