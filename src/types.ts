export type GameId =
  | 'all'
  // Nintendo DS
  | 'dp'
  | 'pt'
  | 'hgss'
  | 'bw'
  | 'b2w2'
  // Nintendo 3DS
  | 'xy'
  | 'oras'
  | 'sm'
  | 'usum'
  // Nintendo Switch
  | 'lgpe'
  | 'swsh'
  | 'bdsp'
  | 'pla'
  | 'sv';

export type StatusFilter = 'all' | 'caught' | 'missing' | 'shiny';

export type ViewMode = 'compact' | 'grid';

export interface PokemonStats {
  hp: number;
  atk: number;
  def: number;
  spa: number;
  spd: number;
  spe: number;
}

export interface PokemonEntry {
  id: number;
  nationalId: number;
  speciesSlug: string;
  evolutionChainId: number | null;
  name: string;
  slug: string;
  form: string | null;
  formLabel: string | null;
  generation: number;
  types: string[];
  games: Exclude<GameId, 'all'>[];
  isLegendary: boolean;
  isMythical: boolean;
  stats: PokemonStats;
}

export interface SnapshotMeta {
  title: string;
  owner: string;
  updatedAt: string;
}

export interface PokedexSnapshot {
  meta: SnapshotMeta;
  initialCaughtIds: number[];
  gameDexes: Record<Exclude<GameId, 'all'>, number[]>;
  evolutionChains: Record<string, { stages: number[][]; conditions: Record<string, EvolutionVariant[]> }>;
  pokemon: PokemonEntry[];
}

export interface EvolutionVariant {
  condition: string;
  formName?: string;
  spriteId?: number;
  stats?: PokemonStats;
  types?: string[];
}

export interface GameDefinition {
  id: GameId;
  shortLabel: string;
  label: string;
  region: string;
  year: string;
  console: 'Todas' | 'DS' | '3DS' | 'Switch';
  accent: string;
  badgeBg: string;
  badgeText: string;
}

export interface UserBackup {
  version: number;
  exportedAt: string;
  caughtIds: number[];
  shinyIds: number[];
  notes: Record<number, string>;
}
