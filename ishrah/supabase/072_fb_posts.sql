-- اشرح لي · 072: posts like Facebook (owner, 3 Dec 2026: «I want also a feature in the app to be able to make a post like Facebook»).
-- A plain post (post_kind 'post') may now carry up to 10 pictures (images, each an https address of an uploaded picture; preview_image keeps
-- the first one for older screens) and, for a short text without pictures, a coloured background (bg = g1 … g8).
-- Other kinds of post never carry them. Safe to run again.

alter table public.posts add column if not exists images text[] not null default '{}';
alter table public.posts add column if not exists bg text;

alter table public.posts drop constraint if exists posts_images_check;
alter table public.posts add constraint posts_images_check check (cardinality(images) <= 10 and char_length(array_to_string(images, ' ')) <= 16000);
alter table public.posts drop constraint if exists posts_bg_check;
alter table public.posts add constraint posts_bg_check check (bg is null or bg in ('g1','g2','g3','g4','g5','g6','g7','g8'));

create or replace function ishrah_private.guard_post_media() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.post_kind is distinct from 'post' or new.room = 'qa' then
    new.images := '{}'; new.bg := null; return new;
  end if;
  new.images := coalesce(new.images, '{}');
  if exists (select 1 from unnest(new.images) u where u is null or u !~ '^https://' or char_length(u) > 1500) then
    raise exception 'post_invalid_image';
  end if;
  -- a coloured background is only for a short text without pictures
  if new.bg is not null and (cardinality(new.images) > 0 or char_length(coalesce(new.body, '')) > 200) then new.bg := null; end if;
  return new;
end $$;
revoke all on function ishrah_private.guard_post_media() from public, anon, authenticated;
drop trigger if exists ish_guard_post_media on public.posts;
create trigger ish_guard_post_media before insert or update of images, bg, post_kind, room, body on public.posts
  for each row execute function ishrah_private.guard_post_media();
