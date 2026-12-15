create table public.demo_preferences (
  owner uuid primary key references auth.users(id) on delete cascade,
  currency text not null check (currency in ('GHS','NGN','KES'))
);
alter table public.demo_preferences enable row level security;
revoke all on public.demo_preferences from public, anon, authenticated;
grant select, insert, update on public.demo_preferences to authenticated;
create policy own_preferences on public.demo_preferences for all to authenticated
  using (owner = (select auth.uid())) with check (owner = (select auth.uid()));
