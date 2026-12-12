-- The SMRA Permanent Exam joins the shared subscription system (owner, 12 Dec 2026: "where does the exam subscription go? I don't see it
-- in the Master Review control app … I want it like the Master Review books"). Book id 'pex' (codes PEX-…): requests, receipts (optional),
-- plans (3 months · Annual · Lifetime), editing or cancelling a waiting request, link numbers for other devices, all exactly as the books,
-- in the same admin.
-- Every obs_* function that lists the books or picks the code prefix by book is re-created with 'pex' added, from its CURRENT definition
-- in the database (same method as 028). The book key is NOT made here: the Permanent Exam's question bank is already encrypted with its
-- own key, so the SMRA deploy workflow (ishrah.yml, tools/ishrah/exam_key_transport.py store-books) writes that key into obs_book_keys
-- ('pex'); it is never printed. Idempotent: a second run finds nothing to change.

do $$
declare r record; d text; n int := 0;
begin
  for r in
    select p.oid, pg_get_functiondef(p.oid) def
    from pg_proc p join pg_namespace s on s.oid = p.pronamespace
    where s.nspname = 'public' and p.proname like 'obs\_%' and p.prokind = 'f'
  loop
    d := r.def;
    d := replace(d, '(''obs'', ''ped'', ''srg'', ''med'')', '(''obs'', ''ped'', ''srg'', ''med'', ''pex'')');
    d := replace(d, 'when ''med'' then ''MMR-'' else', 'when ''med'' then ''MMR-'' when ''pex'' then ''PEX-'' else');
    if d <> r.def then
      execute d;
      n := n + 1;
    end if;
  end loop;
  raise notice 'functions updated for the Permanent Exam: %', n;
end $$;
