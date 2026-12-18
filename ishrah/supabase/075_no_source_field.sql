-- Library uploads no longer ask for a source link or permission details (owner, 19 Dec 2026: «رابط المصدر، remove this part»).
-- The content origin and the rights declaration stay required; only the "source required" check is taken out of the upload guard and of
-- the two revision functions. The function bodies are rewritten in place from their current definitions, so nothing else changes.
do $$
declare
  f regprocedure; d text; n text; done int := 0;
begin
  for f in
    select p.oid::regprocedure from pg_proc p join pg_namespace s on s.oid = p.pronamespace
    where (s.nspname = 'ishrah_private' and p.proname = 'guard_library_upload_rights')
       or (s.nspname = 'ishrah_private' and p.proname = 'submit_library_revision')
       or (s.nspname = 'public' and p.proname = 'ish_submit_series_revision')
  loop
    d := pg_get_functiondef(f);
    n := replace(d, E'(new.rights_origin <> ''original'' and nullif(btrim(new.rights_source), '''') is null)\n    or ', '');
    n := replace(n, '(origin <> ''original'' and source is null) or ', '');
    if n <> d then execute n; done := done + 1; end if;
  end loop;
  raise notice 'source check removed from % function(s)', done;
end $$;
