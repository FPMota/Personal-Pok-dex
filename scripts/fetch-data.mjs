/**
 * scripts/fetch-data.mjs
 *
 * Fetches:
 * 1. FMota's exact caught status from PokedexTracker (https://pokedextracker.com/u/FMota/my-pokedex)
 * 2. Pokémon metadata (types, generation, regional dex memberships) from PokéAPI GraphQL v1beta
 *
 * Outputs static JSON snapshots under src/data/ so the site loads instantaneously
 * with zero runtime API latency and stays ready for Vercel static hosting.
 */

import { writeFile, mkdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, '..', 'src', 'data');

const POKEDEX_TRACKER_USER = 'FMota';
const POKEDEX_TRACKER_SLUG = 'my-pokedex';

// PokéAPI pokedex IDs mapped to the games the user plays (X & Y -> Legends: Arceus)
// We group sub-dexes into clean game collections so filtering feels natural.
const GAME_DEX_QUERIES = [
  { id: 'xy', pokedexIds: [12, 13, 14] }, // Kalos Central, Coastal, Mountain
  { id: 'oras', pokedexIds: [15] }, // Updated Hoenn
  { id: 'sm', pokedexIds: [16] }, // Original Alola
  { id: 'usum', pokedexIds: [21] }, // Updated Alola
  { id: 'lgpe', pokedexIds: [26] }, // Let's Go Kanto
  { id: 'swsh', pokedexIds: [27, 28, 29] }, // Galar + Isle of Armor + Crown Tundra
  { id: 'bdsp', pokedexIds: [6] }, // Extended Sinnoh (used by BDSP regional dex)
  { id: 'pla', pokedexIds: [30] }, // Hisui
];

async function fetchJson(url, options = {}) {
  const res = await fetch(url, options);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}: ${await res.text().catch(() => '')}`);
  }
  return res.json();
}

async function fetchPokedexTracker() {
  console.log(`Fetching PokedexTracker snapshot for ${POKEDEX_TRACKER_USER}/${POKEDEX_TRACKER_SLUG}...`);
  const [dexInfo, captures] = await Promise.all([
    fetchJson(`https://pokedextracker.com/api/users/${POKEDEX_TRACKER_USER}/dexes/${POKEDEX_TRACKER_SLUG}`),
    fetchJson(`https://pokedextracker.com/api/users/${POKEDEX_TRACKER_USER}/dexes/${POKEDEX_TRACKER_SLUG}/captures`),
  ]);

  const caughtIds = [];
  const entries = captures.map((item) => {
    const p = item.pokemon;
    const isCaught = Boolean(item.captured);
    // Unique stable key for species + optional form (matches PokedexTracker entry id)
    if (isCaught) caughtIds.push(p.national_id);
    return {
      ptId: p.id,
      id: p.national_id,
      name: p.name,
      form: p.form ?? null,
      generation: p.game_family?.generation ?? 1,
      gameFamily: p.game_family?.id ?? 'unknown',
      captured: isCaught,
    };
  });

  // Deduplicate by national_id while keeping caught=true if any form is caught
  const uniqueSpeciesMap = new Map();
  for (const e of entries) {
    const existing = uniqueSpeciesMap.get(e.id);
    if (!existing) {
      uniqueSpeciesMap.set(e.id, {
        id: e.id,
        name: e.name,
        generation: e.generation,
        captured: e.captured,
      });
    } else if (e.captured) {
      existing.captured = true;
    }
  }

  return {
    meta: {
      username: POKEDEX_TRACKER_USER,
      slug: POKEDEX_TRACKER_SLUG,
      title: dexInfo.title ?? 'My Pokédex',
      sourceUrl: `https://pokedextracker.com/u/${POKEDEX_TRACKER_USER}/${POKEDEX_TRACKER_SLUG}`,
      totalEntriesInTracker: dexInfo.total,
      caughtEntriesInTracker: dexInfo.caught,
      lastModified: dexInfo.date_modified,
      syncedAt: new Date().toISOString(),
    },
    entries,
    uniqueSpecies: Array.from(uniqueSpeciesMap.values()).sort((a, b) => a.id - b.id),
    uniqueCaughtIds: Array.from(new Set(caughtIds)).sort((a, b) => a - b),
  };
}

