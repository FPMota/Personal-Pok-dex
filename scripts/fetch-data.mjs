/**
 * scripts/fetch-data.mjs
 *
 * Fetches all Pokémon species + regional forms (Alola, Galar, Hisui, Paldea)
 * and regional Pokédex memberships for all DS, 3DS, and Switch main-series games
 * from PokéAPI GraphQL v1beta2.
 *
 * Outputs a completely self-contained static snapshot to src/data/pokedexSnapshot.json.
 * Existing caught IDs in the snapshot are preserved automatically when re-run.
 */

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, '..', 'src', 'data');
const OUT_FILE = join(OUT_DIR, 'pokedexSnapshot.json');

// All DS, 3DS, and Switch main-series Pokédexes mapped to PokéAPI pokedex IDs
const GAME_DEX_QUERIES = [
  // Nintendo DS
  { id: 'dp', pokedexIds: [5] },          // Diamond & Pearl (Original Sinnoh)
  { id: 'pt', pokedexIds: [6] },          // Platinum (Extended Sinnoh)
  { id: 'hgss', pokedexIds: [7] },        // HeartGold & SoulSilver (Updated Johto)
  { id: 'bw', pokedexIds: [8] },          // Black & White (Original Unova)
  { id: 'b2w2', pokedexIds: [9] },        // Black 2 & White 2 (Updated Unova)
  // Nintendo 3DS
  { id: 'xy', pokedexIds: [12, 13, 14] }, // X & Y (Kalos Central, Coastal, Mountain)
  { id: 'oras', pokedexIds: [15] },       // Omega Ruby & Alpha Sapphire (Updated Hoenn)
  { id: 'sm', pokedexIds: [16] },         // Sun & Moon (Original Alola)
  { id: 'usum', pokedexIds: [21] },       // Ultra Sun & Ultra Moon (Updated Alola)
  // Nintendo Switch
  { id: 'lgpe', pokedexIds: [26] },       // Let's Go, Pikachu! & Eevee! (Kanto)
  { id: 'swsh', pokedexIds: [27, 28, 29] }, // Sword & Shield (+ DLC) (Galar)
  { id: 'bdsp', pokedexIds: [5] },        // Brilliant Diamond & Shining Pearl (Sinnoh)
  { id: 'pla', pokedexIds: [30] },        // Legends: Arceus (Hisui)
  { id: 'sv', pokedexIds: [31, 32, 33] }, // Scarlet & Violet (+ DLC) (Paldea)
];

const REGIONAL_SUFFIX_LABELS = {
  alola: 'Alola',
  galar: 'Galar',
  hisui: 'Hisui',
  paldea: 'Paldea',
};

const EVOLUTION_FORM_LABELS = {
  'lycanroc-midday': 'Midday Form',
  'lycanroc-midnight': 'Midnight Form',
  'lycanroc-dusk': 'Dusk Form',
};

// Known initial caught overrides for species where regional forms were caught
// instead of (or in addition to) the base form.
const BASE_NOT_CAUGHT_SPECIES = new Set([20, 52, 58, 503]);
const REGIONAL_CAUGHT_PAIRS = new Set([
  '20:alola',   // Raticate (Alola)
  '52:alola',   // Meowth (Alola)
  '79:galar',   // Slowpoke (Galar)
  '58:hisui',   // Growlithe (Hisui)
  '503:hisui',  // Samurott (Hisui)
]);

function detectRegionalForm(slug) {
  for (const key of Object.keys(REGIONAL_SUFFIX_LABELS)) {
    if (slug.endsWith(`-${key}`) || slug.includes(`-paldea-`)) {
      if (slug.includes(`-paldea-`)) return 'paldea';
      return key;
    }
  }
  return null;
}

function formatSpeciesName(slug) {
  return slug
    .split('-')
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ''))
    .join(' ');
}

function formatVariantLabel(slug, region) {
  if (region === 'paldea' && slug.includes('-paldea-')) {
    const sub = slug.split('-paldea-')[1];
    if (sub === 'combat-breed') return 'Paldea (Combat)';
    if (sub === 'blaze-breed') return 'Paldea (Blaze)';
    if (sub === 'aqua-breed') return 'Paldea (Aqua)';
  }
  return REGIONAL_SUFFIX_LABELS[region] ?? region;
}

