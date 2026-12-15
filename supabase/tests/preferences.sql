-- Run with psql -v ON_ERROR_STOP=1 -f supabase/tests/preferences.sql
-- against a migrated sandbox. This checks metadata, not user sessions.
begin read only;
do $$
declare
  prefs regclass := 'public.demo_preferences'::regclass;
  action text;
begin
  if not (select relrowsecurity from pg_class where oid = prefs) then
    raise exception 'Expected row security on demo_preferences';
  end if;
  foreach action in array array['SELECT', 'INSERT', 'UPDATE', 'DELETE'] loop
    if has_table_privilege('anon', prefs, action) then
      raise exception 'Unexpected anonymous % grant', action;
    end if;
    if has_table_privilege('authenticated', prefs, action) <> (action <> 'DELETE') then
      raise exception 'Unexpected signed-in % grant', action;
    end if;
  end loop;
  if not exists (
    select 1 from pg_policies where schemaname = 'public'
      and tablename = 'demo_preferences' and policyname = 'own_preferences'
      and cmd = 'ALL' and qual is not null and with_check is not null
  ) then
    raise exception 'Missing owner policy or write check';
  end if;
end $$;
rollback;