async function fetchPokeApiGraphQL() {
  console.log('Fetching Pokémon types, stats & regional dexes from PokéAPI GraphQL v1beta2...');
  const allDexIds = Array.from(new Set(GAME_DEX_QUERIES.flatMap((g) => g.pokedexIds)));

  const query = `
    query PokedexSnapshot($dexIds: [Int!]) {
      species: pokemonspecies(order_by: { id: asc }) {
        id
        name
        generation_id
        is_legendary
        is_mythical
        pokemons(where: { is_default: { _eq: true } }, limit: 1) {
          id
          pokemontypes(order_by: { slot: asc }) {
            type {
              name
            }
          }
          pokemonstats(order_by: { stat_id: asc }) {
            base_stat
            stat {
              name
            }
          }
        }
      }
      dexes: pokedex(where: { id: { _in: $dexIds } }) {
        id
        name
        pokemondexnumbers(order_by: { pokedex_number: asc }) {
          pokedex_number
          pokemon_species_id
        }
      }
    }
  `;

  const res = await fetchJson('https://graphql.pokeapi.co/v1beta2', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables: { dexIds: allDexIds } }),
  });

  if (res.errors?.length) {
    throw new Error(`PokéAPI GraphQL errors: ${JSON.stringify(res.errors)}`);
  }

  return res.data;
}

function buildGameMemberships(dexes) {
  const dexById = new Map(dexes.map((d) => [d.id, d.pokemondexnumbers]));
  const gameDexMap = {};

  for (const game of GAME_DEX_QUERIES) {
    const speciesOrder = [];
    const seen = new Set();
    for (const dexId of game.pokedexIds) {
      const list = dexById.get(dexId) ?? [];
      for (const entry of list) {
        if (!seen.has(entry.pokemon_species_id)) {
          seen.add(entry.pokemon_species_id);
          speciesOrder.push(entry.pokemon_species_id);
        }
      }
    }
    gameDexMap[game.id] = speciesOrder;
    console.log(`  Game "${game.id}": ${speciesOrder.length} Pokémon`);
  }

  return gameDexMap;
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });

  const [trackerData, apiData] = await Promise.all([
    fetchPokedexTracker(),
    fetchPokeApiGraphQL(),
  ]);

  const gameDexMap = buildGameMemberships(apiData.dexes);

  // Build reverse index: speciesId -> list of game ids
  const gamesBySpecies = new Map();
  for (const [gameId, ids] of Object.entries(gameDexMap)) {
    for (const id of ids) {
      const arr = gamesBySpecies.get(id) ?? [];
      arr.push(gameId);
      gamesBySpecies.set(id, arr);
    }
  }

  // Merge PokeAPI species metadata with PokedexTracker display names
  const trackerNameById = new Map();
  for (const s of trackerData.uniqueSpecies) {
    trackerNameById.set(s.id, s.name);
  }

  const formatName = (slug) =>
    slug
      .split('-')
      .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ''))
      .join(' ');

  const pokemonList = apiData.species.map((s) => {
    const def = s.pokemons?.[0];
    const types = def
      ? def.pokemontypes.map((t) => t.type.name)
      : [];
    const stats = def
      ? def.pokemonstats.reduce((acc, st) => {
          acc[st.stat.name] = st.base_stat;
          return acc;
        }, {})
      : {};

    return {
      id: s.id,
      name: trackerNameById.get(s.id) ?? formatName(s.name),
      slug: s.name,
      generation: s.generation_id,
      types,
      games: gamesBySpecies.get(s.id) ?? [],
      isLegendary: Boolean(s.is_legendary),
      isMythical: Boolean(s.is_mythical),
      stats: {
        hp: stats.hp ?? 0,
        atk: stats.attack ?? 0,
        def: stats.defense ?? 0,
        spa: stats['special-attack'] ?? 0,
        spd: stats['special-defense'] ?? 0,
        spe: stats.speed ?? 0,
      },
    };
  });

  const snapshot = {
    meta: trackerData.meta,
    initialCaughtIds: trackerData.uniqueCaughtIds,
    gameDexes: gameDexMap,
    pokemon: pokemonList,
  };

  const outFile = join(OUT_DIR, 'pokedexSnapshot.json');
  await writeFile(outFile, JSON.stringify(snapshot), 'utf8');

  console.log(`\nSaved ${outFile}`);
  console.log(`  Total species: ${pokemonList.length}`);
  console.log(`  Caught (unique species): ${trackerData.uniqueCaughtIds.length}`);
  console.log(`  Tracker raw caught/total: ${trackerData.meta.caughtEntriesInTracker}/${trackerData.meta.totalEntriesInTracker}`);
}

main().catch((err) => {
  console.error('Failed to fetch data:', err);
  process.exit(1);
});
