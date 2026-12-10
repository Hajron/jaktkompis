-- Steg 2.1: Jaktlogg med Row Level Security.
-- Kjøres i Supabase → SQL Editor. Trygt å kjøre på nytt (sletter tabellen først).

-- Rydder bort eksempelet og halvferdig versjon
drop table if exists notater;
drop table if exists logg;

-- DEL 2: Jaktlogg. Hver rad tilhører én bruker.
create table logg (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  tittel text not null check (char_length(tittel) between 2 and 80),
  tidspunkt timestamptz not null default now(),
  art text,
  felt boolean not null default false,
  antall int check (antall > 0),
  notat text check (char_length(notat) <= 1000),
  lat double precision,
  lng double precision,
  vaer jsonb,
  opprettet timestamptz not null default now()
);

-- RLS: alt er stengt til reglene under åpner det
alter table logg enable row level security;

create policy "Eier kan lese egne logginnlegg"
  on logg for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Eier kan opprette egne logginnlegg"
  on logg for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Eier kan endre egne logginnlegg"
  on logg for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Eier kan slette egne logginnlegg"
  on logg for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Gjør RLS-sjekken rask når tabellen vokser
create index on logg (user_id);
