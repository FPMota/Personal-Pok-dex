create table if not exists public.pokedex_state (
  user_id uuid primary key references auth.users (id) on delete cascade,
  caught_ids bigint[] not null default '{}',
  shiny_ids bigint[] not null default '{}',
  notes jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.pokedex_state enable row level security;
grant select, insert, update on public.pokedex_state to authenticated;

drop policy if exists "Users can read their own Pokédex state" on public.pokedex_state;
create policy "Users can read their own Pokédex state"
  on public.pokedex_state for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own Pokédex state" on public.pokedex_state;
create policy "Users can insert their own Pokédex state"
  on public.pokedex_state for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own Pokédex state" on public.pokedex_state;
create policy "Users can update their own Pokédex state"
  on public.pokedex_state for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
