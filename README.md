<div align="center">

<img src="./public/logo.svg" alt="Pokédex Uno" width="96" height="96" />

# Pokédex Uno

### Your Pokémon collection, organized by game.

A fast, responsive Pokédex for tracking caught Pokémon, shinies and personal notes across Nintendo DS, 3DS and Switch games. Sign in once and keep your progress synced across devices.

[**Open the Pokédex →**](https://personal-pok-dex.vercel.app/)

<br />

[![Live on Vercel](https://img.shields.io/badge/Live%20app-Vercel-000?style=for-the-badge&logo=vercel)](https://personal-pok-dex.vercel.app/)
[![React](https://img.shields.io/badge/React-18-149ECA?style=for-the-badge&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Supabase](https://img.shields.io/badge/Cloud-Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=black)](https://supabase.com/)

**1,083 Pokémon entries** · **14 games** · **7 languages** · **Dark & light themes**

</div>

---

## Why Pokédex Uno?

Pokédex Uno brings your collection and game availability together in one place. Browse the National Dex or focus on a specific game, mark catches and shinies, and pick up where you left off on another device.

### Features

- **Cloud account required:** sign in with Google or email; your collection is associated with your account.
- **Cross-device progress:** caught status, shiny status and notes sync through Supabase, with realtime updates when enabled.
- **National and game views:** browse 1,083 entries, including regional forms, and filter by game.
- **Fast filters:** search by Pokémon name, form or National Dex number; filter by generation, type and collection status.
- **Detailed cards:** see types, stats, game availability and evolution information.
- **Personal tracking:** record catches, shinies and notes.
- **Your preferred look:** compact or grid view, dark or light theme, and seven interface languages.
- **Portable backups:** export and import your collection as JSON.
- **Mobile ready:** use the same account on desktop and phone.

## Supported games

| Platform | Games |
| --- | --- |
| Nintendo DS | Diamond & Pearl, Platinum, HeartGold & SoulSilver, Black & White, Black 2 & White 2 |
| Nintendo 3DS | X & Y, Omega Ruby & Alpha Sapphire, Sun & Moon, Ultra Sun & Ultra Moon |
| Nintendo Switch | Let's Go, Pikachu! & Eevee!, Sword & Shield (+ DLC), Brilliant Diamond & Shining Pearl, Legends: Arceus, Scarlet & Violet (+ DLC) |

## Try it

Visit **[personal-pok-dex.vercel.app](https://personal-pok-dex.vercel.app/)** and create an account or sign in. Use the same account on each device to access the same collection.

## Run locally

```bash
git clone https://github.com/FPMota/Personal-Pok-dex.git
cd Personal-Pok-dex
npm install
npm run dev
```

Vite prints the local development URL in the terminal.

### Optional: configure Supabase

The hosted app already uses its Vercel environment configuration. To run your own instance with authentication and cloud sync:

1. Create a Supabase project.
2. Run [`202612210001_pokedex_state.sql`](./supabase/migrations/202612210001_pokedex_state.sql) in the Supabase SQL Editor.
3. Run [`202612210002_enable_pokedex_realtime.sql`](./supabase/migrations/202612210002_enable_pokedex_realtime.sql) to enable live updates across signed-in devices.
4. In Supabase **Authentication → URL Configuration**, set your site URL and add your local and deployed app URLs to the redirect allow list.
5. For Google sign-in, configure the Google OAuth client in **Authentication → Sign In / Providers → Google** and add the Supabase callback URL shown by Supabase to the Google OAuth client.
6. Copy `.env.example` to `.env.local` and set:

   ```dotenv
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-publishable-or-anon-key
   ```

   These are browser-side project URL and publishable/anon key values. Never put a Supabase `service_role` key in the frontend.

For production, add the same two variables in your hosting provider’s project settings and redeploy.

## Install on Mobile (iPhone & Android)

Pokédex Uno includes a web app manifest and dedicated PNG app icons (`apple-touch-icon.png`, `icon-192.png`, `icon-512.png`) so it works like a standalone mobile app:

- **iPhone / iPad (Safari):** Open [personal-pok-dex.vercel.app](https://personal-pok-dex.vercel.app/) → tap **Share** → **Add to Home Screen**.
- **Android (Chrome):** Open [personal-pok-dex.vercel.app](https://personal-pok-dex.vercel.app/) → tap the **Install** banner (or menu `⋮` → **Add to Home screen** / **Install app**).

## Build

```bash
npm run build
npm run preview
```

The Pokémon snapshot is checked into `src/data/pokedexSnapshot.json`, so normal development and builds do not need to fetch data. To refresh it from the project’s data source, run `npm run fetch-data`.

## Tech stack

- React 18 and TypeScript
- Vite 6 and Tailwind CSS 4
- Supabase Auth, Postgres and Realtime
- Lucide icons
- Pokémon data and sprites from [PokéAPI](https://pokeapi.co/)

## Credits and disclaimer

Pokémon names, characters and related marks belong to their respective owners. Pokédex Uno is an unofficial fan project and is not affiliated with, endorsed by, sponsored by or approved by Nintendo, Creatures Inc., Game Freak or The Pokémon Company.

Data and sprites: [PokéAPI](https://pokeapi.co/) · Icons: [Lucide](https://lucide.dev/)

<div align="center">

Made for Pokémon fans · [Open the live Pokédex](https://personal-pok-dex.vercel.app/)

</div>
