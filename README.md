<div align="center">

<img src="./public/pokeball.svg" alt="Personal Pokédex Logo" width="84" height="84" />

# Personal Pokédex — @FMota

**A minha Pokédex pessoal interativa, rápida e organizada — desde Pokémon X & Y até Legends: Arceus.**

[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)

[![PokedexTracker](https://img.shields.io/badge/PokedexTracker-FMota-EF4444?style=flat-square)](https://pokedextracker.com/u/FMota/my-pokedex)
[![PokéAPI](https://img.shields.io/badge/Data-PokéAPI_GraphQL_v1beta2-3B82F6?style=flat-square)](https://pokeapi.co/)
[![Snapshot](https://img.shields.io/badge/Snapshot-194_%2F_1025_espécies_(195%2F1080_tracker)-10B981?style=flat-square)](./src/data/pokedexSnapshot.json)

</div>

---

## 🎯 Objetivo & Porquê deste Projeto

Jogo vários títulos da série Pokémon — desde **X & Y (3DS)** até **Legends: Arceus (Switch)** — e sentia necessidade de um espaço próprio, limpo e extremamente rápido para **acompanhar a minha evolução na Pokédex**.

Este repositório é público por escolha pessoal: serve como **projeto pessoal de organização**, portefólio de boas práticas web e diário vivo da minha coleção (baseada originalmente no meu perfil do [PokedexTracker](https://pokedextracker.com/u/FMota/my-pokedex)).

### O que resolve?
- **Visão unificada:** todos os **1.025 Pokémon** da National Dex num único lugar, com o meu progresso real pré-carregado.
- **Filtros por jogo que eu jogo:** seleciona rapidamente a Pokédex regional de *X & Y*, *OR/AS*, *Sun & Moon*, *US/UM*, *Let's Go*, *Sword & Shield (+ DLC)*, *BD/SP* ou *Legends: Arceus*.
- **Vista por Boxes:** organização em caixas de **30 Pokémon** (como no Pokémon HOME / PokedexTracker), com barra de progresso individual e ação rápida *"Marcar Box"*.
- **Controlo total:** acompanhamento de **Shinies**, **notas pessoais** (ex: rota ou jogo onde foi capturado), **backup JSON** e **sincronização** com o PokedexTracker.

---

## ✨ Funcionalidades Principais

- **Snapshot instantâneo (Zero Loading):** abre imediatamente com os dados reais de `@FMota` sem esperar por pedidos lentos de rede.
- **Filtros combináveis em tempo real:**
  - 🎮 **Jogo:** Nacional, X & Y, OR & AS, Sun & Moon, US & UM, Let's Go, Sword & Shield (+ DLC), BD & SP e Legends: Arceus.
  - ✅ **Estado:** Todos, Capturados, Faltam e Shinies.
  - 🌍 **Geração:** Gen I (Kanto) até Gen IX (Paldea).
  - 🔥 **Tipo:** Todos os 18 tipos oficiais em português.
  - 🔎 **Pesquisa rápida:** por nome ou `#ID` (atalho de teclado: `/`).
- **3 Modos de Visualização:** `Grelha`, `Boxes (30/caixa)` e `Compacta`.
- **Modal de Detalhes:** artwork oficial de alta qualidade, tipos, jogos onde o Pokémon aparece, barras de *Base Stats*, toggle de Capturado / Shiny, notas pessoais e link direto para a Bulbapedia.
- **Tema Escuro & Claro:** alternância instantânea guardada localmente.
- **Persistência & Backups:** alterações guardadas automaticamente em `localStorage`, com **Exportar / Importar JSON** e botão **Repor Snapshot**.

---

## 🎮 Jogos Suportados (X & Y → Legends: Arceus)

| Jogo | Região | Consola | Ano | Pokémon na Dex Regional |
| :--- | :--- | :---: | :---: | :---: |
| **Pokémon X & Y** | Kalos | 3DS | 2013 | 457 |
| **Omega Ruby & Alpha Sapphire** | Hoenn | 3DS | 2014 | 211 |
| **Sun & Moon** | Alola | 3DS | 2016 | 302 |
| **Ultra Sun & Ultra Moon** | Alola (USUM) | 3DS | 2017 | 403 |
| **Let's Go, Pikachu! & Eevee!** | Kanto | Switch | 2018 | 153 |
| **Sword & Shield (+ DLC)** | Galar | Switch | 2019 | 584 |
| **Brilliant Diamond & Shining Pearl** | Sinnoh | Switch | 2021 | 210 |
| **Pokémon Legends: Arceus** | Hisui | Switch | 2022 | 242 |

---

## 🛠️ Tecnologias & Métodos Utilizados

| Camada | Tecnologia | Motivo / Método |
| :--- | :--- | :--- |
| **UI & Estado** | **React 18 + TypeScript** | Arquitetura modular com tipagem estrita e `React.memo` nos cartões para cliques instantâneos sem re-renders desnecessários. |
| **Build Tool** | **Vite 6** | Arranca em milissegundos e gera um bundle estático extremamente leve. |
| **Estilos** | **Tailwind CSS v4** | Design moderno, responsivo, glassmorphism sutil e suporte a dark/light mode sem CSS pesado. |
| **Ícones** | **Lucide React** | Ícones vetoriais limpos e consistentes. |
| **Pipeline de Dados** | **Node.js ESM (`scripts/fetch-data.mjs`)** | Extrai dados do **PokedexTracker API** e da **PokéAPI GraphQL v1beta2** num único snapshot JSON estático. |
| **Imagens** | **GitHub Raw CDN (PokéAPI Sprites)** | Sprites carregados com `loading="lazy"` e `decoding="async"` + fallback automático. |
| **Alojamento** | **Vercel** | Deploy automático a cada commit na branch `main` com `vercel.json` otimizado para SPA. |

### Arquitetura de Dados

```mermaid
flowchart LR
    PT["PokedexTracker API\n(FMota/my-pokedex)"] --> Script["scripts/fetch-data.mjs"]
    PA["PokéAPI GraphQL v1beta2\n(espécies, tipos, stats, dexes)"] --> Script
    Script --> Snap["src/data/pokedexSnapshot.json\n(snapshot estático rápido)"]
    Snap --> App["React App (Vite)"]
    App <--> LS["localStorage\n(capturas, shinies, notas, tema)"]
    App -. "Sincronizar / Backup JSON" .-> User["Utilizador"]
```

---

## 📁 Estrutura do Repositório

```text
Personal-Pok-dex/
├── public/
│   └── pokeball.svg             # Favicon e marca do cabeçalho
├── scripts/
│   └── fetch-data.mjs           # Script para atualizar o snapshot (PokedexTracker + PokéAPI)
├── src/
│   ├── components/
│   │   ├── BoxView.tsx          # Vista em Boxes de 30 Pokémon (estilo PC / HOME)
│   │   ├── DocsModal.tsx        # Documentação interativa dentro da própria app
│   │   ├── FilterBar.tsx        # Filtros por jogo, estado, geração, tipo e pesquisa
│   │   ├── Header.tsx           # Progresso geral, ações de sync/backup e tema
│   │   ├── PokemonCard.tsx      # Cartão memoizado para performance máxima
│   │   └── PokemonModal.tsx     # Detalhes, Base Stats, jogos, Shiny e notas pessoais
│   ├── data/
│   │   └── pokedexSnapshot.json # Snapshot real de @FMota + metadados da PokéAPI
│   ├── hooks/
│   │   └── usePokedexState.ts   # Estado persistente (localStorage), sync e import/export
│   ├── App.tsx                  # Orquestração principal e atalhos de teclado
│   ├── constants.ts             # Jogos, tipos (PT), gerações e helpers de sprites
│   ├── index.css                # Tailwind v4, fundo e animações
│   ├── main.tsx                 # Ponto de entrada React
│   └── types.ts                 # Definições TypeScript
├── index.html
├── package.json
├── tsconfig.json
├── vercel.json                  # Configuração de deploy estático na Vercel
└── vite.config.ts
```

---

## 🚀 Como Correr Localmente

### Pré-requisitos
- **Node.js** 18+ (recomendado 20/22/24)
- **npm**

### Passos

```bash
# 1. Instalar dependências
npm install

# 2. (Opcional) Atualizar o snapshot com os dados mais recentes do PokedexTracker e da PokéAPI
npm run fetch-data

# 3. Correr em modo desenvolvimento
npm run dev

# 4. Gerar build de produção (o mesmo que a Vercel executa)
npm run build
```

---

## 🔄 Como Atualizar o Snapshot a partir do PokedexTracker

Sempre que apanhares novos Pokémon no teu [PokedexTracker](https://pokedextracker.com/u/FMota/my-pokedex) e quiseres atualizar os dados base do repositório público:

1. Corre `npm run fetch-data` no terminal.
2. Faz commit e push do ficheiro atualizado `src/data/pokedexSnapshot.json`.
3. A **Vercel** faz automaticamente o novo deploy com o teu progresso atualizado!

---

<div align="center">

Feito para manter a minha Pokédex pessoal sempre organizada · Dados via [PokéAPI](https://pokeapi.co/) & [PokedexTracker](https://pokedextracker.com/u/FMota/my-pokedex)

</div>
