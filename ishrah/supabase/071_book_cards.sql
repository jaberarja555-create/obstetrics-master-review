-- Book cards (owner, 29 Nov 2026: «all the books the same buttons: paid or free, pin, admin and edit»). The cards of the three Master Review
-- books, the HO Guide and the Permanent Exam now show the title, authors line and description of their files row, so the team's ✏️ edit
-- (ish_team_act 'edit') changes what students see. The stored authors lines become the short ones the cards already show; a value the team
-- has changed since is kept, so this file is safe to run again.
begin;

alter table public.files disable trigger ish_alerts;

update public.files set author = 'Dr. Arja · Dr. Alabass'
where id in ('3b3f6050-a5c1-450d-bf8c-4904dd066f5b', '0bda629d-0d58-49b2-a837-aeb13802d96c', 'f3a4b512-3cb4-40f5-93e0-a1566552970b')
  and author = 'Dr. Abdaljalil Abdalkareem Arja and Dr. Alabass Abdulrahman';

update public.files set author = 'Clinical guide · SMRA'
where id = 'c9a994a8-e7c1-42a8-b61a-933ea9a30683' and author = 'SMRA';

update public.files set author = 'Medical Council bank · SMRA'
where id = '4c00d0f9-ed8e-465e-ac56-37cafe1980bc' and author = 'SMRA';

alter table public.files enable trigger ish_alerts;

commit;
