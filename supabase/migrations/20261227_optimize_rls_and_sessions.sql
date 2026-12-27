-- Covering indexes for all 8 foreign keys
create index if not exists idx_check_ins_club_id on public.check_ins (club_id);
create index if not exists idx_check_ins_user_id on public.check_ins (user_id);
create index if not exists idx_club_members_user_id on public.club_members (user_id);
create index if not exists idx_clubs_created_by on public.clubs (created_by);
create index if not exists idx_match_players_match_id on public.match_players (match_id);
create index if not exists idx_match_players_user_id on public.match_players (user_id);
create index if not exists idx_matches_club_id on public.matches (club_id);
create index if not exists idx_matches_scorer_user_id on public.matches (scorer_user_id);

-- Fix auth_rls_initplan & multiple_permissive_policies
drop policy if exists "Users manage own profile" on public.profiles;
create policy "Users insert own profile" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "Users update own profile" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "Users delete own profile" on public.profiles for delete to authenticated using ((select auth.uid()) = id);

drop policy if exists "Authenticated users create clubs" on public.clubs;
create policy "Authenticated users create clubs" on public.clubs for insert to authenticated with check ((select auth.uid()) = created_by);

drop policy if exists "Users join clubs" on public.club_members;
create policy "Users join clubs" on public.club_members for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage own check-ins" on public.check_ins;
create policy "Users insert own check-ins" on public.check_ins for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users update own check-ins" on public.check_ins for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users delete own check-ins" on public.check_ins for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "Authenticated users create matches" on public.matches;
create policy "Authenticated users create matches" on public.matches for insert to authenticated with check ((select auth.uid()) = scorer_user_id);

drop policy if exists "Scorer updates match" on public.matches;
create policy "Scorer updates match" on public.matches for update to authenticated using ((select auth.uid()) = scorer_user_id);

drop policy if exists "Authenticated users manage bet ledgers" on public.bet_ledgers;
create policy "Authenticated users insert bet ledgers" on public.bet_ledgers for insert to authenticated with check (true);
create policy "Authenticated users update bet ledgers" on public.bet_ledgers for update to authenticated using (true) with check (true);

-- Club Sessions & RSVPs (PRD §2 & §3)
create table if not exists public.club_sessions (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs(id) on delete cascade,
  title text not null,
  court_name text not null,
  starts_at timestamptz not null,
  max_players integer not null default 16,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists idx_club_sessions_club_id on public.club_sessions (club_id);
create index if not exists idx_club_sessions_created_by on public.club_sessions (created_by);

create table if not exists public.session_rsvps (
  session_id uuid not null references public.club_sessions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'going' check (status in ('going', 'waitlist', 'cancelled')),
  created_at timestamptz not null default now(),
  primary key (session_id, user_id)
);
create index if not exists idx_session_rsvps_user_id on public.session_rsvps (user_id);

alter table public.club_sessions enable row level security;
alter table public.session_rsvps enable row level security;

create policy "Sessions readable by authenticated" on public.club_sessions for select to authenticated using (true);
create policy "Authenticated create sessions" on public.club_sessions for insert to authenticated with check ((select auth.uid()) = created_by);

create policy "RSVPs readable by authenticated" on public.session_rsvps for select to authenticated using (true);
create policy "Users insert own rsvp" on public.session_rsvps for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users update own rsvp" on public.session_rsvps for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users delete own rsvp" on public.session_rsvps for delete to authenticated using ((select auth.uid()) = user_id);

-- Atomic match completion & stakes/rating update RPC
create or replace function public.complete_match_and_award_points(
  p_match_id uuid,
  p_score_a integer,
  p_score_b integer,
  p_bonus_points integer default 0
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_scorer uuid;
  v_won boolean;
begin
  select scorer_user_id into v_scorer from public.matches where id = p_match_id;
  if v_scorer is null or v_scorer <> (select auth.uid()) then
    raise exception 'Only the assigned scorer can complete this match';
  end if;

  v_won := p_score_a > p_score_b;

  update public.matches
  set team_a_score = p_score_a,
      team_b_score = p_score_b,
      status = 'completed',
      updated_at = now()
  where id = p_match_id;

  update public.profiles
  set stakes_points = stakes_points + case when v_won then greatest(0, p_bonus_points) else 0 end,
      internal_rating = greatest(2.00, least(6.00, internal_rating + case when v_won then 0.03 else -0.02 end)),
      updated_at = now()
  where id = v_scorer;
end;
$$;
