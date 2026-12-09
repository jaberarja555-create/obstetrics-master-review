-- Medicine Master Review joins the Master Review books (owner, 9 Dec 2026: «put it with the other books in the living and also in SMRA»).
-- One files row like the other books (063, 064, 066, 068), so its card has the same ratings, reactions, comments, sharing and reports.
-- Safe to run again.
begin;

alter table public.files disable trigger ish_alerts;
insert into public.files (id, title, kind, spec, cat, author, status)
values ('1392693e-4143-425b-a659-ad1de0eeb63b', 'Medicine Master Review', 'master_review', 'master-review', 'clinical', 'Dr. Arja · Dr. Alabass', 'published')
on conflict (id) do nothing;
alter table public.files enable trigger ish_alerts;

drop policy if exists master_review_catalogue_read on public.files;
create policy master_review_catalogue_read on public.files for select to anon, authenticated
  using (
    kind = 'master_review' and status = 'published'
    and id in (
      '3b3f6050-a5c1-450d-bf8c-4904dd066f5b',
      '0bda629d-0d58-49b2-a837-aeb13802d96c',
      'f3a4b512-3cb4-40f5-93e0-a1566552970b',
      'c9a994a8-e7c1-42a8-b61a-933ea9a30683',
      '4c00d0f9-ed8e-465e-ac56-37cafe1980bc',
      '1392693e-4143-425b-a659-ad1de0eeb63b'
    )
  );

commit;
