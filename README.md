<div align="center">

<img src="./public/logo.svg" alt="Pokédex Uno Logo" width="84" height="84" />

# Pokédex Uno

**A minha Pokédex pessoal não-oficial, rápida e 100% independente — com todos os jogos da DS, 3DS e Switch, formas regionais separadas e linhas de evolução interativas.**

[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)

[![PokéAPI](https://img.shields.io/badge/Data-PokéAPI_GraphQL_v1beta2-3B82F6?style=flat-square)](https://pokeapi.co/)
[![Snapshot](https://img.shields.io/badge/Cartões-1081_(1025_espécies_%2B_56_formas_regionais)-10B981?style=flat-square)](./src/data/pokedexSnapshot.json)
[![Progresso Inicial](https://img.shields.io/badge/Capturados-195_%2F_1081-EF4444?style=flat-square)](./src/data/pokedexSnapshot.json)

</div>

---

## 🎯 Objetivo & Porquê deste Projeto

Jogo vários títulos da série Pokémon e queria ter a minha própria Pokédex num **site rápido, visual e totalmente meu**, sem depender de serviços externos.

Este repositório é público de propósito: funciona como **ferramenta pessoal de organização** da minha coleção e como documentação clara das tecnologias e decisões técnicas aplicadas.

### O que faz?
- **1.081 cartões independentes:** todas as **1.025 espécies** da National Dex + **56 formas regionais** (*Alola*, *Galar*, *Hisui* e *Paldea*) como cartões separados (por exemplo, **Growlithe** e **Growlithe (Hisui)** têm estado, sprite, tipos e stats próprios).
- **Todos os jogos da DS, 3DS e Switch:** filtros rápidos agrupados por consola.
- **Sincronização cloud obrigatória:** entra com Google ou email para guardar capturas, shinies e notas no Supabase e sincronizar alterações entre dispositivos. Mantém exportação e importação de backup JSON.
- **Vista limpa:** alterna rapidamente entre **Compacta** e **Grelha**.

---

## ✨ Funcionalidades Principais

- **Abertura instantânea (Zero Loading):** snapshot estático pré-gerado sem pedidos lentos ao abrir a página.
- **Filtros combináveis em tempo real:**
  - 🎮 **Consola / Jogo:** Nacional, DS, 3DS e Switch.
  - ✅ **Estado:** Todos, Capturados, Faltam e Shiny.
  - 🌍 **Geração:** Gen I (Kanto) até Gen IX (Paldea).
  - 🔥 **Tipo:** Todos os 18 tipos oficiais em português.
  - 🔎 **Pesquisa rápida:** por nome, forma regional (ex: `Hisui`, `Alola`) ou `#ID` (atalho `/`).
- **Modos de visualização:** `Compacta` e `Grelha`.
- **Modal de Detalhes:** artwork oficial, etiqueta da forma regional, tipos, jogos onde o Pokémon aparece, barras de *Base Stats*, toggle de Capturado / Shiny, **notas pessoais** e link para a Bulbapedia.
- **Indicador compacto de Shinies** no cabeçalho e alternância de **tema escuro/claro**.

## ☁️ Sincronização com Supabase

A Pokédex requer uma conta para abrir. O progresso é guardado no Supabase e as alterações são transmitidas em tempo real aos dispositivos ligados à mesma conta. Configura o Supabase:

1. Executa [`supabase/migrations/202612210001_pokedex_state.sql`](./supabase/migrations/202612210001_pokedex_state.sql) no SQL Editor do projeto Supabase.
2. Executa [`supabase/migrations/202612210002_enable_pokedex_realtime.sql`](./supabase/migrations/202612210002_enable_pokedex_realtime.sql) para receber alterações em tempo real noutros dispositivos.
3. Em **Authentication → Providers**, ativa Google e configura as credenciais OAuth do Google. No Google Cloud, usa `https://<project-ref>.supabase.co/auth/v1/callback` como redirect URI.
4. Em **Authentication → URL Configuration**, adiciona os URLs locais e de produção permitidos.
5. Copia `.env.example` para `.env.local` e preenche `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` (ou publishable key). Nunca uses a `service_role` key no frontend.
6. Adiciona as mesmas variáveis ao ambiente de produção do alojamento e volta a fazer deploy.

Sem estas variáveis, o login e o acesso à Pokédex ficam desativados até a sincronização cloud estar configurada.

---

## 🎮 Jogos Suportados (DS · 3DS · Switch)

| Consola | Jogo | Região | Ano | Espécies na Dex Regional |
| :---: | :--- | :--- | :---: | :---: |
| **DS** | **Diamond & Pearl** | Sinnoh | 2006 | 151 |
| **DS** | **Platinum** | Sinnoh (Ext.) | 2008 | 210 |
| **DS** | **HeartGold & SoulSilver** | Johto | 2009 | 256 |
| **DS** | **Black & White** | Unova | 2010 | 156 |
| **DS** | **Black 2 & White 2** | Unova (B2W2) | 2012 | 301 |
| **3DS** | **X & Y** | Kalos | 2013 | 457 |
| **3DS** | **Omega Ruby & Alpha Sapphire** | Hoenn | 2014 | 211 |
| **3DS** | **Sun & Moon** | Alola | 2016 | 302 |
| **3DS** | **Ultra Sun & Ultra Moon** | Alola (USUM) | 2017 | 403 |
| **Switch** | **Let's Go, Pikachu! & Eevee!** | Kanto | 2018 | 153 |
| **Switch** | **Sword & Shield (+ DLC)** | Galar | 2019 | 584 |
| **Switch** | **Brilliant Diamond & Shining Pearl** | Sinnoh | 2021 | 151 |
| **Switch** | **Legends: Arceus** | Hisui | 2022 | 242 |
| **Switch** | **Scarlet & Violet (+ DLC)** | Paldea | 2022 | 664 |

---

## 🛠️ Tecnologias & Métodos Utilizados

| Camada | Tecnologia | Motivo / Método |
| :--- | :--- | :--- |
| **UI & Estado** | **React 18 + TypeScript** | Componentes modulares, tipagem estrita e `React.memo` nos cartões para cliques instantâneos sem re-renders desnecessários. |
| **Build Tool** | **Vite 6** | Arranca em milissegundos e gera um bundle estático leve. |
| **Estilos** | **Tailwind CSS v4** | Layout responsivo, design moderno e suporte a dark/light mode com CSS mínimo. |
| **Ícones** | **Lucide React** | Iconografia vetorial leve e consistente. |
| **Pipeline de Dados** | **Node.js ESM (`scripts/fetch-data.mjs`)** | Consulta a **PokéAPI GraphQL v1beta2** e gera um snapshot JSON estático com espécies, formas regionais, stats e Pokédex regionais. |
| **Imagens** | **GitHub Raw CDN (PokéAPI Sprites)** | Sprites de alta qualidade carregados com `loading="lazy"`, `decoding="async"` e fallback automático. |
| **Persistência** | **Supabase + Backup JSON** | Progresso da conta sincronizado na cloud; localStorage mantém preferências e cache de sessão. |
| **Alojamento** | **Vercel** | Deploy contínuo a cada commit na branch `main` via `vercel.json`. |

### Arquitetura de Dados

```mermaid
flowchart LR
    PA["PokéAPI GraphQL v1beta2\n(espécies, formas regionais, stats, dexes DS/3DS/Switch)"] --> Script["scripts/fetch-data.mjs"]
    Script --> Snap["src/data/pokedexSnapshot.json\n(snapshot estático rápido)"]
    Snap --> App["React App (Vite)"]
    App <--> SB["Supabase\n(capturas, shinies, notas)"]
    App <--> LS["localStorage\n(preferências e cache)"]
    App <--> JSON["Exportar / Importar\nBackup JSON"]
```

---

## 📁 Estrutura do Repositório

```text
Personal-Pok-dex/
├── public/
│   └── pokeball.svg             # Favicon e ícone principal
├── scripts/
│   └── fetch-data.mjs           # Gera o snapshot com espécies, formas regionais e jogos DS/3DS/Switch
├── src/
│   ├── components/
│   │   ├── FilterBar.tsx        # Filtros por consola/jogo, estado, geração, tipo e pesquisa
│   │   ├── Header.tsx           # Progresso geral, badge de shinies, backup JSON e tema
│   │   ├── PokemonCard.tsx      # Cartão memoizado para performance máxima
│   │   └── PokemonModal.tsx     # Detalhes, Base Stats, forma regional, jogos e notas pessoais
│   ├── data/
│   │   └── pokedexSnapshot.json # Snapshot estático (1.081 cartões + 195 capturados iniciais)
│   ├── hooks/
│   │   └── usePokedexState.ts   # Estado persistente (localStorage) e import/export JSON
│   ├── App.tsx                  # Orquestração principal e atalhos de teclado
│   ├── constants.ts             # Jogos DS/3DS/Switch, tipos (PT), gerações e sprites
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

```bash
# 1. Instalar dependências
npm install

# 2. (Opcional) Atualizar o snapshot a partir da PokéAPI (preserva os capturados existentes)
npm run fetch-data

# 3. Correr em modo desenvolvimento
npm run dev

# 4. Gerar build de produção (o mesmo que a Vercel executa)
npm run build
```

---

## ⚖️ Aviso Legal & Créditos

**Pokédex Uno** é um projeto pessoal **não-oficial** e sem fins lucrativos. Não é afiliado, endossado, patrocinado ou aprovado pela **Nintendo**, **Creatures Inc.**, **Game Freak** ou **The Pokémon Company**. Pokémon e todos os nomes, personagens e marcas relacionados são propriedade dos seus respetivos detentores.

### Créditos & Fontes
- **Dados e Sprites:** [PokéAPI](https://pokeapi.co/) (GraphQL v1beta2 + PokéAPI Sprites CDN)
- **Referências externas:** [Pokémon Database](https://pokemondb.net/)
- **Ícones:** [Lucide Icons](https://lucide.dev/)
- **Stack:** [React](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Vite](https://vite.dev/), [Tailwind CSS](https://tailwindcss.com/) e [Vercel](https://vercel.com/)

---

<div align="center">

Pokédex Uno · Projeto não-oficial feito por fãs

</div>
