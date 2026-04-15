-- Esegui questo SQL nell'editor SQL di Supabase (nuovo progetto).

create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  token text not null unique,
  name text not null,
  infected boolean not null default false,
  infected_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists players_token_idx on public.players (token);

comment on table public.players is 'Giocatori evento infezione: token segreto lato client, stato infected.';
