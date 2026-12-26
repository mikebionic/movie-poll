-- ============================================================================
-- MovieClub / КиноКлуб — Full Supabase Schema (PostgreSQL + RLS + Realtime)
-- Supports: Google OAuth, Anonymous Name Sign-In, Email Auth,
-- Bilingual Movie Metadata (EN first + RU), Director, External Ratings,
-- SmartScore Criteria, Watched Tracking, Collections & Live Realtime.
-- Safe to run multiple times (fully idempotent).
-- ============================================================================

create extension if not exists "uuid-ossp";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  avatar_color text not null default '#0A84FF',
  avatar_url text,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.profiles add column if not exists avatar_url text;
alter table public.profiles add column if not exists is_admin boolean not null default false;

-- Ensure initial owner muhammedjepbarov@gmail.com is marked as admin in profiles
update public.profiles p
set is_admin = true
from auth.users u
where p.id = u.id
  and lower(coalesce(u.email, '')) = 'muhammedjepbarov@gmail.com'
  and u.email_confirmed_at is not null
  and coalesce(u.is_anonymous, false) = false;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  resolved_name text;
  resolved_avatar text;
  bootstrap_admin boolean;
begin
  resolved_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'Guest'
  );

  resolved_avatar := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'avatar_url'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'picture'), '')
  );

  bootstrap_admin := (
    lower(coalesce(new.email, '')) = 'muhammedjepbarov@gmail.com'
    and new.email_confirmed_at is not null
    and coalesce(new.is_anonymous, false) = false
  );

  insert into public.profiles (id, display_name, avatar_color, avatar_url, is_admin)
  values (
    new.id,
    resolved_name,
    coalesce(nullif(new.raw_user_meta_data ->> 'avatar_color', ''), '#0A84FF'),
    resolved_avatar,
    bootstrap_admin
  )
  on conflict (id) do update
    set display_name = case
          when public.profiles.display_name = 'Guest' then excluded.display_name
          else public.profiles.display_name
        end,
        avatar_url = coalesce(excluded.avatar_url, public.profiles.avatar_url),
        is_admin = public.profiles.is_admin or excluded.is_admin;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create table if not exists public.categories (
  id uuid primary key default uuid_generate_v4(),
  name text not null unique,
  color text not null default '#0A84FF',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.criteria (
  id uuid primary key default uuid_generate_v4(),
  name text not null unique,
  weight integer not null check (weight >= 1 and weight <= 100),
  position integer not null default 0,
  created_at timestamptz not null default now()
);

insert into public.criteria (name, weight, position)
values
  ('Story & Plot', 35, 0),
  ('Atmosphere & Visuals', 25, 1),
  ('Acting & Cast', 20, 2),
  ('Impact & Rewatch', 20, 3)
on conflict (name) do nothing;

create table if not exists public.movies (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  title_ru text,
  original_title text,
  year integer,
  runtime_minutes integer,
  director text,
  external_rating text,
  external_rating_source text,
  imdb_id text,
  genres text[] not null default '{}',
  poster_url text,
  description text not null default '',
  description_ru text not null default '',
  external_url text,
  media_type text not null default 'movie' check (media_type in ('movie', 'series', 'episode')),
  note text,
  category_ids uuid[] not null default '{}',
  manual_order integer not null default 0,
  added_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- Safe column upgrades if table already existed
alter table public.movies add column if not exists title_ru text;
alter table public.movies add column if not exists runtime_minutes integer;
alter table public.movies add column if not exists director text;
alter table public.movies add column if not exists external_rating text;
alter table public.movies add column if not exists external_rating_source text;
alter table public.movies add column if not exists imdb_id text;
alter table public.movies add column if not exists genres text[] not null default '{}';
alter table public.movies add column if not exists description_ru text not null default '';

create index if not exists idx_movies_manual_order on public.movies (manual_order);
create index if not exists idx_movies_category_ids on public.movies using gin (category_ids);

create table if not exists public.ratings (
  id uuid primary key default uuid_generate_v4(),
  movie_id uuid not null references public.movies(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  scores jsonb not null default '{}'::jsonb,
  comment text not null default '',
  updated_at timestamptz not null default now(),
  unique (movie_id, user_id)
);

create index if not exists idx_ratings_movie_id on public.ratings (movie_id);

create table if not exists public.watched (
  id uuid primary key default uuid_generate_v4(),
  movie_id uuid not null references public.movies(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  watched_at timestamptz not null default now(),
  unique (movie_id, user_id)
);

create index if not exists idx_watched_movie_id on public.watched (movie_id);

create table if not exists public.collections (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  description text not null default '',
  movie_ids uuid[] not null default '{}',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.movie_connections (
  id uuid primary key default uuid_generate_v4(),
  source_movie_id uuid not null references public.movies(id) on delete cascade,
  target_movie_id uuid not null references public.movies(id) on delete cascade,
  strength integer not null default 75 check (strength >= 1 and strength <= 100),
  connection_type text not null default 'plot_motif',
  reason text not null default '',
  reason_ru text not null default '',
  source_kind text not null default 'wikidata',
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (source_movie_id, target_movie_id)
);

create index if not exists idx_movie_connections_source on public.movie_connections (source_movie_id);
create index if not exists idx_movie_connections_target on public.movie_connections (target_movie_id);

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.criteria enable row level security;
alter table public.movies enable row level security;
alter table public.ratings enable row level security;
alter table public.watched enable row level security;
alter table public.collections enable row level security;
alter table public.movie_connections enable row level security;

create or replace function public.is_cinema_admin()
returns boolean
language sql
stable
security definer
set search_path = public, auth
as $$
  select exists (
    select 1
    from auth.users u
    left join public.profiles p on p.id = u.id
    where u.id = auth.uid()
      and coalesce(u.is_anonymous, false) = false
      and (
        coalesce(p.is_admin, false) = true
        or (
          lower(coalesce(u.email, '')) = 'muhammedjepbarov@gmail.com'
          and u.email_confirmed_at is not null
        )
      )
  );
$$;

revoke all on function public.is_cinema_admin() from public;
grant execute on function public.is_cinema_admin() to authenticated;

-- Prevent non-admin API callers from self-promoting via profiles.is_admin
create or replace function public.protect_profile_admin_flag()
returns trigger
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  -- Allow trusted DB/service migrations (SQL Editor, triggers) where auth.uid() is null
  if auth.uid() is null then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if coalesce(new.is_admin, false) = true and not public.is_cinema_admin() then
      new.is_admin := false;
    end if;
    return new;
  end if;

  if tg_op = 'UPDATE' then
    if new.is_admin is distinct from old.is_admin and not public.is_cinema_admin() then
      raise exception 'Only admins can modify admin privileges'
        using errcode = '42501';
    end if;
    return new;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_protect_profile_admin_flag on public.profiles;
create trigger trg_protect_profile_admin_flag
  before insert or update on public.profiles
  for each row execute procedure public.protect_profile_admin_flag();

drop policy if exists "Profiles readable by authenticated" on public.profiles;
drop policy if exists "Profiles readable by everyone" on public.profiles;
create policy "Profiles readable by everyone"
  on public.profiles for select to anon, authenticated using (true);
drop policy if exists "Users insert own profile" on public.profiles;
create policy "Users insert own profile"
  on public.profiles for insert to authenticated with check (auth.uid() = id);
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile"
  on public.profiles for update to authenticated
  using (auth.uid() = id or public.is_cinema_admin())
  with check (auth.uid() = id or public.is_cinema_admin());

drop policy if exists "Categories readable by authenticated" on public.categories;
drop policy if exists "Categories readable by everyone" on public.categories;
create policy "Categories readable by everyone"
  on public.categories for select to anon, authenticated using (true);
drop policy if exists "Categories insertable by authenticated" on public.categories;
create policy "Categories insertable by authenticated"
  on public.categories for insert to authenticated with check (true);
drop policy if exists "Categories updatable by authenticated" on public.categories;
create policy "Categories updatable by authenticated"
  on public.categories for update to authenticated using (true);
drop policy if exists "Categories deletable by authenticated" on public.categories;
create policy "Categories deletable by authenticated"
  on public.categories for delete to authenticated using (true);

drop policy if exists "Criteria readable by authenticated" on public.criteria;
drop policy if exists "Criteria readable by everyone" on public.criteria;
create policy "Criteria readable by everyone"
  on public.criteria for select to anon, authenticated using (true);
drop policy if exists "Criteria manageable by authenticated" on public.criteria;
create policy "Criteria manageable by authenticated"
  on public.criteria for all to authenticated using (true) with check (true);

drop policy if exists "Movies readable by authenticated" on public.movies;
drop policy if exists "Movies readable by everyone" on public.movies;
create policy "Movies readable by everyone"
  on public.movies for select to anon, authenticated using (true);
drop policy if exists "Movies insertable by authenticated" on public.movies;
create policy "Movies insertable by authenticated"
  on public.movies for insert to authenticated with check (true);
drop policy if exists "Movies updatable by authenticated" on public.movies;
drop policy if exists "Movies updatable by admin only" on public.movies;
create policy "Movies updatable by admin only"
  on public.movies for update to authenticated
  using (public.is_cinema_admin())
  with check (public.is_cinema_admin());
drop policy if exists "Movies deletable by authenticated" on public.movies;
drop policy if exists "Movies deletable by admin only" on public.movies;
create policy "Movies deletable by admin only"
  on public.movies for delete to authenticated
  using (public.is_cinema_admin());

drop policy if exists "Ratings readable by authenticated" on public.ratings;
drop policy if exists "Ratings readable by everyone" on public.ratings;
create policy "Ratings readable by everyone"
  on public.ratings for select to anon, authenticated using (true);
drop policy if exists "Users insert own ratings" on public.ratings;
create policy "Users insert own ratings"
  on public.ratings for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Users update own ratings" on public.ratings;
create policy "Users update own ratings"
  on public.ratings for update to authenticated using (auth.uid() = user_id);
drop policy if exists "Users delete own ratings" on public.ratings;
create policy "Users delete own ratings"
  on public.ratings for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "Watched readable by authenticated" on public.watched;
drop policy if exists "Watched readable by everyone" on public.watched;
create policy "Watched readable by everyone"
  on public.watched for select to anon, authenticated using (true);
drop policy if exists "Users insert own watched" on public.watched;
create policy "Users insert own watched"
  on public.watched for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Users delete own watched" on public.watched;
create policy "Users delete own watched"
  on public.watched for delete to authenticated using (auth.uid() = user_id);

drop policy if exists "Collections readable by authenticated" on public.collections;
drop policy if exists "Collections readable by everyone" on public.collections;
create policy "Collections readable by everyone"
  on public.collections for select to anon, authenticated using (true);
drop policy if exists "Collections manageable by authenticated" on public.collections;
create policy "Collections manageable by authenticated"
  on public.collections for all to authenticated using (true) with check (true);

drop policy if exists "Connections readable by everyone" on public.movie_connections;
create policy "Connections readable by everyone"
  on public.movie_connections for select to anon, authenticated using (true);
drop policy if exists "Connections manageable by authenticated" on public.movie_connections;
create policy "Connections manageable by authenticated"
  on public.movie_connections for all to authenticated using (true) with check (true);

alter table public.movies replica identity full;
alter table public.ratings replica identity full;
alter table public.watched replica identity full;
alter table public.categories replica identity full;
alter table public.criteria replica identity full;
alter table public.collections replica identity full;
alter table public.movie_connections replica identity full;

do $$
declare
  tbl text;
begin
  foreach tbl in array array['profiles', 'categories', 'criteria', 'movies', 'ratings', 'watched', 'collections', 'movie_connections']
  loop
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = tbl
    ) then
      execute format('alter publication supabase_realtime add table public.%I', tbl);
    end if;
  end loop;
end $$;

grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.categories, public.criteria, public.movies, public.ratings, public.watched, public.collections, public.movie_connections to anon;
grant select, insert, update, delete on public.profiles, public.categories, public.criteria, public.movies, public.ratings, public.watched, public.collections, public.movie_connections to authenticated;


