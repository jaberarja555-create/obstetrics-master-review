-- Owner, 12 Dec 2026: «For all the apps: 15 for a month, 30 for 3 months, 50 for a year, 100 for life».
-- A one-month plan comes back beside the 3-month one. Its id is 'm1' (1 month); 'month' keeps meaning 3 months (migration 029),
-- so subscriptions and requests already saved as 'month' keep their 3-month meaning and label. Every obs_* function that lists the
-- plans or gives a plan its end date learns 'm1': the plan lists (requests, approval, give, add a book, change of type, merges,
-- the student's subscription lookups), the end dates (obs_grant, obs_admin_plan, obs_admin_add_book, obs_admin_merge2) and the
-- ranking used when two subscriptions are merged (obs_merge_core: life > year > 3 months > 1 month).
-- Runs again safely: a function that already names 'm1' is left as it is.
do $$
declare
  f record;
  def text;
  nd text;
  n int := 0;
begin
  for f in
    select p.oid, p.proname
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.proname like 'obs\_%'
  loop
    def := pg_get_functiondef(f.oid);
    if position('''m1''' in def) > 0 then continue; end if;
    nd := def;
    nd := replace(nd, '(''month'', ''year'', ''life'', ''device'')', '(''m1'', ''month'', ''year'', ''life'', ''device'')');
    nd := replace(nd, '(''month'', ''year'', ''life'')', '(''m1'', ''month'', ''year'', ''life'')');
    nd := replace(nd, 'when ''month'' then now() + interval ''3 months''',
                      'when ''m1'' then now() + interval ''1 month'' when ''month'' then now() + interval ''3 months''');
    nd := replace(nd, 'when p_plan = ''month'' then now() + interval ''3 months''',
                      'when p_plan = ''m1'' then now() + interval ''1 month'' when p_plan = ''month'' then now() + interval ''3 months''');
    nd := replace(nd, 'when ''month'' then greatest(coalesce(c.expires, now()), now()) + interval ''3 months''',
                      'when ''m1'' then greatest(coalesce(c.expires, now()), now()) + interval ''1 month'' when ''month'' then greatest(coalesce(c.expires, now()), now()) + interval ''3 months''');
    nd := replace(nd, 'when ''life'' then 3 when ''year'' then 2 when ''month'' then 1 else 0 end',
                      'when ''life'' then 4 when ''year'' then 3 when ''month'' then 2 when ''m1'' then 1 else 0 end');
    nd := replace(nd, 'case rk when 3 then ''life'' when 2 then ''year'' when 1 then ''month'' else b.plan end',
                      'case rk when 4 then ''life'' when 3 then ''year'' when 2 then ''month'' when 1 then ''m1'' else b.plan end');
    if nd <> def then
      execute nd;
      n := n + 1;
    end if;
  end loop;
  raise notice 'one-month plan: % functions updated', n;
end
$$;