async function fetchJson(url, options = {}) {
  const res = await fetch(url, options);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} for ${url}: ${await res.text().catch(() => '')}`);
  }
  return res.json();
}

async function fetchPokeApiGraphQL() {
  console.log('Fetching species, regional forms, stats & DS/3DS/Switch dexes from PokéAPI...');
  const allDexIds = Array.from(new Set(GAME_DEX_QUERIES.flatMap((g) => g.pokedexIds)));

  const query = `
    query PokedexSnapshot($dexIds: [Int!]) {
      species: pokemonspecies(order_by: { id: asc }) {
        id
        name
        generation_id
        evolution_chain_id
        is_legendary
        is_mythical
        pokemons(order_by: { id: asc }) {
          id
          name
          is_default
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
      evolutionChains: evolutionchain(order_by: { id: asc }) {
        id
        pokemonspecies(order_by: { order: asc }) {
          id
          name
          evolves_from_species_id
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
    console.log(`  Game "${game.id}": ${speciesOrder.length} species`);
  }

  return gameDexMap;
}

async function readExistingCaughtIds() {
  try {
    const raw = await readFile(OUT_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed.initialCaughtIds)) {
      return new Set(parsed.initialCaughtIds);
    }
  } catch {
    // ignore if file doesn't exist
  }
  return new Set();
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });

  const existingCaught = await readExistingCaughtIds();
  const apiData = await fetchPokeApiGraphQL();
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

  // Keep clean display names from existing snapshot where available
  const existingNames = new Map();
  try {
    const prev = JSON.parse(await readFile(OUT_FILE, 'utf8'));
    if (Array.isArray(prev.pokemon)) {
      for (const p of prev.pokemon) {
        const key = p.nationalId ?? p.id;
        if (!p.form) existingNames.set(key, p.name);
      }
    }
  } catch {
    // ignore
  }

  const pokemonList = [];
  const nextCaughtIds = new Set();

  // Map from speciesId -> list of entry ids (base + regional forms) for gameDexes
  const entriesBySpecies = new Map();

  for (const s of apiData.species) {
    const baseName = existingNames.get(s.id) ?? formatSpeciesName(s.name);
    const games = gamesBySpecies.get(s.id) ?? [];
    const speciesEntryIds = [];

    // 1. Default form
    const defaultMon = s.pokemons.find((p) => p.is_default) ?? s.pokemons[0];
    if (!defaultMon) continue;

    const toStats = (mon) => {
      const map = mon.pokemonstats.reduce((acc, st) => {
        acc[st.stat.name] = st.base_stat;
        return acc;
      }, {});
      return {
        hp: map.hp ?? 0,
        atk: map.attack ?? 0,
        def: map.defense ?? 0,
        spa: map['special-attack'] ?? 0,
        spd: map['special-defense'] ?? 0,
        spe: map.speed ?? 0,
      };
    };

    const defaultFormLabel = EVOLUTION_FORM_LABELS[defaultMon.name] ?? null;
    const baseEntry = {
      id: defaultMon.id,
      nationalId: s.id,
      speciesSlug: s.name,
      evolutionChainId: s.evolution_chain_id ?? null,
      name: defaultFormLabel ? `${baseName} (${defaultFormLabel})` : baseName,
      slug: defaultMon.name,
      form: defaultFormLabel ? defaultMon.name : null,
      formLabel: defaultFormLabel,
      generation: s.generation_id,
      types: defaultMon.pokemontypes.map((t) => t.type.name),
      games,
      isLegendary: Boolean(s.is_legendary),
      isMythical: Boolean(s.is_mythical),
      stats: toStats(defaultMon),
    };
    pokemonList.push(baseEntry);
    speciesEntryIds.push(baseEntry.id);

    // Preserve caught state for base form (excluding the 4 species where only regional was caught)
    if (existingCaught.has(defaultMon.id) && !BASE_NOT_CAUGHT_SPECIES.has(s.id)) {
      nextCaughtIds.add(defaultMon.id);
    }

    // 2. Regional forms as separate cards (Alola, Galar, Hisui, Paldea)
    const regionalMons = s.pokemons.filter((p) => {
      if (p.is_default) return false;
      // Exclude totem/pikachu-cap/gmax/mega/cosplay forms
      if (
        p.name.includes('-totem') ||
        p.name.includes('-cap') ||
        p.name.includes('-gmax') ||
        p.name.includes('-mega')
      ) {
        return false;
      }
      return Boolean(detectRegionalForm(p.name) || EVOLUTION_FORM_LABELS[p.name]);
    });

    for (const rMon of regionalMons) {
      const region = detectRegionalForm(rMon.name);
      const specialEvolutionForm = EVOLUTION_FORM_LABELS[rMon.name];
      const label = specialEvolutionForm ?? formatVariantLabel(rMon.name, region);
      const formEntry = {
        id: rMon.id,
        nationalId: s.id,
        speciesSlug: s.name,
        evolutionChainId: s.evolution_chain_id ?? null,
        name: `${baseName} (${label})`,
        slug: rMon.name,
        form: specialEvolutionForm ? rMon.name : region,
        formLabel: label,
        generation: s.generation_id,
        types: rMon.pokemontypes.map((t) => t.type.name),
        games,
        isLegendary: Boolean(s.is_legendary),
        isMythical: Boolean(s.is_mythical),
        stats: toStats(rMon),
      };
      pokemonList.push(formEntry);
      speciesEntryIds.push(formEntry.id);

      if (
        existingCaught.has(rMon.id) ||
        REGIONAL_CAUGHT_PAIRS.has(`${s.id}:${region}`)
      ) {
        nextCaughtIds.add(rMon.id);
      }
    }

    entriesBySpecies.set(s.id, speciesEntryIds);
  }

  // Keep each game's official Pokédex count: one card per species, preferring the form native to that game.
  const preferredFormByGame = {
    sm: 'alola',
    usum: 'alola',
    swsh: 'galar',
    pla: 'hisui',
    sv: 'paldea',
  };
  const expandedGameDexes = {};
  for (const [gameId, speciesIds] of Object.entries(gameDexMap)) {
    const out = [];
    for (const sid of speciesIds) {
      const entryIds = entriesBySpecies.get(sid);
      if (!entryIds?.length) continue;
      const candidates = entryIds.map((id) => pokemonList.find((entry) => entry.id === id)).filter(Boolean);
      const preferredForm = preferredFormByGame[gameId];
      const selected = (preferredForm && candidates.find((entry) => entry.form === preferredForm))
        ?? candidates.find((entry) => entry.form === null)
        ?? candidates[0];
      if (selected) out.push(selected.id);
    }
    expandedGameDexes[gameId] = out;
    if (out.length !== speciesIds.length) {
      throw new Error(`Pokédex ${gameId} mismatch: expected ${speciesIds.length} species, built ${out.length} cards`);
    }
  }

  // Fetch detailed evolution triggers from PokeAPI REST; GraphQL only provides parent species.
  const evolutionDetails = new Map();
  await Promise.all((apiData.evolutionChains ?? []).map(async (chain) => {
    try {
      const data = await fetchJson(`https://pokeapi.co/api/v2/evolution-chain/${chain.id}/`);
      const visit = (node) => {
        for (const next of node.evolves_to ?? []) {
          const variants = (next.evolution_details ?? []).map((details) => {
            const parts = [];
            if (details.min_level) parts.push(`Nível ${details.min_level}`);
            if (details.item?.name) parts.push(`usar ${details.item.name.replaceAll('-', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())}`);
            if (details.held_item?.name) parts.push(`segurar ${details.held_item.name.replaceAll('-', ' ')}`);
            if (details.min_happiness) parts.push(`amizade ${details.min_happiness}+`);
            if (details.min_affection) parts.push(`afeição ${details.min_affection}+`);
            if (details.min_beauty) parts.push(`beleza ${details.min_beauty}+`);
            if (details.time_of_day) parts.push(details.time_of_day === 'day' ? 'de dia' : details.time_of_day === 'night' ? 'de noite' : details.time_of_day === 'dusk' ? 'ao anoitecer' : details.time_of_day);
            if (details.location?.name) parts.push(`em ${details.location.name.replaceAll('-', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())}`);
            if (details.known_move?.name) parts.push(`saber ${details.known_move.name.replaceAll('-', ' ')}`);
            if (details.known_move_type?.name) parts.push(`saber um movimento ${details.known_move_type.name}`);
            if (details.gender) parts.push(details.gender === 1 ? 'fêmea' : 'macho');
            if (details.trigger?.name === 'trade') parts.push('troca');
            if (details.trigger?.name === 'shed') parts.push('ter espaço na equipa e uma Poké Ball');
            if (details.needs_overworld_rain) parts.push('com chuva');
            if (details.turn_upside_down) parts.push('com a consola invertida');
            if (details.relative_physical_stats === 1) parts.push('Ataque > Defesa');
            if (details.relative_physical_stats === -1) parts.push('Ataque < Defesa');
            if (details.relative_physical_stats === 0) parts.push('Ataque = Defesa');
            if (details.required_pokemon_form?.name?.includes('own-tempo')) parts.push('Rockruff com Ritmo Próprio (Own Tempo)');
            const formSlug = details.evolved_pokemon_form?.name;
            const formPart = formSlug?.startsWith(`${next.species.name}-`) ? formSlug.slice(next.species.name.length + 1) : '';
            const formName = formPart ? formPart.split('-').map((word) => word[0].toUpperCase() + word.slice(1)).join(' ') + ' Form' : undefined;
            const formPokemon = formSlug && apiData.species.find((species) => species.name === next.species.name)?.pokemons.find((mon) => mon.name === formSlug);
            // pokemon-form IDs can differ from sprite/Pokémon IDs (e.g. Lycanroc Dusk: 10311 vs 10152).
            const formResourceId = details.evolved_pokemon_form?.url ? Number(details.evolved_pokemon_form.url.match(/pokemon-form\/(\d+)/)?.[1]) : undefined;
            const spriteId = formPokemon?.id ?? formResourceId;
            const statValues = Object.fromEntries((formPokemon?.pokemonstats ?? []).map((stat) => [stat.stat.name, stat.base_stat]));
            const stats = formPokemon ? {
              hp: statValues.hp ?? 0,
              atk: statValues.attack ?? 0,
              def: statValues.defense ?? 0,
              spa: statValues['special-attack'] ?? 0,
              spd: statValues['special-defense'] ?? 0,
              spe: statValues.speed ?? 0,
            } : undefined;
            const types = formPokemon?.pokemontypes?.map((entry) => entry.type.name);
            return { condition: parts.join(' · ') || 'condição especial', formName, spriteId, stats, types };
          });
          const groupedVariants = new Map();
          for (const variant of variants) {
            const key = variant.formName ?? 'default';
            const existing = groupedVariants.get(key);
            if (existing) {
              if (!existing.conditions.includes(variant.condition)) existing.conditions.push(variant.condition);
            } else {
              groupedVariants.set(key, { ...variant, conditions: [variant.condition] });
            }
          }
          const compactVariants = Array.from(groupedVariants.values()).map((variant) => {
            let conditions = variant.conditions;
            if (next.species.name === 'leafeon' && conditions.some((condition) => condition.includes('Leaf Stone'))) {
              conditions = ['usar Leaf Stone (ou subir de nível numa zona com musgo em jogos antigos)'];
            }
            if (next.species.name === 'glaceon' && conditions.some((condition) => condition.includes('Ice Stone'))) {
              conditions = ['usar Ice Stone (ou subir de nível numa zona gelada em jogos antigos)'];
            }
            return { condition: conditions.join(' ou '), formName: variant.formName, spriteId: variant.spriteId, stats: variant.stats, types: variant.types };
          });
          evolutionDetails.set(`${chain.id}:${next.species.name}`, compactVariants);
          visit(next);
        }
      };
      visit(data.chain);
    } catch (error) {
      console.warn(`Could not fetch evolution details for chain ${chain.id}:`, error.message);
    }
  }));

  // Build evolution stages per chain (e.g. [[1], [2], [3]] or [[133], [134, 135, ...]])
  const evolutionChains = {};
  for (const chain of apiData.evolutionChains ?? []) {
    const members = chain.pokemonspecies ?? [];
    if (members.length <= 1) continue;

    const childrenByParent = new Map();
    const memberIds = new Set(members.map((m) => m.id));
    const roots = [];

    for (const m of members) {
      if (m.evolves_from_species_id == null || !memberIds.has(m.evolves_from_species_id)) {
        roots.push(m.id);
      } else {
        const list = childrenByParent.get(m.evolves_from_species_id) ?? [];
        list.push(m.id);
        childrenByParent.set(m.evolves_from_species_id, list);
      }
    }

    const stages = [];
    let current = roots;
    const visited = new Set();
    while (current.length > 0) {
      const uniqueLevel = current.filter((id) => !visited.has(id));
      if (uniqueLevel.length === 0) break;
      uniqueLevel.forEach((id) => visited.add(id));
      stages.push(uniqueLevel);
      const next = [];
      for (const id of uniqueLevel) {
        const kids = childrenByParent.get(id) ?? [];
        next.push(...kids);
      }
      current = next;
    }

    if (stages.length > 1) {
      const conditions = {};
      for (const member of members) {
        const variants = evolutionDetails.get(`${chain.id}:${member.name}`);
        if (variants?.length) conditions[member.id] = variants;
      }
      evolutionChains[chain.id] = { stages, conditions };
    }
  }

  const regionalCount = pokemonList.filter((p) => p.form !== null).length;
  const snapshot = {
    meta: {
      title: 'Personal Pokédex',
      owner: 'FMota',
      updatedAt: new Date().toISOString(),
    },
    initialCaughtIds: Array.from(nextCaughtIds).sort((a, b) => a - b),
    gameDexes: expandedGameDexes,
    evolutionChains,
    pokemon: pokemonList,
  };

  await writeFile(OUT_FILE, JSON.stringify(snapshot), 'utf8');

  console.log(`\nSaved ${OUT_FILE}`);
  console.log(`  Total cards: ${pokemonList.length} (${pokemonList.length - regionalCount} base + ${regionalCount} regional forms)`);
  console.log(`  Initial caught cards: ${snapshot.initialCaughtIds.length}`);
}

main().catch((err) => {
  console.error('Failed to fetch data:', err);
  process.exit(1);
});
