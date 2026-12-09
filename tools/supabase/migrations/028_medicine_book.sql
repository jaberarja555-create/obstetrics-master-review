-- Medicine Master Review joins the shared subscription system (owner, 9 Dec 2026: "put it with the other books", paid like the others).
-- Book id 'med' (codes MMR-…). Its key is made here, on the server, never printed; the workflow shows only its SHA-256 (public: the app
-- keeps it as access.key_hash to check a key it receives).
-- Every obs_* function that lists the books ('obs', 'ped', 'srg') or picks the code prefix by book is re-created with Medicine added, from
-- its CURRENT definition in the database (so later edits of those functions are kept). Idempotent: a second run finds nothing to change.

insert into obs_book_keys(book, k)
  values ('med', encode(uuid_send(gen_random_uuid()), 'hex') || encode(uuid_send(gen_random_uuid()), 'hex'))
  on conflict (book) do nothing;

do $$
declare r record; d text; n int := 0;
begin
  for r in
    select p.oid, pg_get_functiondef(p.oid) def
    from pg_proc p join pg_namespace s on s.oid = p.pronamespace
    where s.nspname = 'public' and p.proname like 'obs\_%' and p.prokind = 'f'
  loop
    d := r.def;
    d := replace(d, '(''obs'', ''ped'', ''srg'')', '(''obs'', ''ped'', ''srg'', ''med'')');
    d := replace(d, 'when ''srg'' then ''SMR-'' else', 'when ''srg'' then ''SMR-'' when ''med'' then ''MMR-'' else');
    if d <> r.def then
      execute d;
      n := n + 1;
    end if;
  end loop;
  raise notice 'functions updated for Medicine: %', n;
end $$;
