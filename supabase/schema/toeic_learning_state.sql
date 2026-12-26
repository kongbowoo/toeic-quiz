create table public.toeic_learning_state (
  user_id uuid not null references auth.users(id) on delete cascade,
  state_key text not null check (state_key in ('toeic.records','toeic.wrong','toeic.history','toeic.words','toeic.words.quiz','toeic.progress.practice','toeic.progress.exam','toeic.progress.words')),
  payload jsonb not null check (octet_length(payload::text) <= 2097152),
  revision bigint not null default 1 check (revision > 0),
  primary key (user_id,state_key)
);
alter table public.toeic_learning_state enable row level security;
revoke all on public.toeic_learning_state from anon, authenticated, public;
grant select, insert, update on public.toeic_learning_state to authenticated;
create policy toeic_read_own on public.toeic_learning_state for select to authenticated using ((select auth.uid()) = user_id);
create policy toeic_insert_own on public.toeic_learning_state for insert to authenticated with check ((select auth.uid()) = user_id);
create policy toeic_update_own on public.toeic_learning_state for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
