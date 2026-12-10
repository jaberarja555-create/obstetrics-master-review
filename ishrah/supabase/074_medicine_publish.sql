-- Medicine Master Review record visible (owner, 10 Dec 2026: «why the Medicine card looks different from Obstetrics»): a new files row is
-- put under review by the library triggers, so the row added by 073 was not published and its card had no stars, likes, comments, share
-- or report. Same fix as 067 (HO Guide) and 068 (Permanent Exam). Safe to run again.
begin;

alter table public.files disable trigger ish_alerts;
update public.files
set status = 'published', published_at = now()
where id = '1392693e-4143-425b-a659-ad1de0eeb63b' and kind = 'master_review' and status is distinct from 'published';
alter table public.files enable trigger ish_alerts;

commit;
