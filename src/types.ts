export type GameId =
  | 'all'
  | 'xy'
  | 'oras'
  | 'sm'
  | 'usum'
  | 'lgpe'
  | 'swsh'
  | 'bdsp'
  | 'pla';

export type StatusFilter = 'all' | 'caught' | 'missing' | 'shiny';

export type ViewMode = 'grid' | 'compact' | 'box';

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
  name: string;
  slug: string;
  generation: number;
  types: string[];
  games: Exclude<GameId, 'all'>[];
  isLegendary: boolean;
  isMythical: boolean;
  stats: PokemonStats;
}

export interface SnapshotMeta {
  username: string;
  slug: string;
  title: string;
  sourceUrl: string;
  totalEntriesInTracker: number;
  caughtEntriesInTracker: number;
  lastModified: string;
  syncedAt: string;
}

export interface PokedexSnapshot {
  meta: SnapshotMeta;
  initialCaughtIds: number[];
  gameDexes: Record<Exclude<GameId, 'all'>, number[]>;
  pokemon: PokemonEntry[];
}

export interface GameDefinition {
  id: GameId;
  shortLabel: string;
  label: string;
  region: string;
  year: string;
  console: string;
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
