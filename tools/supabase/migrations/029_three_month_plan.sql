-- Owner, 10 Dec 2026: «الاشتراك مفروض يكون 3 شهور 15 الف، سنوي 50، مدى الحياة 100».
-- The shortest plan is now 3 months (15,000 SDG), then a year (50,000) and lifetime (100,000), in every book.
-- The plan keeps its id 'month' in the data (requests, subscriptions, the apps and the admin all use it), so nothing
-- else has to change: only its length. Every function that gives a 'month' plan its end date now adds 3 months
-- (approval / give / renew: obs_grant; change of type: obs_admin_plan; «Add a book»: obs_admin_add_book; merges:
-- obs_admin_merge2). In these four functions every '1 month' is the length of that plan. Subscriptions that already
-- have an end date keep it; the admin's «Extend +1 month» (obs_admin_expires) and the old-code functions are unchanged.
-- Runs again safely: a function that no longer contains '1 month' is left as it is.
do $$
declare
  f record;
  def text;
  nd text;
begin
  for f in
    select p.oid
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public'
       and p.proname in ('obs_grant', 'obs_admin_plan', 'obs_admin_add_book', 'obs_admin_merge2')
  loop
    def := pg_get_functiondef(f.oid);
    nd := replace(def, 'interval ''1 month''', 'interval ''3 months''');
    nd := replace(nd, '''1 mon''::interval', '''3 mons''::interval');
    if nd <> def then
      execute nd;
    end if;
  end loop;
end
$$;
