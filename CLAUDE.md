# Obstetrics Master Review (4th edition, 2026)

Student book + PWA for Shendi University students by Dr. Abdaljalil Abdalkareem Arja and Dr. Alabass Abdulrahman.
Sold on Cloudflare Pages; activation codes in Supabase (project `kgdmjeffeq…`, shared with Dr. Arja Master Note).
Sister apps: Surgery Master Review (`surgery-rapid-review`) and Pediatrics: features made there are ported here.

## Owner rules
- Never cut content. Formal academic textbook English for first-time students; no "senior", no "Sudan note"; no gimmicks.
- Doubtful numbers: Edition 3 → Sudan guidelines → owner's resources → WHO/RCOG.
- Minimal colour: one colour per chapter on headings and thin lines; text black. Special boxes: only the title tag is
  coloured (Clinical scenario red, Clinical picture green, Distinguishing features purple, Hospital protocol blue, caution orange).
- Pictures small, beside their text, numbered "Figure x.y.z" with a sentence caption; no big empty spaces.
- After every change: `python3 build.py` (key needed locally only for checking), check on a 390 px phone screen, commit and
  push to `main`: GitHub Actions (.github/workflows/deploy.yml) builds with the OBS_KEY secret and deploys to the existing
  Cloudflare Pages project `obstetrics-master-review` (https://obstetrics-master-review.pages.dev, same address). First automatic deploy: 5 Nov 2026. No zip files any more. Then republish the review copy.

## Layout of this repo (recovered 5 Nov 2026 after the old work folder was lost)
- `content/pages/NNN_<file>.html`: every book page as finished HTML (`<section class="page mz cN" id="pNNN" data-file=…>`).
  File order = page order. Page numbers are written inside each page (`id`, header `<b>NNN</b>`); if pages are added or
  removed, renumber (tools to be written when needed).
- `content/meta.json` (pages, topics, chapters), `decks.json` (flashcards), `qbank.json`, `audio.json` (lecture segments).
- `content/access.json`: free-trial topic ids (first topic of each chapter).
- `src/shell.html`: the whole app (CSS + JS + sale UI) with placeholders {{PAGES}} {{META}} {{DECKS}} {{QBANK}} {{AUDIO}} {{OBS_INFO}}.
  App features are edited here.
- `site_static/`: licence.js (Supabase activation + sync, `window.__obsSync`), sbmini.js, licence-config.js (price, WhatsApp),
  admin.html (code control page), sw.js (offline cache; version and image list rewritten by build), manifest, icon.
- `assets/`: img/, audio/, fonts/.
- Emblem (owner, Nov 2026): the round OBSTETRICS MASTER REVIEW seal cut out as `assets/img/logo.webp`; icons `site_static/icon.png` 512, `icon-192.png`, `apple-touch-icon.png`. Used in the top bar (`.blogo`, hidden in the reader), front-matter banners (`.toc-h::after`, `.au-ban::after`), Rapid Review banner (`.rrlogo`), beside STUDENT MASTER | NOTE SERIES on Home and the Reviewers page (`.smseal`) and the subscription sheet (`.sublogo`), as in Surgery.
- **Every new app feature must be added to the how-to pages** (005_a00c_howto1 / 006_a00d_howto2, owner Nov 2026), in the same Arabic style, keeping both pages fitted.
- **Reader tools from Surgery (6 Nov 2026):** pressure/speed pen drawn as smooth outlines (hold still = straight line, 7 colours, 6 sizes), stylus mode with palm rejection (`orr-styl`), pinch-zoom while drawing, marker in the highlighter colours with 4 sizes (also «ماركر حر» in the highlighter panel), highlighter 6 colours + full/lower-half style + scroll guard, pictures on pages (pen tool صورة; IndexedDB `orr-img`, local to the device: Supabase has no picture store, `imgUpload` is off), text boxes dragged with a finger, blank pages in 3 kinds and 3 colours added in place (`upgRebuild`, no reload). Code copied from surgery-rapid-review/src/app.js with st→sp, stj→spj.
- Reader: tap the page-number pill to type a page and jump there (`.pnum.ed`); full-page reading hides the bars on scroll down, a tap brings them back.
- **Page fit (owner, Nov 2026, as in Surgery):** no congested pages, no big gaps. `tools/paginate.py` re-plans each topic: sections are cut into
  atoms (whole boxes; inside a titled section: paragraphs, lists, boxes, rows of long tables with the header repeated; never after a float or
  sub-heading, pieces ≥ 70 px), laid on the fewest pages that keep `KEEP` (45) px free at the foot, then shared as evenly as possible; it adds
  or removes topic pages (`grow_topics.py`, `delete_page.py`) and rewrites the contents page (`fix_contents.py`). Run after content changes:
  `python3 build.py && python3 tools/measure_blocks.py && KEEP=45 python3 tools/paginate.py --apply && python3 build.py`.
  At run time `fillPage` (shell.html) spends the spare room inside the boxes (`--ft` 0–3.2: padding, line spacing, table rows; text +≤8 %), then shares what is left between the boxes (`--fgap`, ≤ 44 px each), leaving ≥ 50 px; it re-runs on scroll for pages near the view and after the fonts load (owner, 6 Nov 2026: no packed boxes with an empty bottom).
  Inter is shipped in `assets/fonts` so every phone lays the pages out as planned. `tools/measure_free.py` → build/free.json (free px per page).
- **Chapter covers (owner, Nov 2026, as in Surgery):** `tools/chapter_covers.py` adds a cover page (`k<n>_cover`, free in the trial, no definition marks)
  before each chapter and rewrites them with the current page numbers (re-run after pages move): navy band with the emblem and book title,
  Chapter N, title in the chapter colour, the owner's picture `assets/img/chcover_<n>.jpg` (cropped from his mock-ups to the picture only;
  chapters 1–5 done, 6–7 still use their contents banner until he sends pictures), and "In this chapter" with topic pages (two columns when > 5).
  Contents chapter bands start at the cover.
- `build.py` → `build/site/` (deploy: free pages, lock placeholders, `content.bin` = AES-GCM(gzip JSON of locked pages,
  decks, whole qbank)) and `build/review/index.html` (whole book open; publish as the review artifact).

- **Ported from the Pediatrics book (owner, 6 Nov 2026):** subscription texts in clear Arabic (licence.js sheet «الاشتراك في الكتاب» with
  «طريقة الاشتراك» numbered steps, Bankak 4674587 سعاد عبدالكريم from licence-config.js, gold «تفعيل»; locked page «هذه الصفحة للمشتركين» +
  gold «اضغط هنا للاشتراك» in build.py; trial bars on Home, Cards, Questions, Search); flashcards: Today / All, chapter bar (`orr-fcch`,
  short names FCSHORT, colours FCCOL), chosen chapter's topics + «All of chapter N» (`ch:N`); day / eye / night looks for Cards and Questions
  from the top-bar colour button (`orr-smode`, .sday/.seye). Questions screen (owner, 6 Nov 2026) is now the Surgery/Pediatrics test builder: four numbered steps (Tutor/Timed · Unused/Incorrect/Marked/All ·
  chapters with short names and colours, heading selects all · 10/20/40/All + slider), sticky gold Start bar, test with mark/palette/timer, results ring
  by chapter, previous tests. Each EMQ item is its own question (id `<emq id>#<k>`). Records in `orr-qb` {n,c,w,a,m} (synced as `qb`), tests
  `orr-qbtests` (synced as `qbt`), current test `orr-qbcur`, settings `orr-qbset`.
- **Flashcard look (owner, 6 Nov 2026):** question side navy-purple gradient with gold text (like the Home daily card), answer side cream with a gold edge;
  question 24 px, answer 21 px; day/eye looks: white or cream card with a gold top band (CSS at the end of the main style block).

## Trial (owner, 6 Nov 2026, as in Surgery and Pediatrics)
On opening, a device that is not activated gets a chooser (licence.js `openChoose`): «النسخة التجريبية لمدة ساعة كاملة» · «الاشتراك في النسخة المدفوعة» ·
«عندي كود تفعيل» · «متابعة بالنسخة المجانية». The trial opens the whole book for `trial_hours` (licence-config.js, 1). The key comes from the site's own Cloudflare Pages Function
`functions/trial.js` (POST /trial; reads the Pages secret OBS_KEY, which the deploy workflow sets from the GitHub secret each deploy), so no
Supabase step is needed; Supabase RPC `obs_trial` (tools/supabase/obs_trial.sql, optional) is only a fallback. The trial key is kept in `orr-tk` (never `orr-k`), dropped when the time ends; free first topics stay open. Price 15,000 SDG.

## Change of device by the student (owner, 6 Nov 2026, as in Surgery and Pediatrics)
An activated device shows a Home card «أنت مشترك · … · إدارة الجهاز» (licence.js `myDevice`) → subscription sheet → «إزالة الكود من هذا
الجهاز» (tap twice; syncs first via `window.__obsSyncNow`) → Supabase RPC `obs_release(p_dev)` clears the device from its code, then the
device locks. The RPC is in tools/supabase/migrations/001_obs_release.sql (the owner ran it by hand on 7 Nov 2026).

## Supabase changes from the repository (owner, 7 Nov 2026: no manual SQL steps)
`.github/workflows/supabase.yml` applies every new file in `tools/supabase/migrations/` (name order, once each, recorded in table
`obs_migrations`) on push, using the GitHub secret `SUPABASE_DB_URL` (Session-pooler connection string). `gh workflow run Supabase -f mode=inspect`
prints the obs_* columns and function definitions to the run log (read with `gh api .../actions/runs/<id>/logs`). The repository is PUBLIC:
never print rows, keys or student data in a workflow. New database changes = a new numbered migration file (write it idempotently:
`create or replace`, `if not exists`).

## Devices per code (owner, 7 Nov 2026, as in Surgery and Pediatrics)
Migration 002: `obs_codes.maxdev` (1–10, default 2 = old behaviour: one phone slot + one computer slot); devices beyond the two slots
are rows in `obs_devices`; `obs_code_of(dev)` finds a device's code (slot or extra) for check / sync / release. Admin page: «Devices» selector
per code (`obs_admin_maxdev`), extra devices listed via `obs_admin_extra`; Reset/Free also clear `obs_devices`. «Student notes» button (migration 003, `obs_admin_notes`): the notes a student wrote on highlights, newest first.

## The licence key (secret)
content.bin must be encrypted with the SAME key Supabase gives activated devices (table `obs_secret`, column `k`,
returned by RPC `obs_activate`). It is NOT in this repo. build.py reads `$OBS_KEY` or `$OBS_KEY_FILE`
(default `../secret/licence_key.txt`). If it is lost, the owner can read it in Supabase SQL editor: `select k from obs_secret;`.
Never commit it, never put it in an artifact.

## localStorage keys
Prefix `orr-` (highlights orr-hl2, ink orr-ink, progress orr-prog, zoom orr-zoom2, cards orr-known2 / orr-daily / orr-streak,
activation orr-k / orr-kc). Sync via Supabase RPCs obs_sync_get / obs_sync_put (obs-sync-setup.sql).
- **Rapid Review (owner, Nov 2026):** two columns of topic cards in the chapter colour (number badge + title once per topic,
  no repeated titles; a topic that runs on into the next column continues with no title), a picture band at the start of each
  chapter (`.rrc`, chapter cover picture). Re-flow after RR content changes: `mkdir -p build/rr && python3 tools/rapid_review/extract.py`,
  write build/rr/chapters.json ({n: {name, img}} from meta chapters, chcover if present), `python3 build.py && node tools/rapid_review/layout.js && python3 tools/rapid_review/write.py`.
- **Rapid Review = exam recap cards (owner, 7 Nov 2026, as in Pediatrics and Surgery):** one whole card per topic from
  `content/rr/<topic id>.json` ({"sc": [3 exam scenarios "picture → **answer**"], "f": [[label, html], ...], "trap": html}); OSCE topics use station
  labels. Flow: `python3 build.py && python3 tools/rapid_review/cards.py && node tools/rapid_review/cards.js` (whole cards, chapter band kept with
  its first card, spare height spread between the cards `--vj` and inside them `--rqx`, KEEP 25 px) → match the number of `x9` pages
  (`grow_topics.py x9` / `delete_page.py`) → `python3 tools/rapid_review/write.py`, relabel meta "Rapid review · i/N", build. The older
  two-column flow below (extract.py, layout.js, rr_keynums.json) is no longer used.
- **Obstetric drugs section (owner, 7 Nov 2026: "organise it better"):** the source is `content/drugs.json` (intro, 6 groups of drugs with
  [name, main use, how it works, dose, side effects, cautions], and the reference parts `trimester`, `safe`, `bf` (breastfeeding), `ci` (avoid in pregnancy,
  by category), written as cards with Give/Avoid or Safe/Avoid lists and every abbreviation in full (owner, 7 Nov 2026: the old tables were congested)). Each drug is one whole card (`.dk`) under a coloured group band (`.dgb`); no table is split and no "(cont.)" titles.
  Every group starts on its own page and ends on its own pages (owner: no one or two cards spilling over); `tools/drugs_layout.js` packs a group
  tighter (`.dcmp`) when that saves a page and shares its cards evenly over its pages.
  Edit the JSON, then `python3 tools/drugs.py && python3 build.py && node tools/drugs_layout.js && python3 tools/drugs_write.py && python3 build.py`
  (drugs_write adds/removes `y` pages to match and relabels them). The section opens with the owner's cover `assets/img/drcover.jpg`
  (page `y00_drcover`, open in the trial like `x900_rrcover`); build.py locks every `y<digit>` page (y10+ too).
- **Key numbers live in the Rapid Review (owner, 6 Nov 2026):** topic pages have NO Key numbers box any more; every number
  is written in the text where it belongs (checked and added Nov 2026), and each topic's card in the Rapid Review ends with a
  "Key numbers" part (`.rvsub` + `.frow.kn`, value on the right). Source of those rows: `content/rr_keynums.json` (topic no →
  [value html, label html]); edit it there, then re-run the Rapid Review flow below (extract reads the cards' clue rows from the
  RR pages and the numbers from this file; `layout.js` writes `build/rr/pages.json`; add/remove `x9` pages with
  `grow_topics.py x9` / `delete_page.py` to match, then `write.py`; relabel meta "Rapid review · i/N").
- **No repeated points in the Rapid Review (owner, 6 Nov 2026):** a Key number that repeats a clue row of its topic (same number, same thing), another
  Key number, or a row of an earlier topic in the same chapter was removed from `content/rr_keynums.json` (1183 → 876 rows; RR 31 → 26 pages).
  When adding Key numbers, do not restate what the clue rows already give.
- **No repeated titles (owner, 6 Nov 2026):** a section that runs on to the next page continues WITHOUT its title (no slim title,
  no "continued"); tools/cont_titles.py now removes any. To avoid small stubs, a section is divided only when it is big
  (`SPLITMIN` 320 px) and into fair parts (each ≥ `SPLITFR` 30 %); where that would leave big gaps a looser setting is used
  per topic (220/.22 or 0/0). Before re-planning, `python3 tools/merge_pieces.py <topic keys>` gathers split pieces back together.
  Untitled ("bare") boxes with long tables (also `table.osce`) may now be divided by rows.
- paginate.py never leaves a sub-topic title (`h2.mzsub`) at the foot of a page with less than `SUBMIN` (140) px under it;
  `tools/merge_pieces.py` joins two pieces of one section that land on the same page.

## Handover between the owner's two Claude accounts (Nov 6 2026)
Work continues on `main` from either account: `git pull` first, read this file and `git log --oneline -15`, push to `main`
(GitHub Actions builds with the OBS_KEY secret and deploys). The licence key is only in GitHub secrets / Supabase, never in a session file.
Last work: features ported from the Pediatrics book (see "Ported from the Pediatrics book"). Next: chapter covers 6–7 when the owner sends pictures.

## Less AI look (owner, 7 Nov 2026: students distrust a book that looks AI-made)
- New cover `assets/img/cover4.jpg` (shown as cover5.jpg: trimmed and resized to the page shape 816×1152, fills page 1 with no blurred edges) (owner's navy/gold design). The app now follows the cover: every purple of the app shell was shifted to the
  cover's navy hue (same lightness), gold kept; chapter colours unchanged (chapter 2 keeps its purple), "Distinguishing features" box stays purple.
- **SMRA emblem in the book (owner, 29 Nov 2026: «I see the old logo on pages such as the authors… change it in the app too»):** the round OB
  seal `logo3.webp` is replaced by the SMRA emblem `assets/img/smra-mark.webp` (from ishrah/img/mr) on the front-matter banners (`.toc-h::after`,
  `.au-ban::after`), the Reviewers line, the chapter covers and the Rapid Review cover/band (pages + tools/chapter_covers.py, tools/poster_pages.py,
  `img.cvseal/.smseal/.blogo/.rrlogo{object-fit:contain}`). The app icons and v2_logo are unchanged.
- New flat seal `assets/img/logo3.webp` (navy disc, gold rings, OBSTETRICS / OB / 4TH EDITION / MASTER REVIEW in Inter, drawn as SVG, no AI art);
  icons in site_static rebuilt from it. logo2.webp is no longer used.
- Chapter covers (tools/chapter_covers.py): the owner's new still-life picture `assets/img/chcov<n>.jpg` when it exists (header band with garbled AI text cut off), otherwise a typographic panel with the big outlined chapter number (`.cvart`). All 7 chapter covers done (picture box follows the picture shape, max 420 px high); chapter 7 uses the Home OSCE banner picture (ban7, owner), its teal left fade cut off, shown from the top.
- Rapid Review and Drugs covers (pages x900_rrcover, y00_drcover; tools/poster_pages.py) are pages in the chapter-cover style (class `chcov cx`, chapter or drug-group list) with the picture from the owner's posters (assets/img/rrpic.jpg, drpic.jpg: AI bands, icons and old seal cut away, purple recoloured to navy);
  termify skips x900/y00. Home chapter banners and Contents bands keep their photos (owner); RR chapter bands show no picture. Owner will send new chapter cover pictures (chcov<n>.jpg) for chapters 2–7. Next: review AI-looking pictures inside the book with the owner.
- Contents side panel (owner, 7 Nov 2026): "Book cover" row at the top (p 1) and a "Chapter cover" row first in every chapter (`kCov(n)` finds the
  k<n>_cover page); chapter page ranges start at the cover.
- Plain words in the whole book (owner, 7 Nov 2026): no hard everyday English (also copes, jittery, oozing, boggy, doughy, plateaus, commoner, undelivered…) (corridor, vagueness, giggling, voided, snugly, spoilt, curdy,
  boggy, gaping, torrential, look-alikes, prerequisites…) and no religious phrases ("it is God's will"); medical terms stay.
- About this edition (owner, 7 Nov 2026, as in Surgery): page 3 `a00b1_about` after About the authors (inserted with tools/insert_page.py; every
  later page moved up one). English title, Arabic text (Noto Sans Arabic): this edition, disclaimer, copyright (full width), thanks.
  tools/poster_pages.py finds the RR/drugs cover files by name.

## App redesign (owner, 10 Nov 2026) — branch `redesign`, NOT yet on `main`
The owner is turning the book into an app (brief: lavender theme, five destinations, each feature opens only its own place).
- Work on branch `redesign`; `.github/workflows/preview.yml` deploys every push to https://redesign.obstetrics-master-review.pages.dev
  (preview; the live book on `main` is untouched until the owner approves the whole redesign, then merge).
- Code: `src/v2.css`, `src/v2.html` (parts `<!--TOP--> <!--VIEWS--> <!--NAV-->`), `src/v2.js`, laid over `src/shell.html` by build.py `v2()`
  (v2.js runs at the end of the boot closure and replaces `show`, `goIdx`, `currentPage`). Old Home and old tabs stay in the DOM, hidden.
- Tokens `--bg --sf --tx --sub --pri --pon --sel --bd --deep`; mode `orr-mode` (day|night|auto) → `html[data-theme]`, colour `orr-pal`
  (lav, navy, green, orange, red, mono) → `html[data-pal]`; the old variables (--paper, --card, --rose…) are mapped to them.
- Reader scope: `grp(i)` (topic, rr, dr, chapter cover, cover, front matter); only the pages of one group are shown.
- New keys: orr-name, orr-photo, orr-bm (bookmarks, synced as `bm` since 11 Nov 2026), orr-lastact, orr-nread, orr-nseen, orr-pseg.
- Pictures: assets/img/v2_consult.jpg and v2_fetus.jpg are the owner's full pictures (10 Nov 2026; the tall baby picture fills the PC sidebar); v2_cover.jpg is still cut from his mock-up (low resolution); logo v2_logo.webp
  recoloured from his burgundy logo. Replace when he sends the originals.
- Stage 1 done: shell, header, navigation, Home, Chapters + chapter page, Practice hub, Resources hub, Settings, Profile, Notifications
  (events of this device), Saved, look settings. Still old inside: flashcards, question bank, search, lectures (audio), subscription sheet.
- Real totals differ from the mock-ups: 1,634 flashcards and 749 questions (OBS_INFO.tot), not 219 / 110.
- Phone Home fits one screen (owner, 10 Nov 2026): compact sizes under 760 px, spare height goes to the reading card; a tighter tier under 640 px high.
- Video lectures (owner, 10 Nov 2026): `v2lect` shows a "قريبًا" card for every topic with a picture (OBS_INFO.timg: the topic's first figure,
  else `chcov<n>.jpg`); the owner will upload videos later.
- **Subscription without codes (owner, 10 Nov 2026).** Migration 004 (applied; also on `main`): `obs_codes.expires` + `plan`, tables `obs_requests`,
  `obs_receipts` (receipt as base64, owner only), `obs_seen` (devices that opened the app). App RPCs `obs_request_submit`, `obs_request_status`
  (also records the device); owner RPCs `obs_admin_requests`, `obs_admin_receipt`, `obs_admin_decide` (approve → `obs_grant` makes or RENEWS the
  device's code, so synced notes stay), `obs_admin_grant(user number, name, phone, plan)` = subscription with no receipt, `obs_admin_expires`.
  `obs_check` answers `expired` for an ended plan and returns exp / plan / name. Old codes have expires = null and keep working.
  App: `v2sub` (trial, free, plans from licence-config.js `plans`, state of the request) and `v2pay` (transfer details, receipt, name, phone,
  user number = first 10 characters of the device id, comment); v2.js `poll()` asks the status on opening, when the app comes back, and every
  45 s while a request waits; when the owner approves, `window.__lic.adopt()` stores the key and reloads. Keys: orr-exp, orr-plan, orr-sname
  (name approved by the owner; the student's own orr-name wins), orr-ended, orr-req, orr-tel. No code entry in the new app (owner: codes are gone).
  Admin (`site_static/admin.html`, live on `main` too, installable through admin.webmanifest): Subscription requests (Waiting / Approved /
  Rejected, receipt view, name and plan can be corrected, sound + badge for a new request, checks every 30 s) and "Give a subscription without
  a receipt". Tested on a local Postgres copy of the schema. Open: what happens to the students of the old codes when the new app goes live
  (owner to decide; nothing was deleted); a second device for one subscription; changing device without the owner.
- Phone Home never scrolls on normal phones (owner, 10 Nov 2026): the wrapper takes the screen height and the reading card gives way
  (container queries hide its topic line, then its chapter label, then clamp the title), so no text is cut.
- Welcome screen (owner, 10 Nov 2026): `#v2wel` on every opening: new logo with rings, «مرحب بك يا دكتور» (or the name), «ابدأ رحلتك مع
  Obstetrics Master Review», button «ابدأ» → rising chime + glow, then Home. No forced subscription choice at the start (licence.js `afterLogin`).
- Slides (owner, 10 Nov 2026): `v2slides` shows a small slide preview for every topic (logo, topic title, up to three points from the topic's
  `sub` line, its picture, «قريبًا»), with chapter filters; real slides will replace them when the owner uploads them.
- Cover follows the app colour (owner, 10 Nov 2026): his navy cover recoloured per palette (only the navy-blue pixels): Home card
  `assets/img/v2_cover_<pal>.jpg`, book page 1 `cover5_<pal>.jpg` swapped by CSS `content:url()` on `img.covimg` (navy = the original).
- Devices (owner, 10 Nov 2026; migration 005, applied): a new subscription opens 3 devices (phone, tablet, computer; `maxdev`, changed per
  subscription in the admin Devices selector). A second device joins with no code: app → Subscription → «مشترك على جهاز آخر» (name + the
  subscription's phone) sends a request with plan = 'device'; approving ties the device to the subscription whose note carries that phone
  (`obs_bind`; answers `nosub` or `full`). Notes and progress are shared through the code's sync.
- Old codes (owner, 10 Nov 2026): they work for ONE MONTH after the new app goes live. `tools/supabase/launch/old_codes_one_month.sql` is
  NOT applied yet: on launch day copy it into migrations/ with the next number and push.
- Audio lectures are gone (owner, 10 Nov 2026): build.py ships no audio (`audio = {}`, assets/audio stays in the repo but is not deployed);
  Settings → Downloads (`v2dl`) is for video lectures and lecture slides (empty until they exist).
- Each place is separate (owner, 10 Nov 2026): the reader's page pill counts inside the open place («1 / 8»), typing a page is off, and the
  whole-book contents button is hidden in the reader; the student moves between places from Chapters and Resources.
- Requests can be changed (owner, 10 Nov 2026; migration 006, applied): while a request waits the student can edit it (`obs_request_update`:
  plan, name, phone, comment, optional new receipt; `v2pay` in edit mode) or cancel it (`obs_request_cancel`, status `cancelled`, receipt
  removed). Admin shows «Edited» and a «Cancelled by student» tab. poll() re-renders only when the state changed (it used to loop).
- Admin app rebuilt (owner, 10 Nov 2026: organised, same level as the app): `site_static/admin.html` in the app's lavender look, sidebar on PC
  and bottom bar on phones: Requests (four counters, Waiting / Approved / Rejected / Cancelled), Subscribers (search, All / Active / Ending in
  7 days / Ended / Switched off; per subscriber: WhatsApp, Devices 1–10, Extend +1 month / +1 year / never / end now via `obs_admin_expires`,
  edit name and phone, student notes, remove devices, switch off), Give (subscription with no receipt), Old codes (codes with no plan; new
  old-style codes can still be made until launch). Live on `main` too (it needs assets/img/v2_logo.webp and the Cairo fonts there).
- Devices join by themselves (owner, 10 Nov 2026; migration 007, applied): up to the subscription's limit (3) a device needs no approval.
  A subscribed device → Subscription → «أضف جهازًا آخر» gets a link number (8 digits, 10 minutes, one use: `obs_pair_new`); the new device
  writes it under «مشترك على جهاز آخر» (`obs_pair_use`) and opens at once. Beyond the limit `obs_pair_use` files a `device` request for the
  owner; approving it raises that subscription's `maxdev` by one. Without the old device: name + phone request, owner approves (as before).
- User manual (owner, 10 Nov 2026): Settings → «دليل الاستخدام» (`v2help`, array HELP in v2.js): seven parts in clear Arabic steps, each with a
  screenshot of the app `assets/img/help_<part>.jpg`. Re-make the pictures after screens change: build, serve build/site on :8765,
  `node tools/help_shots.js`, build again. Add every new feature here (this replaces the old how-to pages for the app).
- Baby picture follows the app colour: `v2_fetus_<pal>.jpg` (only the purple pixels recoloured; the consultation photo stays as it is).
- Practice on tablets and PCs (owner, 10 Nov 2026): questions and flashcards side by side over the full width, then «تدرّب حسب الفصل» (a tile per chapter with its questions and cards buttons); phones keep the two-tab switch.
- Chapter previews (owner, 10 Nov 2026): Chapters list, chapter page, lecture and slide cards use the still-life pictures `chcov<n>.jpg` (v2.js `chImg`); the old banner strips `ban<n>.jpg` looked bad as thumbnails.
- Names in Arabic or English (owner, 10 Nov 2026): greetings are right-to-left with the name isolated (`greet()`, `<bdi>`), so «مرحب بك يا Arja» reads in order; the header name is `dir=auto` and shortens before it can cover the search button.
- **Reader, new design (owner, 10 Nov 2026; the book page itself is unchanged).** Slim app bar: back to the chapter, a clear Home button
  (`.rhome`), «Page k of n · Chapter N» over the topic title (`.rt`), the read mark as a chip (`#prBtn`, moved out of the tools), topic
  bookmark (`.rbm`), page look; a thin progress line under the bar (`.rprog`). The tools (`.rbar`: highlight, underline, pen, text, notes,
  blank page, size, undo/redo) are a floating rounded dock at the bottom centre; it hides while reading down and a tap brings it back
  (`.app.imm`); the chevron hides it and a round pen button (`#rbShow`, moved into the reader) shows it. The app's bottom navigation is hidden
  in the reader on phones. v2.js replaces `railSpace` (pages keep the full height) and `flyAt` (panels open above a bottom button, below a top
  one); panels, the pen bar and the selection bar take the app colours. The floating page pill is hidden.
- **Reader, second pass (owner, 10 Nov 2026; replaces the floating dock above).** Tools are a strip of symbols along the TOP under the
  reader bar (as in Surgery; `#reader .rbar`, the chevron hides it and the pen button `#rbShow` in the bar shows it). The BOTTOM is a
  reading bar `#v2rnav` (topic scopes only): السلايدات and الفيديو open the slides / video page at this topic's chapter with its card marked
  (`media()`, `FROMRD`: Back returns to the reader), المواضيع opens a sheet of the chapter's topics (`#v2tsheet`, `tpick`, «كل الفصول»), and the
  page progress button (`#prBtn`, moved here). Both bars hide while reading down (`.app.imm`). The side navigation on tablets and PCs can be
  hidden and shown (`.sbt` buttons in the header and reader bar, class `.app.nosb`, saved in `orr-sb`).
- **Standard Arabic (owner, 10 Nov 2026: "proper Arabic, not Sudanese").** All app text is Modern Standard Arabic: `tools/msa.py` rewrote the
  colloquial strings of src/shell.html and site_static/licence.js (`--check` lists leftovers); v2 says «بطاقات» not «كروت», «قرأتها» not
  «قريتها». New app text must be standard Arabic. (The OSCE history questions inside the book pages stay as the owner wrote them.)
- **About the book (owner, 11 Nov 2026):** Settings → «عن الكتاب» (`v2about`): hero and eight tiles as in his mock-up; six open his posters
  (`v2poster`, `assets/img/ab_<authors|reviewers|edition|howto|refs|goals|rights>.jpg`; thumbnails `abt_*.jpg`; «حقوق النشر وشروط الاستخدام»
  is a row under the tiles), «أدوات الدراسة» opens the user manual, «محتويات الكتاب» opens Chapters.
- **Whole book (owner, 11 Nov 2026):** Home «افتح الكتاب كاملًا» opens the book as one continuous book from the cover (`WHOLE`; every page
  shown, title and reading bar follow the topic in view); leaving the reader ends it and places are separate again.
- Tools hidden → a small round pen button at the bottom right brings them back (`#rbShow`, not in the top bar). Tablet/PC Home fills the height.
- **Levels and clean wording of flashcards and questions (owner, 11 Nov 2026).** Every card and question gets a level (1 easy = direct recall,
  2 medium = understanding or applying a fact, 3 hard = clinical reasoning, exceptions, several steps) and is rewritten in complete sentences
  with standard medical terms, WITHOUT changing any fact, number or dose; exact duplicate cards are removed. Card = [section, question, answer,
  level, old key]; question field `d` (EMQ items too). Chapter files `tools/levels/ch<N>.py`, applied with `python3 tools/levels/apply.py <file>`.
  App: Level filter in flashcards (`orr-fclv`) and step 3 «Level» in the test builder (`qset.lv`); a level tag on each card and question.
  **All seven chapters done (11 Nov 2026): 1,537 cards (464 easy, 788 medium, 285 hard) and 749 questions (112 / 398 / 239).** Chapters 1, 5, 6 (cards and
  questions) and chapter 3 cards were rewritten by hand (`CARDS`, `QS`); chapters 2, 4, 7 cards (`CLV`) and chapters 2, 3, 4, 7 questions (`LV`) have levels
  by hand and wording normalised by `tools/levels/clean.py` (shorthand written out in full terms), not sentence-by-sentence rewriting.
  have the old gold look; restyle them to the app tokens.
- **Help (owner, 11 Nov 2026):** Settings → «المساعدة» (`v2contact`): two cards (`HPS` in v2.js): د. عبدالجليل ارجا 0116984258 and د. العباس عبدالرحمن 0965859782 (+249 96 585 9782), each with three buttons:
  WhatsApp (wa.me), Telegram (t.me/+number), Call (tel:). **Notification sound:** a new notification plays a soft two-note sound and swings the
  bell (`nding`, after the first touch). **Preview trial:** preview.yml sets the Pages secret OBS_KEY for the preview environment too
  (`--env preview`); without it /trial answered 503 on the preview address.
- **User-guide posters (owner, 11 Nov 2026):** `assets/img/ug_1..5.jpg` open the user manual (`v2help`, chips `ugjump`), followed by the detailed steps with screenshots (HELP).
- **First paint and icon (owner, 11 Nov 2026):** the old look flashed before the new app: build.py `v2()` now sets palette and mode in the head, the
  welcome screen is in the page from the start, old `#home`/`#tabs` are never displayed; icons (`site_static/icon*.png`, apple-touch-icon) are the
  new logo on lavender and the manifest colours are lavender. An installed app keeps its old icon until it is removed and installed again.
- **Full page with the pen (owner, 11 Nov 2026):** `#v2full` (bottom left of the reader) hides and shows the bars and the side menu at any time;
  scrolling down with the pen or text tool on hides them too (shell scroll listener). `.app.imm` removes the side-menu space on tablets.
- Resources on tablets/PCs: seven large tiles filling the screen (12-column grid, 4 + 3).
- **Tools ring (owner, 11 Nov 2026; replaces the top strip):** the round pen button at the bottom right of the reader (`#rbShow`, always there)
  opens the tools in two rings around it with a soft glow (`#reader .rbar.fan`, positions `--x/--y` set in v2.js; no undo/redo in the ring: owner, 13 Nov 2026, they are only in the pen / text / marker bars);
  choosing a tool closes the ring and opens its panel; a touch elsewhere closes it. The shell's rail stays "off" so the pages keep the full height.
- **App language (owner, 11 Nov 2026):** Settings → «اللغة» Arabic / English (`orr-lang`, `html[data-lang]`). `src/v2.lang.js` (appended to v2.js by
  build.py) rewrites the app's text nodes and placeholder/title/aria-label after every render from two dictionaries keyed by the text with numbers
  as `#`: `T_EN` (Arabic → English) and `T_AR` (English study-screen labels → Arabic). Book pages, topic and chapter names, questions, flashcards
  and the book's name are not touched. English mode gets left-to-right twins of every right-to-left v2 rule (build.py `en_css`). **Add every new
  app string to the dictionaries**; `/tmp`-style check: open each screen with orr-lang=en and list text nodes that still hold Arabic. States not
  yet covered: subscription/payment messages, request states, locked-page texts, old sheets (notes list), posters (pictures stay Arabic).
- Greeting carries «د.»: «مرحب بك يا د. <name>» (a title the student typed is not doubled); header name chip is larger on tablets/PCs.
- **Search (owner, 11 Nov 2026):** `src/v2.search.js` replaces `runSearch`: under the box the student picks where to search (الكل · المواضيع ·
  صفحات الكتاب · البطاقات · الأسئلة · التطبيق, `orr-ssc`) and a chapter. Words are matched in any order after normalising case, hyphens and Arabic
  letter forms (`sn`); topic-name matches come first; `SPLACES` lists the app's own places with Arabic and English keywords (add new screens there).
  A flashcard result opens its answer in place; a question result opens that question in tutor mode. build.py puts v2.search.js and v2.lang.js
  inside v2.js's closure.
- **Progress (owner, 11 Nov 2026):** Home shows two tiles (`.hsm2`: streak days, overall % with a ring); both open the progress sheet, now drawn by
  v2 (`ACT.prog`: ring, six tiles — pages read, topics completed, cards known, questions answered, % correct, days in a row — and a bar per
  chapter). The old progress card is no longer moved into the sheet (it showed as a black disc).
- Question bank and flashcard screens take the app's colours (v2.css block "question bank and flashcards in the app's colours"); the gold look is gone.
- Home order (owner, 11 Nov 2026): greeting · book card · continue reading · question bank and today's cards · streak and overall progress · the
  three shortcuts · subscription card last (CSS `order` at the end of v2.css; the markup order is older).

## New app is LIVE (owner, 11 Nov 2026: "we can deploy to students as we work on other things")
`redesign` was merged into `main` on 11 Nov 2026 and deploys to https://obstetrics-master-review.pages.dev. Migration 008 started the
one-month clock for the old codes (plan = 'old'; they end about 11 Dec 2026). An old code can still be typed in the new app: Subscription →
«عندي كود تفعيل قديم» (`window.__lic.activate`). **From now on:** try new work on branch `redesign` (preview address above), and merge it
into `main` when the owner has seen it; small fixes the owner asks for directly may go to both. English texts of the subscription and payment screens are in T_EN and bookmarks sync (`bm`) since 11 Nov 2026. Still open: the owner tests one live subscription; his corrected posters.
- Full page is changed ONLY by its button `#v2full` (owner, 11 Nov 2026): v2.js wraps `setImm`, so a tap on the page or scrolling no longer enters or leaves it; leaving the reader ends it.
- **Owner's fixes, 11 Nov 2026 (afternoon)** — code in `src/v2.tools.js` (inside v2.js's closure, after v2.search.js) and the last blocks of v2.css:
  - **Device Back button** goes back inside the app (`backOne()`: closes an open panel/sheet/note, then leaves the reader, then follows the screen's
    own back arrow, then Home); only Back on Home leaves the app. One guard history entry is pushed again after every handled Back.
  - **Sounds:** opening sound is a soft three-note bell (C–E–G, sine, clearly audible; the owner found the first chime annoying and a quieter
    version inaudible); the «تابع من حيث توقفت» notification is one silent entry (`id:'cont'`, `q:1`), so moving
    between pages and chapters never rings. Sound is for real notifications only.
  - **No stars on reviewers** (owner: they read as a rating of the book): removed from page 004 and painted out of `assets/img/ab_reviewers.jpg`
    (with the line that explained them). Do not bring them back.
  - **Tool cards:** every tool panel (`#penFly.tsheet`, decorated in `flyAt`) is a SMALL card (276 px) above the tools button: icon, name, on/off
    switch (`.ptog.tsw`), one row of colour dots, one row of sizes; no labels, no hint text, no undo/redo inside (the owner rejected the
    full-width sheet as "big and ugly"). The zoom card opens above the zoom button on the left.
  - **Home on sideways tablets/laptops** never scrolls: tighter tier at `(min-width:760px) and (max-height:720px)`, tighter again under 600 px.
  - **Whole book** behaves like a chapter everywhere: the reading bar stays on the cover and front pages too (slides/video dimmed there,
    «المواضيع» lists the chapters, `ACT.wch`).
  - **Marking text (owner, same evening; replaces the "calm selection" and "free notes" tried that afternoon — both removed, do not bring back):**
    there are NO highlight / underline / note tools to switch on (`setPens(false,false,false)` at start, their ring buttons hidden). The student
    selects text the normal way and the options bar appears (`#hlbar.selopt`, `showPalette` / `pickHL` replaced): six highlight colours, a row of the four underline colours
    (`data-ulc`; an underline is a line only, default thickness 1), «ملاحظة», close; tapping an existing mark shows colours, «حذف», «ملاحظة». Free notes made during the short test stay readable (`g.fn`, `#fnb`).
  - **Reader bar holds the controls (owner, same evening: not floating on the page):** tools (`#rbShow.rtools`, a smart-pen icon (stylus with sparks; the owner rejected the wrench), a plain icon the same size as its neighbours), zoom (`#zoomBtn`) and
    full page (`#v2full`) are buttons in the top bar before the bookmark. The tools ring opens UNDER its button (`#rbar` is fixed at the
    button's centre): قلم, ماركر (`#mkBtn`, free highlight with its own card), نص, صفحة (undo/redo only in the bar of the pen, marker or text while it is on). Tool cards open at the top right under
    the bar. While the page is full (bars hidden) the small button `#v2fx` on the page brings the bars back. The page number is a chip in the same bar (`#pnum.rpg`, «10 / 368»; tap it to type a page and go there); the small line
    over the topic title names the chapter. Nothing floats on the page. Home is the first button of the bottom reading bar (`#rnHm`); the top bar has no Home button.
  - **Next (owner, 11 Nov 2026): rewrite of the chapters** — new page design and better medical writing: no fixed "Introduction" opening, short
    basic background only where needed, a clinical case to introduce disease topics, smoother order, standard terms and titles. Make ONE model
    topic first and show it to the owner before the rest.
  - **The reader is always continuous (owner, 11 Nov 2026 evening: "ok for the book to be continuous even in chapters"):** `goIdx` always opens
    the whole book (`WHOLE`, `SCOPE='all'`) at the asked page; the earlier rule "each place is separate" no longer applies to the reader.
  - **Home reading card (owner, 11 Nov 2026 evening):** `.hcont.hc2` shows the chapter picture whole (no white fade, no small preview) with two
    frosted bars over it: top = chapter chip + chapter name + topic (`.cbt`), bottom = progress + «تابع القراءة» (`.cbb`). On short phone screens the card shrinks instead of covering the tiles under it: the two bars become one row (name on the left, button on the right; container query under 128 px).

## Student Master Review platform (owner, 11 Nov 2026) — folder `platform/`
One home for all the books (Basic Sciences · Clinical · House Officer), plain static site, its OWN Cloudflare Pages project
`student-master-review` (`.github/workflows/platform.yml`: main → https://student-master-review.pages.dev, other branches →
`<branch>.student-master-review.pages.dev`). It does not touch this book's build or deploy. Surgery, Obstetrics and Pediatrics are
opened INSIDE the platform (owner, 11 Nov 2026: `#read-<id>`, a frame under a slim platform bar; frames stay loaded). The apps are
unchanged; inside the frame a phone keeps separate storage, so students activate once more there (another device) and sync brings notes back.
Phone Home fits one screen (no scrolling); day/night is one button with a Day / Night / Automatic menu. Arabic by default; on opening, a greeting offers «ثبّت التطبيق» (install by device type) or «المتابعة في المتصفح» (platform/README.md). No bar over a book: each book's Home has a small round back button (`#smrBack`, script at the end of each app's src/shell.html; here beside the greeting) that posts `{smr:'library'}` to the platform. Settings → profile: big photo, «اختر صورة» under it, then the name. Opening (owner, 11 Nov 2026): after «ثبّت التطبيق» / «المتابعة في المتصفح» / «ابدأ» the greeting's second step «اختر لغة التطبيق ومظهره» (current choice shown, applied at once; Cairo shipped in platform/fonts). Each book shows its greeting, then (not subscribed, no trial running) the choices subscribe · trial while unused · free (here `#v2chz` in v2.tools.js after «ابدأ»). Books follow the platform language (`window.__smrLang`, v2.lang.js) unless the student chose one in the book (`smr-langown`); a language change in the platform is sent with force to every book. Progress page: real figures from each book (`window.__smrStats` in each app — here at the end of src/v2.tools.js — sent as `{smr:'stats'}` and kept in the platform as `smr-st-<id>`): totals, ring, bars for reading/mastered, questions (correct/wrong split, accuracy), flashcards, streak, topics, per-chapter bars. Every screen comes from `platform/js/catalogue.js`; text in `platform/js/i18n.js` (English + standard Arabic);
see platform/README.md. No invented data: progress stays in the apps, notifications are an empty state until real ones exist.
Review copy: https://claude.ai/artifact/VKS3UPJmG5oa9kH9NGGXUm (whole platform; links open the live apps).

## One app design and one subscription system for the three books (owner, 11–12 Nov 2026)
- Surgery and Pediatrics are being made exactly like this app: their repos copy src/v2.js, v2.search.js, v2.tools.js, v2.lang.js,
  v2.css, v2.html from here with `tools/port_v2.py` (their own adapter src/v2.book.js / v2.book.post.js / v2.book.css, settings
  tools/v2book.json). **After changing the app here, re-run port_v2.py in both repos** so they stay the same.
- Phone Home (owner, 11 Nov 2026): no progress tiles on phones; the name chip shows only the picture under 430 px; forward arrows (`I('back')`,
  class `fwd`) point right in English. The video lectures are called «الفيديو» / Videos and the slides «المحاضرات» / Lectures (owner).
- Admin (site_static/admin.html) is the admin of the three books (owner, 12 Nov 2026): platform logo and colours (smr-icon-*.png, admin.webmanifest),
  a book filter (All / Obstetrics / Pediatrics / Surgery, `adm-book`), a book label on every request; **Students** = one card per student
  (subscriptions with the same phone number, last 9 digits) with a row per book (or «Not subscribed»), each row with its own Devices / Extend /
  Notes / Remove devices / Switch off; «All notes» shows the student's notes of every book, grouped by book and page; a request shows what the
  student already has («Already: …»). Give shows the device's book (`obs_admin_seen`).
- Fast opening (owner, 12 Nov 2026; lighter the same day after "the app is slow"): the platform loads every book in the background ONE AT A TIME and keeps it ready (owner, 12 Nov 2026: "all books must open fast"), so opening any book only brings its frame forward; only phones with ≤ 2 GB memory (`LOWMEM`) close a background book 25 s after it loaded and keep the last two opened (`prune`). Frames off the screen, class .bg,
  not on save-data connections); each book's service worker (same file in the three books: site_static/sw.js here, src/sw.js there; owner, 12 Nov 2026 "old link still opens the book": the PAGE is asked online first, up to 3 s, so a new version shows at once; a new version copies the saved pictures from the older cache, saves only the new page and small files, then reloads every open page of the book) saves every
  file at the first opening and then opens from the device, fetching the newest page in the background for the next opening.
- Platform colours (owner, 12 Nov 2026): six colours (`smr-pal`, html[data-pal]) in Settings and in the first-opening step with language and look.
- Home reading card (owner, 12 Nov 2026: "the chapter text covers the picture"): `.hc3` = the chapter picture alone with a thin progress line,
  under it a chapter button (small text: «الفصل N · %» + chapter name) and «تابع القراءة».
- `tools/supabase/migrations/009_three_books.sql` (applied 12 Nov 2026 with the owner's OK): book column on codes / requests / devices seen, a key per
  book (`obs_book_keys`, its SHA-256 printed in the apply log → book.json access.key_hash of Pediatrics / Surgery), 4- and 10-argument
  `obs_request_status` / `obs_request_submit` with p_book, a link number joins only a device of the same book. Obstetrics calls are
  unchanged. Tested on a local Postgres copy. To apply: move it into migrations/ and push to main.
- **Automatic sync (owner, 12 Nov 2026: "once there is internet, notes and every edit sync and upload by themselves, even with one phone"):**
  a block right after the sync start (`/* Automatic sync … */`, same in the three books) watches localStorage writes of the synced keys
  (highlights, notes, drawings, page marks, cards known, question answers, tests, bookmarks, blank pages, streak) and starts a sync 4 s later;
  `<prefix>-dirty` = changes not yet online (kept across restarts); retried every 30 s when the upload failed; a check for other devices'
  changes every 3 minutes while the app is open; upload on pagehide / going to the background. Subscribed devices only (sync is per subscription).
- **One app (owner, 12 Nov 2026: "the links of each book no longer work, even the installed apps; everything works with the big app link"):**
  the three book addresses (obstetrics-master-review.pages.dev, surgery-/pediatrics-master-review.jaberarja555.workers.dev) opened on their own
  (not inside the platform frame) show «الكتاب الآن داخل تطبيق Student Master Review», save what is not yet online (`window.__autoSync.now`),
  then `location.replace` to https://student-master-review.pages.dev/#home~move-<book>=<base64 JSON (owner, 12 Nov 2026: the platform opens as on a first opening — greeting with install / browser and a note that the books now open here, then language, look and colour, then Home; the hand-over waits in localStorage `smr-move-<book>` until that book's frame is made) of the device identity keys: dev, code,
  act (Worker token), sdev, trial, chz, name, sname, lang, mode, pal, tel, req; plus a WhatsApp #code=>. The platform (`MOVE`, js/app.js) keeps it for
  this tab and opens the frame with `#smr-move=…`; the head script of each book imports the keys only when that frame has no subscription of its
  own, then clears the address (restoring #code= if any). Same device id → the subscription and synced notes follow with no code and no extra
  device slot; Obstetrics adopts its key through poll() (no choices sheet when `orr-code` came along). Only the production host names move;
  previews, localhost, admin.html and the Workers' /admin keep working. Free/trial students' notes that were never online stay in the old app.
- Reader (owner, 12 Nov 2026): «الفيديو» / «المحاضرات» in the reading bar open THIS topic's video or lecture in a sheet (`media()`, `#v2msheet`;
  a file in INFO.video[topic] / INFO.slides[topic] plays there, otherwise the topic's own «قريبًا» card) with «كل الفيديوهات / كل المحاضرات» for the list;
  «المحتويات» opens the book contents panel (`tocDrawer`) with a second tab «المحفوظة» = the bookmarked topics (`contents()`); Back closes both.
- **One name and picture (owner, 12 Nov 2026):** the platform's profile (smr-name / smr-photo) is used inside every book: the end script of each
  src/shell.html receives `{smr:'profile'}` into `<px>-name` / `<px>-photo` and calls `window.__smrProfile` (v2.tools.js: header, greeting,
  Home); a change made inside a book goes back to the platform (Storage watcher) and on to the other books. A book's existing name/picture
  fills an empty platform profile once (`smr-profset`). Opening the platform on `#read-<book>` starts on Home (old saved tabs/links).
- **Install from any browser (owner, 12 Nov 2026):** in-app browsers (WhatsApp, Facebook, Messenger, Instagram, Telegram…) cannot install a web
  app, so on Android the platform jumps to Chrome by itself (intent link with fallback `?nochrome=1`; the # travels as `?h=`), other phone
  browsers go to Chrome from «ثبّت التطبيق», iPhone in-app browsers go to Safari (`x-safari-https://`); in Chrome the button waits up to 4 s for
  the install window and says when the app is already installed (manifest related_applications + getInstalledRelatedApps).

## Speed (owner, 12 Nov 2026: "the app is very slow: opening a book, opening its content, moving between pages and chapters")
Measured on a simulated mid-range phone (Chromium, CPU 4x slower): start 3.1 s → about 1.6 s, opening the reader 9.3 s → 0.4 s, smooth scrolling (median frame 17 ms).
- **Pages are built on demand** (src/shell.html `LAZY`, `ensurePage`, `renderPage(i,force)`): at start every page is only an empty sheet of the right
  size (`.pw` > `.bk`); its content is cloned from the `<template id="bookPages">` source when it comes near the screen (`fillNear` / `prepPage`: pages on
  the screen at once, the next ones in idle time through `DQ`). Search text, highlights' text and page keys read the SOURCES (`srcPages`), never
  the built pages. Anything that needs a page's DOM must call `ensurePage(i)` first. `window.__renderAll()` builds everything.
  **Tools** (paginate, check, measure, screenshots) run in an automated browser (`navigator.webdriver`) and get all pages built at start, as
  before; set `window.__lazy = 1` before the page loads to test the students' way.
- **Each page is its own layout island**: `.pw{contain:strict}` and, with lazy pages, `html.lz .pw{content-visibility:auto}`. Do not put
  anything inside a `.pw` that must show outside its box.
- **Scroll**: one update per frame (`onScroll('s')`); the bars, page number and saved position are rewritten only when the page in view
  changes (v2.js `pill` too). Do not add work to the scroll path; never write the DOM or localStorage on every scroll event.
- **Page spacing** (`fillPage`): the value is found by interpolation (about 3 layouts instead of 9); the result is the same within 2 px.
- The search text (`TEXT`) is made at the first search (`textReady()`), not at every opening.
- **Opening from the device**: the service worker answers the book page from the saved copy at once (no waiting for the internet). A new
  build has a new worker file (cache name = page hash): the browser finds it in the background, the worker saves the new page and reloads
  the open book (also asked again when the app returns to the screen after 30 minutes). Do not go back to "internet first".
- **Platform** (platform/sw.js, js/app.js): every screen opens at once from the saved copy and is renewed in the background; when a page,
  style or script changed the worker tells the app ({smr:'new'}), which reloads once if it was only just opened and not yet touched. The
  Latin web fonts no longer hold up the first screen (Cairo is shipped). Books are loaded in the background only while the student is not
  touching the app (`whenIdle`), the last opened book first; a phone with ≤ 2 GB memory loads only its last opened book that way.
- The same reader changes are in Surgery and Pediatrics (their src/app.js); v2.js / v2.search.js changes reach them through tools/port_v2.py.
- **Page spacing is measured when the book is built (owner, 13 Nov 2026: "Pediatrics feels faster than Surgery and Obstetrics").** Opening a
  page made the phone lay it out 20–50 times to find `--ft` / `--fgap` (Surgery and Obstetrics about twice as much as Pediatrics). Now
  `node tools/fill.js` runs the app's own `fillPage` once on every page and writes `content/fill.json` ({styles hash, page hash → spacing});
  build.py (`_mark`) gives every page `data-h` (hash of its HTML) and, when its HTML and the styles are unchanged since the measuring, `data-fl`;
  `fillPage` applies `data-fl` with no measuring. **After any change of content or styles run:**
  `python3 build.py && node tools/fill.js && python3 build.py` (if it is forgotten nothing breaks: changed pages carry no `data-fl` and are
  measured on the phone as before, only slower). Phone simulation after this: opening the reader 0.32 s → 0.18 s, a topic 0.18 s → 0.13 s.
- **Subscribed students (13 Nov 2026):** the unlocked pages from content.bin stay as text (`window.__PGSRC`) and each is made into a page
  the first time it is needed (`pgSrc(i)` in shell.html: read a page's source through it, not `srcPages[i]`); decks and questions are handed
  over as objects (`window.__DECKS`, `__QBANK`). Start for a subscribed student: app ready 1.4 s → 0.9 s, the blocking step 0.8 s → 0.3 s.
- **Drawings and notes no longer slow the start (owner, 13 Nov 2026: "still not as fast as Pediatrics").** Every saved drawing used to be built
  at each opening (a student with drawings on ~200 pages waited about 1.5 s longer, so a much-annotated book felt slower than a clean
  one). `inkRender(i)` now does nothing for a page that is not built yet; `renderPage` draws a page's ink when it first builds the page.
  The check that re-anchors highlights (`reanchorHL`) runs 2.5 s after the start, not during it.
- **The greeting no longer comes twice (owner, 13 Nov 2026).** A new version used to reload the book in front of the student (the service
  worker navigated every open page, and the page reloaded itself within 90 s). Now the worker never reloads pages, and the page (head
  script in src/shell.html) reloads itself ONLY while the student cannot see it: the app is in the background, or the book is waiting off
  the screen inside Student Master Review (IntersectionObserver on the frame). A book on the screen keeps running; the new version shows
  at its next opening. Tested with a local parent page: on screen = no reload, off screen = one silent reload.
- Platform: `{smr:'new'}` now reloads the platform only while it is in the background (it used to reload a just-opened app, greeting again).

## Old codes into the new subscriptions (owner, 13 Nov 2026)
- Admin «Old codes» shows the three books like Obstetrics: Surgery (SMR-) and Pediatrics (PMR-) old codes are read live from each book's own
  server (`WK` in admin.html: GET/POST `<worker>/api/codes…` with `Authorization: Bearer <that book's old admin password>`, typed once in the
  admin and kept in that device's localStorage `adm-wk-<book>`; the Workers allow any origin). Every old-code card has Notes and Delete.
- «Move the old codes of this book» (migration 010): Obstetrics `obs_admin_old_to_month('obs')`; Surgery / Pediatrics `obs_admin_import_old` copies
  each Worker code into obs_codes (book srg/ped): activated codes become plan 'month' ending one month later (maxdev at least 3), unused ones
  stay 'old' until 12 Dec 2026. A Surgery / Pediatrics device that opened with an old code joins by itself (src/v2.book.js `oldToNew`: obs_activate
  with its old code, every 6 h until it holds the book key, silently); a typed old code is tried in the shared system first, then the Worker.
- Students: a card shows only the books the student subscribes to; «Type» (Monthly / Annual / Lifetime) = `obs_admin_plan` (month and year run
  from today); «Extend → Never ends» also sets Lifetime (Extend used to change only the end date, so the type stayed "Monthly").
- The receipt picture is optional (app «رفع الإيصال (اختياري…)»; `obs_request_submit` accepts a request without it; admin says "No receipt").
- **No Old codes screen (owner, 13 Nov 2026: "I don't want to see old codes anymore"):** migration 011 made every used old code (any book) a
  Monthly subscription ending one month later (3 devices), and a trigger (`obs_old_to_month_on_use`) does the same for an old code first used
  later; unused old codes stay hidden. The admin has only Requests / Students / Give. Until Surgery / Pediatrics codes are brought in once,
  Students shows a card per book (old admin password + «Bring them in», calls `obs_admin_import_old`); it disappears when all are in.
- **Admin changes reach the phone at its next opening (owner, 13 Nov 2026: "make the change reach the phone immediately"; then "every minute will slow
  their phone"):** a subscribed device asks `obs_check` on opening, when the app comes back to the screen, when the internet returns and every 10 minutes while open (Obstetrics licence.js
  `recheck`, Surgery/Pediatrics src/v2.book.js `recheck`); a new end date / plan / name is shown at once (event `obs-sub`, v2.js re-renders);
  ended, switched off or removed → locked. A locked device that had a subscription (`-ended` / `-wassub`) asks `obs_request_status` on opening and every
  10 minutes (v2.js `poll`), so a renewal or switch-on opens it by itself.
- **Done 13 Nov 2026:** the owner brought in the Surgery and Pediatrics old codes (the Pediatrics Worker had no `ADMIN_PASSWORD` secret, so
  every password was "Wrong password"; he added it as a Secret in Cloudflare → Workers → pediatrics-master-review → Variables and Secrets).
- **Messages and adding a book (owner, 13 Nov 2026; migration 012):** table `obs_msgs` (one conversation per student: `tk` = 'p:' + last 9 digits
  of the subscription's phone, so the same student in every book; 'c:' + code without a phone; 'd:' + device without a subscription). App
  (v2.js, ported): Help and Notifications have «مراسلة الإدارة» → screen `v2msg` (chat, `obs_msg_send`); answers come with `obs_msg_list` on
  opening, return to the app, internet back, every 10 minutes and every 20 s while the chat is open (`mpoll`, kept in `<px>-msgs`) and show
  first in the notifications («رسالة من الإدارة», with the sound). Admin: «Messages» view (red count, sound for a new message, conversations,
  reply, delete), «Message» on each student card, «Add a book» (`obs_admin_add_book`: a subscription of the missing book with the student's
  name and phone + a link number valid 14 days, sent to the student as a message: Subscription → «مشترك على جهاز آخر؟»), «Link number» on a
  book row with no device yet (`obs_admin_pin`, a new 14-day number).
- One phone counted as many devices (old Worker codes): every separate address or browser on a phone has its own storage, so the book saw a
  new device each time. Since the books open only inside Student Master Review (and the old addresses hand over the device id), a phone keeps one
  identity; «Remove devices» clears the old duplicates.
- **Overview, editing and deleting messages (owner, 13 Nov 2026; migration 013):** admin «Overview» tab = subscribers per book and per type.
  The student taps their own message → «تعديل» / «حذف» (`obs_msg_edit`, `obs_msg_delete`, only messages the student wrote, «عُدّلت» shown); the
  owner has ✎ / ✕ on each message (`obs_admin_msg_edit` for his own answers, `obs_admin_msg_delete` for any). `obs_msg_list` now returns the
  whole conversation every time (`p_after` ignored) with `e` = edited, so an edit or deletion on one side reaches the other. The admin Messages
  screen checks every 8 s while it is open (30 s elsewhere) and redraws only when something changed, keeping a half-written answer.
- **Device requests that match no phone (owner, 13 Nov 2026; migration 014):** a «مشترك على جهاز آخر» request whose phone no subscription of that
  book carries used to end in "No active subscription has this phone number". Now the phone is found anywhere in a note (old codes had no «·»),
  and the request card offers «Link to…» (search the book's subscriptions by name / phone / code, `obs_admin_link`: same book only, device
  count raised when full) and «New subscription» with a plan (`obs_admin_decide` with p_plan month/year/life on a device request = a new
  subscription for that device). «Approve» shows only when a subscription with that phone exists and names it.
- **Deleting subscriptions (owner, 13 Nov 2026: "there is no delete option"):** every book row on a student card has «Delete» (`obs_admin_delete`:
  the subscription, its devices, link numbers and synced notes; a second confirmation when devices use it), and a student with more than one
  book has «Delete student» (all of them).

## New address studentmasterreview.com (owner, 13 Nov 2026: "students in Sudan report the link is not working", ERR_QUIC_PROTOCOL_ERROR)
Some Sudanese networks break HTTP/3 (QUIC), which *.pages.dev / *.workers.dev always offer. The owner bought studentmasterreview.com in
Cloudflare and switched **HTTP/3 (with QUIC) off** for it (Speed → Settings → Protocol Optimization). Addresses: platform
https://studentmasterreview.com (Pages project student-master-review), books https://obs.studentmasterreview.com (Pages obstetrics-master-review),
https://srg.studentmasterreview.com and https://ped.studentmasterreview.com (Workers, custom domains). **Use these in all new links.**
- Moving the students (a phone keeps its data per address): the platform's old address (index.html, `window.__smrOld`; app.js does nothing
  there) loads each book's OLD address in a hidden frame with `#smr-ident`; the book (end script of src/shell.html, same in the three books)
  saves what is not online and posts `{smr:'ident',id,b}` (its identity keys) to https://student-master-review.pages.dev only; then the platform
  moves to `https://studentmasterreview.com/#home~move-<book>=…~plat=<smr-* settings>` (after 3 answers, or 30 s; «متابعة الآن» after 8 s).
  The new platform imports `~plat` (keys not already set, setup kept) and hands each book its identity as before (`smr-move-<book>`).
  A book opened on its own address (old or new) moves to https://studentmasterreview.com with its identity. Tested in Chromium with all eight
  hosts routed to local builds: device numbers, names and settings arrive. A student whose move carried nothing can still join with
  «مشترك على جهاز آخر» (owner approves with «Link to…»).

## Later on 13 Nov 2026 (owner)
- **Student's own name everywhere (migration 015):** the name a student types (Settings → profile, or the platform profile) replaces the
  name the owner wrote: v2.tools.js `pushName` → `obs_set_name(dev, name)` rewrites the name part of the note (phone kept) of the device's
  subscription and of every subscription with the same phone (all books), so the admin and every book show it. Retried at each opening
  until it reaches the server (`<px>-nameup`).
- **No old codes any more:** «عندي كود تفعيل قديم» is gone from Subscription; the admin's "Bring the … subscribers" cards are gone; the
  Surgery / Pediatrics Workers no longer serve `/admin` or `/api/codes` (410). Old codes already in use stay Monthly subscriptions.
- **Receipt:** the app no longer says the receipt is optional (it is still accepted without one).
- **New versions reach resumed apps:** each book's head script (src/shell.html, same in the three books) and the platform (js/app.js) ask
  the browser to look for a new version when the app comes back to the screen (after 1 minute), 5 s after opening and every 10 minutes
  while open; a phone that resumes the app from memory never loaded the page again, so it kept the old version for hours.
- **Deploy retries:** deploy.yml tries the Pages secret and the deploy 3 times (Cloudflare sometimes answers 503).
- **A second admin (migrations 016, 018):** `obs_is_admin()` = the owner's original check (renamed `obs_is_owner()`) OR an email in table
  `obs_admins` (it already existed in the database). Admin → Overview → "People who control this admin": Owner / Admin beside each email,
  the owner adds or removes admins (`obs_admin_admin_set`; nobody can remove their own email). No email is written in this public repo.
- **Same student on two cards (migration 017):** a student card's «Same person as…» moves everything to the other card: its subscriptions
  take that card's name and phone (cards are grouped by phone), and a book both cards have is merged (`obs_admin_merge`: devices moved,
  device count raised, better plan and later end date kept, synced notes kept or re-uploaded by the devices, the second subscription removed).
- **Admin design pass (owner, 13 Nov 2026):** one title per screen (top bar), no explanation paragraphs, book filter and tabs in one
  scrolling row, compact numbers on phones; Students = one line per student (students() joins subscriptions with the same `sid`,
  migration 019, or the same phone), tap to open. Two subscriptions of the same book show «Merge into one» with a plan choice
  (`obs_admin_merge2`, migration 020: devices and notes kept; the end date of the subscription that already had that plan is kept).
- **Admin app design (owner, 13 Nov 2026, from his concept picture):** teal header «Master Review Admin» + screen name, bell (requests +
  messages, opens the one waiting) and a round letter avatar (sign out); first tab **Home** (`homeDash()` in ovRender): greeting banner with a
  book-and-stethoscope drawing, four tiles (students, active subscriptions, waiting requests, ending in 7 days), Quick actions, Needs attention
  (requests, messages, ending soon, two subscriptions of one book), Recent activity; then subscribers by book and the admins list. Bottom bar
  with a filled active pill. Keep `#sub2` in the header (the sign-in code writes to it).
- **Inner screens and messages (owner, 13 Nov 2026: "even the buttons inside"; "improve the discussion area"):** soft buttons with icons
  (`.btn` / `.pri` / `.bad` / `.warn` / `.wa`), fields with a chevron/search sign, status tabs in a white track; request cards with avatar,
  info tiles and a full-width Approve; a book row on a student card = three labelled selects + four icon buttons; dialogs are bottom sheets
  on phones. Messages: tabs All / Unread / Subscribers / Not subscribed, the chat opens as its own page on phones (back arrow), header with
  WhatsApp / Call / Clear, day separators, tap a message for Change / Delete for both. **Clear from the admin only** (migration 021: column
  `obs_msgs.ahide`, `obs_admin_msg_hide(tks[])`; `obs_admin_msgs` skips hidden messages, the student's `obs_msg_list` does not): «Clear all /
  these» clears the listed conversations, the trash in the chat header one conversation; a new message from the student shows again.
- **Staying signed in (owner, 13 Nov 2026: "each time I open, the sign-in screen appears"):** site_static/sbmini.js renews the access token
  once for all calls that start together (they used to send the same one-use refresh token, which can end the whole sign-in), picks up a
  renewal made by another tab, and signs out only on a 400/401/403 answer; the admin's `boot()` shows «Opening…» while a saved sign-in is
  renewed and tries again every 4 s with no connection, instead of showing the sign-in button.
- **Admin address https://studentmasterreview.com/admin (owner, 13 Nov 2026):** platform.yml copies site_static/admin.html (as admin/index.html),
  sbmini.js, licence-config.js, the smr icons, Inter/Cairo fonts and a manifest with scope /admin/ into platform/admin/ at deploy (the source stays
  site_static/admin.html; a change there redeploys both addresses). platform/sw.js leaves /admin alone. Google sign-in returns to
  https://studentmasterreview.com/admin/, which must be in Supabase → Authentication → URL Configuration → Redirect URLs. The old address
  obs.studentmasterreview.com/admin.html keeps working and shows the new address on its sign-in screen. Another admin: the owner adds the
  Google email under Home → People who control this admin; that person opens the same address and signs in with that Google account.
- **Notes in the admin (owner, 14 Nov 2026: "the admin does not show the student notes"; "all notes of one book in one place"; migration 022):**
  a student's notes are of three kinds in the synced data: notes on highlights (`hl[page][].n`), text written with the Text tool
  (`ink[page][]` with `t:'t'`, `txt`) and the older free notes (`ink` `t:'n'`); the admin used to read only the first. `obs_notes_of(data)` reads
  all three; `obs_admin_notes(code)` (one subscription; now also returns `kind`) and `obs_admin_book_notes(book|null)` (every student of one book,
  newest first, at most 5000) use it. Admin: new **Notes** tab (bottom bar has 6 tabs): the notes of the book chosen in the book filter, grouped by
  student and page, with search; page keys are shown as "Topic · page N". Tested on a local Postgres copy (also with malformed data).
- **Adding a book works by itself (owner, 14 Nov 2026: "adding a book made a new account instead of adding the book, and it has to be
  automatic, not the student copying the message"; migration 023):** admin «Add a book» now gives the new subscription the student's id
  (`obs_admin_sid` on all the card's subscriptions + the new one), so it stays on the same card even without a phone number. Inside Student
  Master Review every book posts its device number to the platform (`{smr:'dev'}`, v2.js `devTell`); the platform keeps them (`smr-devs`)
  and gives each book the others' (`{smr:'devs'}`, platform/js/app.js `tellDevs`). A book with no subscription calls `obs_auto_join(p_dev,
  p_kind, p_label, p_book, p_others)` (v2.js `autoJoin`, also first in `poll()`): if one of those devices belongs to a live subscription and the
  same student (same `sid`, or the same phone in the note) has a live subscription of this book, the device is bound to it (`obs_bind`), then
  obs_check + adopt open the book. Only device numbers travel between frames. The message still carries a link number, needed only on a phone
  with none of the student's books. Tested on a local Postgres copy (phone match, sid match, already joined, stranger, wrong book, switched-off
  source, full) and in Chromium with Surgery inside a local parent page. Ported to Surgery and Pediatrics with tools/port_v2.py.
- **Two guides (owner, 14 Nov 2026: "when the app opens it has a guide, then when each book opens it has its own guide"; first version the same
  day mixed both):**
  - **App guide** (platform/js/app.js `TOUR` / `tour(i)`): six screens after the language-and-look step of the platform's first opening:
    welcome and sections, opening a book, the «المكتبة» button inside a book, progress, top bar, settings. Seen once (`smr-tour`); Settings →
    «جولة في التطبيق» shows it again. Classes `gt*` (the platform already uses .tnav / .tlist). Pictures platform/img/tour/<n>.webp
    (tools/tour_shots_app.js).
  - **Book guide** (src/v2.tools.js `window.__btour`, ported to Surgery and Pediatrics): seven screens on the book's first opening, after its
    greeting and before the subscription choices: the book's Home, reading, highlights and notes, writing tools, practice, subscription, help.
    Seen once per book (`<px>-btour`); Settings → دليل الاستخدام → «جولة في الكتاب» shows it again. Pictures are each book's own screens:
    img/tour_<n>.webp (Obstetrics assets/img, the others content/img; tools/tour_shots_book.js). CSS `.v2bt` at the end of src/v2.css.
  - Both: emoji sign, title, a real phone screenshot (tap to enlarge) with orange numbered marks matching the numbered lines, «تخطّي» / Skip,
    Back / Next or swipe, Arabic by default and English when chosen.
- Platform progress page fitted to phones (it was 460 px wide at 390 and zoomed out): `.pbk{min-width:0}`, `.pbh` wraps.
- **Sync when a book is opened or closed inside Student Master Review (owner, 14 Nov 2026):** a book frame stays loaded when the student
  goes back to the library, so the app's own open/close syncs never ran. The platform (js/app.js `tellVis`, `SHOWN`) now posts `{smr:'show'}`
  when a book comes forward and `{smr:'hide'}` when it leaves the screen; the end script of each book's src/shell.html calls
  `window.__smrSync()` (= syncNow: fetch the other devices' changes, upload what is not online) on both. Opening or closing the app itself
  already synced (start, visibilitychange, pagehide).
- **One waiting request per student and book (owner, 15 Nov 2026: "the same student's subscription request comes many times";
  migration 024):** a request was refused only when the same DEVICE had one waiting, so a student sending from a second phone, a
  computer or an older address of the app made a new request each time. `obs_request_submit` now files requests one at a time per device
  and per student (advisory locks), and when the student (same book, same phone, `obs_phone9`) already has a subscription request
  waiting, a request from another device becomes that device's request to join it (plan 'device', column `joins`); a receipt sent with it
  is added to the waiting request if that has none; the device shows "under review" as before. `obs_admin_decide`: approving binds every
  joined device to the new subscription (result `joined`), rejecting rejects them with the same reason. Copies already waiting were tidied
  by the migration (same device: the newest stays, the others are cancelled with reason "Duplicate request"; several devices: the one with
  a receipt, else the oldest, stays and the others join it). Admin: joined requests are shown inside their request's card ("Also sent
  from N other devices of this student"), not as cards of their own, and are not counted as waiting. Tested on a local Postgres with
  the real functions: same device again, second and third device (another phone format), another book, approve, reject, the tidy-up,
  and two devices sending at the same instant.
- **A merge never ends a subscription (owner, 15 Nov 2026: "I merged the student's subscriptions of the same book and the student lost the
  subscription"; migration 025):** «Merge into one» (`obs_admin_merge2`) kept the subscription that already had the chosen plan and gave it
  THAT subscription's end date, so merging a student's old, ended subscription with the newly approved one could keep the past date: the
  app was told "expired" and locked. Now both merges keep the LATEST end date (`greatest()`, lifetime stays lifetime; a fresh month/year only
  when neither had an end date). The migration repaired the subscriptions already hit: an end date that lies BEFORE the approval of a
  request now attached to that subscription (only a merge does that; «End now» is later than the approval) gets the date that approval gave
  (approval + its plan; lifetime again for a lifetime request). Reproduced and tested on a local Postgres with the real functions.
  Check after the fix: `Supabase` workflow with mode `diag` (tools/supabase/diag.sql, read-only transaction, counts only) showed every
  device that had a subscription approved (23 in the three books) opening its book again; a locked device re-adopts its key by itself
  (v2.js `poll` → obs_check) at its next opening or within 10 minutes.

- **One subscription per student and book (owner, 15 Nov 2026: "the student has 2 Surgery subscriptions, his phone still shows no
  subscription, and merging loses it; I want a permanent solution"; migration 026):** a phone gets a NEW device number whenever a book
  opens with empty storage (Safari and the Home-screen app of an iPhone keep separate storage, cleared site data, another browser);
  approving that number's request used to make a second subscription. Now `obs_grant` (Approve, Give, «New subscription») adds a device
  with no subscription to the student's existing subscription of that book (`obs_student_sub`: same phone, active, live first) and renews
  it; a new subscription is made only for a student who has none. Admin request card: «Add device only» (`obs_admin_add_device`: adds the
  device, end date unchanged, joined devices too) beside «Approve» (adds and extends). All merges go through `obs_merge_core`: latest end
  date, all devices, and the synced notes of both JOINED (`obs_jmerge`: objects key by key, lists of items united by id; before, the notes
  of the removed subscription were dropped). Duplicates that existed (same book and phone, then same sid) were merged by the migration.
  Student Master Review keeps the device numbers each book had while subscribed on this phone (`smr-devh`, up to 3) and passes them with
  `{smr:'devs'}`; `obs_auto_join` binds a new number to the subscription of an earlier number of the same book, replacing it when full.
  Tested on a local Postgres with the real functions (duplicates merged with notes joined, approve joins + extends, add-device keeps the
  date, a new student still gets a new subscription, full subscription replaced by the same phone's new number).
- **One phone = one device with Face ID / fingerprint (owner, 16 Nov 2026: "even if he opens from Safari the device must be one"; chose
  Face ID / fingerprint over a PIN; migration 027):** a passkey for `studentmasterreview.com` is kept by the phone (iCloud Keychain / Google
  Password Manager), the same in Safari, the Home-screen app and other browsers. Student Master Review (platform/js/app.js block "One phone =
  one device") offers it on Home and in Settings (panel «البصمة / Face ID»): a page where a book is subscribed turns it on (`pkReg`:
  `obs_pk_ch('reg')` → `navigator.credentials.create`, ES256, resident key, user verification → `obs_pk_register(dev, cred, x, y, clientDataJSON,
  devs)`); a new place opens with it (`pkLogin`: `obs_pk_login` checks rpIdHash, the user-verified flag, the one-time challenge, the origin
  https://studentmasterreview.com and the ECDSA P-256 signature IN SQL (`obs_p256_verify`, pure plpgsql, ~15 ms, tested against Node crypto),
  then joins each book's device number of the page to the student's subscription of that book (`obs_pk_code`: its own codes, else same sid /
  phone) and returns a token (`smr-pkt`); books opened later on that page join with `obs_pk_bind(token, …)`; a joined book frame is reloaded so
  it opens at once. Device numbers with the same passkey (`obs_devlink`) count ONCE in `obs_bind`'s device limit and the admin lists them once
  ("iPhone (Face ID)", `obs_admin_devlinks`). A not-subscribed book shows a small pill «مشترك؟ افتح بالبصمة / Face ID» (closed = 3 days).
  Works only on https://studentmasterreview.com (the passkey's site). Tested on a local Postgres + Chromium virtual authenticator: turn on in
  one place, open in a fresh place with a new device number → joined, book reloaded, one device in the count; replayed, tampered, wrong-site
  and made-up-challenge answers refused.
- **Same phone, same device with nothing to do (owner, 16 Nov 2026: "the Face ID card shows even on my Android phone; I don't like it; find
  a way that is automatic, no need to do anything from the student"):** the Face ID offers are switched off in the platform (PKAV never
  true; passkey code and migration 027 stay, unused). Each book's head script (second script of src/shell.html, the same in the three books)
  also keeps the device identity keys (the KEYS of the move script) in a cookie `smrid_<prefix>` on Domain=studentmasterreview.com
  (1-year max-age, renewed 4 s after opening, on pagehide and when hidden; Safari limits script cookies to 7 days, so a weekly visit keeps
  it). When the book's storage has no device id (`<px>-sdev`, Obstetrics `orr-dev`) and the cookie has one, the keys are restored before the
  app starts; the book then re-adopts its key by itself (poll → obs_check). An iPhone (iOS 17.2 and later) copies a site's cookies into the
  Home-screen app when it is added, so Safari and the installed app are one device. Android needs nothing (Chrome and its installed app share
  storage). A different browser, or a phone whose data was cleared, is still a new device (admin «Add device only»). Tested in Chromium:
  a fresh context with only the copied cookies opened the book with the same device number; a context without them got its own.


## New design, chapter by chapter (owner, 16 Nov 2026: "start Obstetrics chapter 1 in the new design … most content is from local resources:
## where a guideline differs put the local way as a side note as in Surgery, and do not change content unless necessary"; text 12 pt)
- **Chapter 1 done.** Pages of a rebuilt chapter carry class `nd` (`<section class="page mz cN nd">`); CSS block "new design, chapter by chapter"
  at the end of the main style in src/shell.html: one text size 12 pt (tables 11.5, boxes 11.5, box titles 10 pt; the page fill changes only
  spacing), numbered section titles = chapter-colour number tab with an arrow point (`.mh > span.mhn`, written into the page files) and a serif
  title (Source Serif 4 shipped as assets/fonts/sourceserif4-latin.woff2, family 'NB Serif') on a fading tint, open sections without a card
  frame, a sign before each box title (🩺 scenario, 🖼️ picture, 🔍 distinguishing, ⚠️ trap, 📋 protocol, 🔑 core). **Second pass (owner, same day: "the design is poor, space left for nothing, box shape and text place are bad"):** every box is full width with a coloured title band across its top (owner's box colours: scenario teal (16 Nov 2026: red read as danger; the answer sits in its own tinted strip), picture green, distinguishing purple, protocol blue, trap orange) and the text under it, side-by-side boxes (`.xrow`, `.two`) are stacked, gaps between blocks are 16 px, and on `nd` pages the page fill adds NO extra gap between boxes (owner: "don't leave big space between box and box"; fixed 14 px between blocks, 10 px between stacked boxes); the spare room goes into line spacing, paragraph spacing, table rows and box padding (`--ft` ≤ 4, fillPage `ND`); planned with KEEP=30 (chapter 1 = 28 pages, most pages end about 60 px above the footer). **Local practice:**
  `<div class="box loc"><div class="bh">Local practice</div><p>…</p></div>` (green bar, 🏥) inside the box or section whose text now
  follows the guideline. Content kept; only these corrections (listed for the owner): hCG rise ≥ 35% in 48 h in a viable pregnancy (older
  63–66% missed normal pregnancies); CRL ≥ 7 mm without heartbeat confirmed by a second opinion or a repeat scan ≥ 7 days later (NICE NG126);
  NSAIDs avoided from 20 weeks (FDA 2020); IPTp-SP from 13 weeks at every scheduled visit ≥ 4 weeks apart, ≥ 3 doses (WHO), with the local
  two-dose practice as a Local practice note. In 1.2 the "when each sign becomes positive" chart now comes before the signs table (page balance).
- **Planning a rebuilt chapter:** `python3 tools/merge_pieces.py <topic keys>` (BEFORE planning; never after: it gathers divided pieces back),
  `python3 build.py && node tools/measure_blocks.js` (Node version of measure_blocks.py), then
  `EVEN=1 TOPICS="<keys>" KEEP=45 SPLITMIN=0 SPLITFR=0 python3 tools/paginate.py --apply`, `python3 tools/chapter_covers.py`, build,
  `node tools/fill.js`, build. `EVEN=1` (new design): after the emptiest page, the other pages are also evened out (sum of squared gaps), and a
  table may continue on the next page with ≥ 2 rows each side (header repeated); the planner may now use up to twice the old page count.
  Chapter 1: 21 → 27 pages (pc 10, dx 7, anc 10), every page ends about 60 px above the footer. Locally build.py needs a 32-byte base64 key
  file for checking only (`OBS_KEY_FILE`); the deploy uses the real key from GitHub secrets.
- **Full pages (owner, 16 Nov 2026: "why you left this empty space" on 2.2):** spreading the free room evenly left ~200 px empty on every page of
  a topic (table pages cannot absorb it). Now with EVEN=1 the last page of a topic is not charged until it is more than 60% empty, so every
  other page is filled to the foot and only a topic's last page ends short. Two plain bullet lists side by side were joined into one list.
- **Chapter 3 done (16 Nov 2026)** in the same design and flow (35 → 45 pages; nd_colours and paired-list join applied). Corrections, local way as a
  Local practice note where it differs: hCG rise ≥ 35% in 48 h; missed miscarriage confirmed by a second opinion or repeat scan ≥ 7 days;
  threatened miscarriage with a previous loss: vaginal micronised progesterone 400 mg twice daily to 16 wk (NICE 2021); recurrent miscarriage ≥ 3
  losses, not necessarily consecutive (RCOG 2023); cerclage removed 36–37 wk (local 37–38); anti-D for miscarriage/ectopic only from 12 wk, 250 IU
  (NICE 2025; local: after any loss ≥ 10 wk, partial mole, surgical evacuation); APH and abruption from 24 wk (local 28 wk); praevia: RCOG 2018 terms,
  elective CS 36–37 wk (local 37–38); third stage: uterine tone checks instead of routine massage (WHO); twins DCDA 37 wk, MCDA 36 wk (NICE NG137; local
  38/37; question mp-6 key changed to 37 weeks); SGA with normal Doppler born at 39 wk (RCOG 2024; local 37–38); ECV with oligohydramnios a relative
  contraindication. Matching flashcards, questions, content/rr cards and the Rapid Review pages were updated in place (the RR layout tool
  cards.js now asks for 49 pages instead of 25: not re-run; check it before using it again).
- **Chapter 4 done (16 Nov 2026)** in the same design and flow (42 → 55 pages; nd_colours, list join, nd_labels, nd_figs; Rapid Review cards
  nl ol ptl prom pp iol br mal rewritten as short topics; Rapid Review 73 → 80 pages). Corrections, local way as a note where it differs: breech
  perinatal death 0.5 per 1000 (planned CS) vs 2 per 1000 (planned vaginal), was written as % (RCOG); vaginal breech EFW 2.0–3.8 kg (RCOG 2017;
  local 2.5); induction for prolonged pregnancy from 41+0 wk (NICE 2021; local 41+3); third stage tone checks instead of routine massage (WHO);
  cerclage removal 36–37 wk; ventouse contraindicated before 32 wk, care at 32–36 wk (RCOG); misoprostol for a live term fetus also 25 µg oral
  2-hourly (WHO 2022 prefers oral); "in Sudan" → "locally". Matching flashcards and questions updated.
- **"Sudan" wording (owner, 17 Nov 2026: "yes" to changing it across the book):** practice and protocol mentions became "local practice",
  "national protocol" or "malaria area / endemic area" in pages, flashcards (section label "Sudan" → "Local practice"), questions, drugs.json and
  meta. Facts about Sudan as a country stay (MMR 256, lifetime risk 1 in 91, leading causes of maternal death, P. falciparum, rheumatic heart
  disease commonest, patients from rural Sudan, the Ministry of Health in the references).
- **Rapid Review as a short topic (owner, 16 Nov 2026: "not as detailed as the topic, not as short as now; like a summary for someone who
  knows the topic and has an exam coming; every exam point, as points"):** chapters 1–3 cards are `content/rr/<topic>.json` = {"lead": html,
  "f": [[section title, "fact · fact · …", {"sc": [...], "tr": [...]}], ...]}: sections follow the topic's own headings, one fact per line,
  exam scenarios and exam traps inside their section. tools/rapid_review/cards.py `rq3` turns them into units (title + opening line kept with
  what follows; facts in pieces of up to 4 lines so a section may continue on the next page); cards.js packs units (it now opens the reader
  first: the new app hides it, and every page measured 0 px, which was why it asked for 49 pages); `python3 tools/rapid_review/fit.py` adds
  or removes x9 pages, writes and relabels them. Flow: build → cards.py → cards.js → fit.py → build → fill.js → build. CSS block "Rapid Review
  as a short topic" (12 pt, numbered tabs as in the rebuilt chapters). Older cards (chapters 4–7) keep the compact style until those chapters
  are rebuilt. Rapid Review 25 → 73 pages. Pictures in their own column beside text (`.mrow > .mb.bare figure.bf.solo/side`) now fill the column.
- **Picture rows (owner, 16 Nov 2026: "most pictures look small and their area is not well organised"):** on `nd` pages every floated or
  side picture is a full-width row (`figure.bf.frow`: pictures enlarged to about 205 px high and centred, caption in a 200 px column beside them,
  light chapter-tint panel); a floated picture moves after the text it was beside; labels on pictures keep their places. `python3 tools/nd_figs.py`
  (run on each rebuilt chapter, then re-plan its pages). Chapters 1–3 re-planned after it. Second pass (owner: "no empty space around the picture; the words big and clear"): pictures up to
  250 px high and as wide as the row allows (H 250, AREA 520), the caption takes the rest of the row (11.5 pt), labels on pictures 10 pt.
- **Labels on pictures (owner, 16 Nov 2026: "the label line covers the finding; no need to repeat the same label"):** `python3 tools/nd_labels.py`
  (rebuilt chapters, before nd_figs.py): pointer lines stop 9 px before the finding (no dot), a label written twice on one picture is kept once
  midway with a line to each finding, every label is kept inside its picture and clear of the a/b/c tile; labels are 9.5–10 pt and wrap on narrow pictures.
- **Rapid Review chapter colours (owner, 16 Nov 2026):** the rq3 parts take their own chapter colour (vars added to the `.page .rrc.cN` rules)
  and the chapter band is larger (96 px, number tile, 19 pt serif title).
- **Box colours (owner, 16 Nov 2026: "some box has bad colours and background"):** in diagrams of `nd` pages every box that holds text is a light
  chapter tint (or white) with a chapter-colour edge and black text (no navy, orange or teal boxes with white/purple text): `python3 tools/nd_colours.py`
  (run it on each newly rebuilt chapter; charts and unframed bands are left alone). Ladders (Mild/Moderate/Severe) are graded tints of the chapter colour.
- **Chapter 2 done (16 Nov 2026)** in the same design and flow (47 → 63 pages). Corrections, each with the local way as a Local practice
  note: pre-existing diabetes planned birth 37+0–38+6 wk (NICE NG3; local 38–39); gestational hypertension / pre-eclampsia without severe
  features delivered at 37 wk and BP target 135/85 (NICE NG133; local 38 wk); IPTp-SP as in chapter 1 (WHO; local two doses); obstetric
  cholestasis per RCOG 2022: bile acids ≥ 19 µmol/L random, birth by 40 wk (19–39), 38–39 wk (40–99), 35–36 wk (≥ 100), vitamin K only if
  the PT is prolonged or there is steatorrhoea (local: fasting > 10, 39/38 wk, vitamin K for all).
- **Chapter 5 done (17 Nov 2026)** in the same design and flow (21 → 28 pages; Rapid Review cards cp ui afe sd as short topics).
  Corrections, local way as a note: cord prolapse before the limit of viability is 24 wk (RCOG; local 26 wk; card and question mp
  explanation updated); diabetes in 5.4: planned birth 37+0–38+6 wk pre-existing, by 40+6 wk gestational (NICE; local 38–39 wk);
  cord arterial pH < 7.20 = acidaemia (was 7.25); volatile agent "sevoflurane or halothane"; "GA" in chapter 5 marked as general
  anaesthesia (it showed "Gestational age"). Pictures that sat small beside a box in a `.photos` pair became picture rows under the box.
- **Picture rows never share a line (owner, 17 Nov 2026, breech manoeuvres table squeezed beside its picture):** on `nd` pages a `.photos`
  holding a `figure.frow` is stacked (CSS before "Rapid Review as a short topic"); topics eb ap pph mp br mal re-planned.
- paginate.py: a page never starts with a Local practice note (`box loc`); it stays with the text it qualifies.
- **Rapid Review cap removed (17 Nov 2026):** tools/rapid_review/cards.js stopped at 80 pages, so after chapter 4 the Rapid Review lost
  chapters 5–7; the limit is now 300. Rapid Review = 98 pages.
- **Chapter 6 done (17 Nov 2026)** in the same design and flow (28 → 34 pages; Rapid Review cards np ps pmd mm as short topics; Rapid
  Review 109 pages). Corrections, local way as a note: endometritis first line clindamycin + gentamicin (WHO), ceftriaxone + metronidazole
  as the alternative and Local practice note (flashcard reworded, key kept); "In our hospitals" removed from the HIV feeding row (6.1) and the
  2.12 box title (now "Infant feeding (WHO)"); "GA" after anaesthesia fixed. The 6.2 day-of-onset chart is capped at 630 px wide so its
  section fits the opening page.
- **Obstetric drugs archived (owner, 17 Nov 2026: "I am planning to shift them to the House Officer handbook; for now archive it as we did in
  Surgery drugs"):** the 15 pages (y00_drcover … y14_dr14), content/drugs.json and the pictures drcover.jpg / drpic.jpg are in
  `archive/house-officer-handbook/obstetric-drugs/` (README with the way back); the pages were removed with tools/delete_page.py (book 515 → 500
  pages). The app hides everything about the drugs by itself while no `y0…` page exists: Resources row and help line (v2.js `idxOf(/^y0/)`),
  search place (v2.search.js), contents rows (shell.html filters entries with no page), build.py `drp` 0, fix_contents.py and poster_pages.py
  skip the drugs. tools/help_shots.js now sets orr-btour / orr-chz so the book guide does not cover the manual screenshots (pictures re-taken).
  The owner's user-guide poster ug_4 (Resources) still shows the drugs: it is his picture.
- **Chapter 7 in the new design, pictures checked (17 Nov 2026; owner: "fix all mistakes, choose the best picture, delete any wrong picture"):**
  class `nd`, numbered titles, nd_colours / nd_labels / nd_figs, re-planned (chapter 120 → about 145 pages). Every figure with 3 or more pictures
  (or a labelled sequence) is a full-width row with the caption underneath (`figure.bf.frow.fwide`, pictures one height, ≤ 700 px; CSS before
  "a picture row never shares a line"); the old strips ran off the page edge. Removed as wrong (AI pictures): the normal-delivery photos
  (flexion, perineal guard, cord check, restitution, shoulders, body: the head came out above the pubis), oxytocin IM (injected the abdomen,
  caption says thigh), placenta maternal surface (showed vessels), suprapubic pressure (CPR hands on the upper abdomen), all fours (baby already
  born), the station panel of the VE figure (finger outside the body), the urine protein panel (wrong strip values), the AI pregnancy wheel.
  Owner's replacements: assets/img/oh_wheel_real.jpg (7.2), ond_mechanism.jpg (8 stages of the mechanism of labour, 7.7 "Hand positions"),
  oem_mcr_suprapubic.jpg (7.9 manoeuvres). Not used: his TrialEx and "Health is Wealth" pictures (copyright marks / logo). Captions fixed:
  LMWH (no needle angle), breastfeeding attachment. Figures renumbered in reading order. "GA" before RSI = general anaesthesia.
- **Chapter 7 checked and finished (17 Nov 2026):** corrections to match chapters 1–6: no anti-D before 12 wk (NICE 2025; local 250 IU from
  10 wk), IPTp from 13 wk ≥ 3 doses (WHO), third stage uterine tone checks instead of routine massage (table, caption, drill diagram, Arabic
  line), ventouse not before 32 wk (care 32–36), cord arterial pH < 7.20, caesarean "after viability" with no 28-wk number, a "Guideline note"
  on the WHO Labour Care Guide (active phase from 5 cm, no alert/action lines) in the partogram station. Six questions had broken blood
  pressures ("130/8 mmHg0 mmHg"): fixed in qbank.json. Spotter grids (7.10) cut into rows of four so pages can break between rows; the
  owner's pregnancy wheel 215 px so 7.2's section fits its first page. Rapid Review cards of the 11 OSCE topics rewritten as short topics
  (Rapid Review 125 pages).
- **Missing chapter 7 pictures solved without the owner (17 Nov 2026; owner: "solve the problem yourself"; image apps refused birth pictures):**
  open-licence picture from Wikimedia Commons: thigh IM injection sites (BruceBlaus, CC BY-SA 4.0, credited in the caption) for oxytocin 10 IU IM
  (assets/img/ond_im_site.jpg). Drawn diagrams (SVG in the chapter colours): placenta maternal surface (lobes and grooves, no vessels) in 7.7; cord clamping: the owner's cartoon assets/img/ond_clamp_cut.jpg (two clamps, scissors between; Figure 7.7.5); the AI photo ond_clamp.jpg (cord out of the mother's abdomen) and a drawn diagram were rejected;
  urine protein pad colour scale with the correct values (trace 0.15, 1+ 0.3, 2+ 1.0, 3+ 3.0, 4+ ≥ 20 g/L) in 7.4. Station on VE already has its
  own diagram in 7.5. Delivery hand positions and all fours: no accurate open picture found; the mechanism picture and the step table cover them.
  Commons hosts commons.wikimedia.org and upload.wikimedia.org were added to the environment; upload.wikimedia.org answers 429 to this shared
  address most of the time (downloaded files are in the scratchpad only). Candidates found but not used: Mottet et al. 2017 simulator photos
  (CC BY 4.0; their technique delivers the anterior arm, not the book's posterior arm step), Blausen crowning (shows the face first, i.e.
  occipito-posterior). Picture groups made only of picture rows are unwrapped so pages can break between pictures; old small "solo" pictures in
  chapter 7 became picture rows; any multi-picture figure wider than 430 px is a full-width row with the caption below (also 5 pages of ch 1–2,
  where captions were cut off). Checked: no element of any page runs past the page edge (scratchpad ovf.js).

- **Short lists in two columns (owner, 17 Nov 2026: "this ugly space"):** the OSCE "Examiner marking points" were several narrow unlabelled lists
  one under another, leaving the right half of the page empty. Consecutive short lists (items ≤ ~80 characters) in chapter 7 are now ONE list
  `ul.g2` shown in two columns (CSS before "Rapid Review as a short topic"); 7.1's five lists became a table "Area | Marking points" with a
  label per group. A picture had landed inside the last step of a `.ladder` (7.2 kick chart beside the PPROM step): figures never go inside a
  ladder step; the same happened inside a «What to say» box in 7.9 (newborn pictures in the Arabic line): every page was checked with a script and no picture now sits inside a text line, table cell, list item, step or say-box. Plain words (17 Nov 2026): "Marks hinge on", look-alikes, commoner, plateaus, undelivered, stale, jittery, errs, earns, floods,
  perplexed, deluded, fooled, extras, bloods, tummy … replaced across pages, Rapid Review, cards and questions.

## اشرح لي: the learning platform (owner, 17 Nov 2026: "make the library a full learning platform … better than all of them")
Student Master Review (platform/) is now **«اشرح لي»**: courses built from the three books, lesson player, learning paths, events, lecturers,
student community, My Library with collections, favourites, history, achievements and certificates, About (details in platform/README.md).
Real data only; nothing downloadable. Each book answers `{smr:'open', topic, tool}` with `window.__smrOpen` (src/v2.tools.js, ported to the other
books). Work is on branch `ccr-38b3f943-ba1ode` (preview https://ccr-38b3f943-ba1ode.student-master-review.pages.dev) until the owner approves.

## اشرح لي (Ishrah Li), the separate learning platform (owner, 17 Nov 2026)
**22 Nov 2026: the books are moving INTO this platform (SMRA) on studentmasterreview.com: read `ishrah/PLAN-one-platform.md` before changing the books, the old platform or the domains.**
Lives in `ishrah/` with its own instructions: read `ishrah/CLAUDE.md` before working on it. It does not touch the books, Student Master Review
or the books' Supabase. Branch `ccr-38b3f943-ba1ode` (preview https://ccr-38b3f943-ba1ode.ishrah.pages.dev) until the owner approves.

## Print book (owner, 29 Nov 2026: «a PDF to print for students: A4, fair pages, nothing missed, easy language; some colour, not too much; OSCE in the same book»)
- `python3 tools/print/build.py <chapters…>` reads the SAME content/pages as the app, joins every section, table and list the app split
  between pages, and writes build/print/obs_print.html for A4: ONE text column (owner, 29 Nov 2026: the first two-column draft was
  «very very bad: empty space, bad lines, distortion»; Chrome's column balancing left blank areas before every wide table or drawing), Source
  Serif 10 pt justified with no hyphenation, chapter opening = the chapter picture with its title + its topics, topic band, numbered section titles
  (1.1.2), tables with chapter-colour rules and a tinted header row, boxes with a light background and only their title tag coloured (scenario
  teal, picture green, distinguishing purple, trap orange, protocol blue, local practice green), two short boxes of close height side by side
  (`.pair`), each picture row one height (≤ 52 mm, as wide as the text allows), drawings wide enough for 7 pt labels. Tap meanings become text:
  an abbreviation is written in full the first time in a chapter (not when the sentence already says it or it sits inside brackets); the
  book's Abbreviations list comes before chapter 1 and one Glossary after the last chapter (owner, 2 Dec 2026; see «The book's lists» below). Each page is printed on its own sheet (`.sheet`, @page margin 0) with a running head naming that page's own
  chapter (`data-head`) and its page number; chapter covers have neither. `node tools/print/render.js` takes no argument any more.
- `node tools/print/render.js` → build/print/obs_print.pdf (Chromium, A4, running head, page numbers). The pages are made by
  OUR OWN page maker `tools/print/paginate.js` (owner, 29 Nov 2026: «a main title starts at the end of a page; information starts on a new
  page as one line»; Chrome's own breaking ignored «keep with the next» and every CSS rule moved the blank space elsewhere): each chapter
  becomes `.pg` sheets of exactly one A4 text area. A paragraph is cut between lines (≥ 2 lines each side, caretRangeFromPoint + Range),
  a list between items, a table between rows (header repeated), a long box between its parts (title + ≥ 2 rows stay), the abbreviation and
  glossary grids between rows. Topic bands, section titles and a short sentence before a table/list go with the start of what follows
  (a topic band needs 70 mm under it, else it opens the next page), and a block that opens the next page takes along titles left at the foot
  (`turnFor`). A picture, drawing, short box or pair that does not fit lets the following paragraphs/lists/tables fill the page first (never
  past a title), or a picture gets up to 25 % smaller, or a pair comes apart. Leftover room is shared between the blocks of the page (≤ 4 mm
  each). render.js writes each topic's page into the chapter cover and prints the pages still ending more than 15 mm short.
- `python3 tools/print/rrcheck.py <chapters…>` lists Rapid Review facts not found in the chapter text (build/print/rrmissing.json): the
  print book has no separate Rapid Review; anything missing must be written into its topic first (chapter 1: none missing).
- Every chapter opens with a cover page of its own (owner, 29 Nov 2026: «cover page on its own page»): the SMRA logo (ishrah/img/mr/logo-smra.webp) + book name, Chapter N, title,
  the chapter picture filling the page, «In this chapter» with each topic's page (render.js reads the hidden mark qT<no>q of every topic band
  and writes the page numbers in; two columns when there are more than 5 topics).
- **Front matter (owner, 29 Nov 2026: «where are the book cover, about the authors, the contents…»):** the app's own front pages (cover,
  About the authors, About this edition, Reviewers, References) as 300 dpi pictures made from the review copy by
  `OBS_KEY=<any 32-byte base64 key, checking only> python3 build.py && node tools/print/front_shots.js` (build/print/front/*.png; the app page
  has the A4 shape; the old round OB seal of their banners and of the Reviewers line is replaced by the SMRA emblem ishrah/img/mr/smra-mark.webp,
  owner 29 Nov 2026: «I see the old logo on pages such as the authors»; the app pages themselves still show the OB seal), then a Contents page with the print page numbers (render.js reads the chapter covers and topic bands after paging).
  render.js prints build/print/front.pdf (no margins, no running head) and build/print/body.pdf (page numbers from 1); tools/print/merge.py
  joins them into obs_print.pdf. The app's how-to pages (about the app) are not printed.
- **Boxes in print (owner, same day: «the distinguishing card looks bad: the answer at the end with nothing showing it belongs to the text»;
  «clinical picture cards look bad and disorganised»; «the labels on pictures do not show things exactly; a label like umbilicus is not
  needed»):** distinguishing rows are «clue · · · · → answer» (dotted leader, arrow); a clinical picture of more than three parts (or long
  parts) is a list with + before each part and = before the answer; picture labels use the app's dark tags with their pointer lines, and
  labels everyone knows (OBVIOUS in build.py: Umbilicus) are dropped with their lines; two boxes sit side by side only when their heights are
  within 25 %.
- **Table headers (owner, 29 Nov 2026: «the table title bar text looks disorganised»):** the app's phone column widths are dropped, the
  table sizes its own columns, a header of up to 30 characters stays on one line (`th.nw`), headers are centred vertically; a table
  continued on the next page keeps the column widths of its first part (paginate.js sets a colgroup before splitting).
- **Light print (owner, 29 Nov 2026: the printer asked for fewer colours; owner: «light colours, especially fewer solid bars and heavy
  areas; do not reduce so much that the book loses its design»; a black-and-white edition was started and dropped):** no solid colour
  fills: the topic number, box title tags, answer tags and picture letters are outlined in their colour on white; picture labels are white
  tags with dark text; table rules thinner and header rows the lightest tint (`--ch-tint-2`). front_shots.js turns every dark panel of the
  app's front pages (navy banners, «كلمة في حق المؤلفين», «شكر وتقدير», the authors' caption) into a light navy tint with dark text; the book
  cover is left as it is.
- **Boxes, final look in print (owner, 29 Nov 2026: «the clinical picture cards are distorted again»; «leave the bars in nice design but no
  need for the inside text to be coloured»; «use better colours than these greens and purple»):** box title bars filled in their colour
  with white text, everything inside a box black (answers, arrows grey). Print box colours come from the cover's navy and gold: clinical
  scenario navy #1f3a5f, clinical picture maroon #8c2f39, distinguishing features steel blue #2f6690, exam trap / caution rust #b4471f,
  hospital protocol slate #3f4d5f, next step #2f6690, local practice taupe #6b5a48, core boxes the chapter's dark colour (owner rejected
  green, purple, then «the yellow one»; the app keeps its own colours). Box design A (owner chose it from A band / B edge / C tag):
  white box with a fine border, a full-width colour band on top with the title in white, the text inside black. Every clinical picture
  card is ONE flowing line (`p.eqs`): «finding + finding + finding = **answer**» (owner: «no need to put each small text on its own line
  and then all of them equals Dilution»: no list, no separate answer panel, no wasted space).
- **Black-and-white chapter pages (owner, 29 Nov 2026: «the pages still look coloured; keep the chapter pages white and black, only specific
  things coloured; reduce the density of the design-A bars»):** last CSS block of build.py: headings, section numbers, tables (dark grey
  rules, light grey header row), bullets, ladders, picture letters and captions are black / grey; colour stays only on the photos and
  drawings, the topic band's thin chapter-colour frame, and the box title bars, now a light tint of their colour (`color-mix` 11 %) with the
  title in that colour. Chapter covers and the front pages keep their colours.
  Titles keep a light designed colour (owner, same day: «the titles can get nice design and somehow coloured»): topic title = small filled
  chapter-colour number tile + title in the chapter's dark colour + a 1.2 pt chapter-colour line under it; section titles = number in the
  chapter colour, title in the dark chapter colour, a 0.8 pt line under it fading from the chapter colour to nothing. The hidden page marks
  (qT / qH) are gone: render.js reads topic pages from the page DOM.
- **One design for every chapter (owner, 29 Nov 2026: «nice colours; all chapters the same design, not like the app; better bars»):** the
  print book no longer uses the app's chapter colours: every chapter gets `PRINT_PAL` (build.py; navy from the cover: --ch #1f3a5f,
  --ch-dark #14263f, --ch-mid #4a6a92, light tints), also its cover page and Contents band. The colour is in the BAR SHAPES, the title
  text stays black (owner, same day: «not text colour, I said bar design and shape»): topic title = navy arrow-shaped number tab (white
  number, clip-path) running into a light navy bar with a rounded end; section title = small navy arrow tab with the number, the title on a
  light navy bar fading to the right; box title bars = a light tint of the box colour with a small solid arrow of that colour at the start
  and the title in black; a soft border in a tint of the colour.
  Owner's colour choice (same day): title bars light blue (tab #5b9bd5 with a white number, bar #e4f0fa; `--tb` / `--tbl`), clinical scenario
  light green (#4caf6e: light green bar, green arrow). Then (owner: «distinguishing, pseudocyesis, hospital protocol bar colours I didn't
  like»): distinguishing apricot #e8892b, key-point boxes (core, e.g. Pseudocyesis) periwinkle #5a6fd6, hospital protocol teal #1a9a9a,
  exam trap / caution light red #d64545, next step sky #2b8fd6; clinical picture maroon #8c2f39; local practice rose #e0528f (owner: the taupe looked greyish).
- **Less congested, cleaner lists (owner, 29 Nov 2026: «what are those lines in the orange table; the word definition page looks
  disorganised; this page and others look congested»):** boxes are never put side by side any more (`pair_boxes` not called);
  distinguishing rows are two columns, clue | → answer, no dotted leader; the book's lists are under letter headings A, B, C (`lettered()` in
  build.py; layout since 2 Dec 2026 in «The book's lists» below); more air everywhere (line height 1.55, wider margins around boxes, tables, figures and section titles; table
  cells 1.9 × 2.8 mm). paginate.js `spread` sets the extra space with `!important` (the airy CSS uses !important) and up to 9 mm per gap, so
  pages end level. Chapter 1: cover + 26 pages.
- **Topics start on a new page; no stretched gaps (owner, 30 Nov 2026: «the spaces between boxes are big; some big titles start badly, some
  text ends on another page and then a big title begins»):** paginate.js opens a new page for every topic band (`.tt`, also «Words
  explained» and Abbreviations) and does NOT spread space on the page a topic ends on; elsewhere at most 3 mm extra per gap (SPREAD); box
  margins 4 / 4.5 mm. A topic whose last page would be less than 35 % full is laid out again a little tighter (render.js second pass:
  `window.__tight` → class `.tg` on that topic's blocks: smaller paragraph, box, table and figure margins, line height 1.47), so it ends on
  its own page (chapter 1: 1.2 went from 7 pages, the last 15 % full, to 6). render.js prints each topic's pages and last-page fill. Table header rows are in the same light blue (`--tbl`, blue top rule 1.4 pt, owner: «the table bars
  look grey»); every cell has a visible 0.55 pt blue-grey grid line (#a9bccf; owner: «lines inside tables must be visible»). A tap meaning
  that has its own brackets is written with a comma («SpO₂ (oxygen saturation, pulse oximetry)»). paginate.js `fits` ignores the last
  block's bottom margin (a table that fitted was sent to the next page and left 7.5 cm empty).
- Chapter 1: cover + 22 A4 pages (with «Words explained» and the abbreviations list), after 6 front pages (28 app pages).
- **About 200 pages (owner, 1 Dec 2026: «make it about 200 pages or a little more; keep the facts as much as possible, reduce the wording,
  the unnecessary pictures and other things»; the app keeps its full text).** The whole book in print was about 460 A4 pages (ch1 26, ch2 68,
  ch3 53, ch4 55, ch5 29, ch6 32, OSCE 191, abbreviations 2). A shortened text per topic lives in `content/print/short/<topic id>.html`
  (print only; build.py `short_blocks` uses it instead of the app pages): `<sec t="Title">` sections (numbered in order), plain p / ul.b /
  table.t (td.hl row labels) and app boxes; `<fig n="k"/>` copies the k-th figure of the app topic. Abbreviations and the app's word meanings
  are marked again from the app text of the topic, so first-use spelling out, «Words explained» and the abbreviation list still work.
  Rules used: every fact and number kept; Clinical picture and Clinical scenario boxes dropped (a fact found only there goes into the text);
  distinguishing rows folded into the text or tables; intros cut to the essentials; drawings that repeat a table or the text dropped (the
  eight-contact and Td schedules written as sentences); photos only where they teach. Chapter 1 done: 26 → 16 pages (8,200 → 4,000 words); chapter 2: 68 → about 34 (12,700 → 8,900 words; it was already in note form, so most of the saving is the boxes and drawings, whose facts went into the text); chapter 3: 53 → about 20; chapter 4: 55 → 25; chapter 5: 29 → 14; chapter 6: 32 → 16; chapter 7 OSCE (owner: «shorten OSCE to about 50 pages»): 191 → about 55 (Arabic kept only in the general frames: opening/closing, history frame, communication, counselling frame; the condition stations are English «Ask | Points toward» or «Tell her» tables; most photos dropped, kept: breech types, MSV, degrees of inversion, McRoberts, the four grips, VE positions, case C partogram, late decelerations, the mechanism of labour; spotters = two picture tables made by tools/print/mkosp.py from the app's .spot cards, CSS table.t.spt). **Whole book 184 PDF pages** (1 Dec 2026: 5 front pictures + 2 Contents + 177).
- **Fonts in the PDF (owner, 1 Dec 2026: «the text and the page are distorted, missing pages at the beginning»):** Chromium embedded Inter (CFF)
  and Source Serif 4 (variable) as Type 3 fonts, which phone viewers and printers draw badly. The print CSS now uses static TrueType files in
  assets/fonts/print (tools/print/fonts_ttf.py: full Inter from the system's fonts-inter converted to TrueType; full Source Serif 4 static
  TTFs from adobe-fonts/source-serif, OFL; Cairo for Arabic, also in every font chain because some table headers are Arabic). Check:
  `pdffonts build/print/obs_print.pdf` must list only «CID TrueType». The front pages are pictures that must be made first, or the PDF starts
  at the Contents: `OBS_KEY_FILE=<a random 32-byte base64 key file, checking only> python3 build.py && node tools/print/front_shots.js`
  (now in the navy palette, the original cover). render.js sets a tightened topic back to normal when tightening left its last page emptier.
  **Page size (owner, 1 Dec 2026: «text doesn't fit the page»):** something wider than A4 on the page made Chrome shrink every printed page
  to about 83 % (footer at 81 % of the height, side margins 14 mm). The cause was three pictures without label boxes (`.fp > img`: McRoberts,
  the four grips, the mechanism of labour) shown at their natural size; build.py `size_pictures` now sizes them too (`.fpi`, ratio read from
  the file). render.js STOPS with an error when anything on a sheet is wider than the page, and prints with preferCSSPageSize + scale 1; check: `pdftotext -bbox` of a page puts «Student» (footer) at about y 810 pt and the text at x 48 pt.
- **Bigger text, room used inside the text (owner, 1 Dec 2026: «in general the text is small»; «why is the text forced up there, small and
  congested, while there is empty space on the same page»):** body 10 → 10.8 pt, tables 8.8 → 9.7 pt, boxes 9.4 → 10.3 pt, section titles
  12.4 pt, captions 9.1 pt. **Gaps stay small and fixed** (owner, same day: «annoying space between boxes or between a title and the first
  line»): title → text 2.4 mm, table margins 2.4 / 4 mm, boxes 3.4 / 4 mm, at most 1.5 mm added between blocks (SPREAD). Spare room goes into
  the TEXT (CSS block at the end of build.py's CSS): `--lx` for a whole topic (render.js, 0–5: text up to +2.2 % per step, a little more line
  spacing) and `--px` for one page (paginate.js, 0–2.5 by binary search: line spacing and a little paragraph / list / table-row spacing).
  render.js lays the book out up to 9 times: a topic whose last page holds only a few lines is tried tighter (.tg, kept only when it saves
  the page); a topic whose last page is under 85 % full is loosened one step at a time as long as it keeps its number of pages. A chapter's
  «Words explained» counts as a topic (W<n>). Dense paragraphs of 3+ labelled parts became bullet lists (tools/print/listify.py); the
  thromboprophylaxis risk tiers are a table. Whole book 201 PDF pages (7 front + 194); every topic's last page is 66 % full or more.
  Full print: front_shots → `python3 tools/print/build.py 1 2 3 4 5 6 7 && node tools/print/render.js`. Check after writing a topic: python3 <scratch>/numcheck.py style (every number of the app topic present in the short text, except worked examples and section numbers).
- **Plain language for first-time readers (owner, 1 Dec 2026: «aspirin if one … not everyone is able to understand such things, especially
  if it is the first time … in the book I want to avoid such confusions»):** every print topic (chapters 1–7, content/print/short) was
  rewritten so that a student reading it for the first time understands it: no clipped phrases («aspirin if one», «X → Y», «e.g.» chains,
  lines of items joined by « · »); complete sentences («give aspirin if she has one major risk factor»), tables with header rows for
  schedules, doses, severity and «ask → points to» (pairs split into their own rows), numbered steps for sequences (no list inside a
  numbered step: `.steps li` would number it), bullet lists for causes and findings, abbreviations written out in tables, «for example»
  instead of «e.g.», «partogram» everywhere. Facts and numbers unchanged (numcheck before and after the pass the same for every topic); the
  7.10 spotter cards were reworded in place (tools/print/mkosp.py would overwrite them and the hand-written «How to answer a spotter»), and
  the SFH card now says «more than 2 cm off the dates → scan» as in 7.3 (the app's card still says 3 cm). Whole book **248 PDF pages**
  (7 front + 241; it was 201): clearer wording takes room. Last pages under 66 %: the chapter word lists W1 and W2, and 7.11 (46 %).
- **The book's lists (owner, 2 Dec 2026: «organise all the abbreviations in one place at the beginning and tidy them, like a professional
  book; the word definition place I don't like its organisation»; then «the abbreviations take a lot of pages, organise and tidy them»):**
  **Abbreviations** is the first body section (before the chapter 1 cover) and **Glossary** the last (after chapter 7); the seven «Words
  explained · Chapter N» lists are gone. Abbreviations = every abbreviation the PRINT text uses (build.py `ab_scan`: the topic's final
  text, figures and tables too, matched against content/terms.json; plural folded into the singular, «HIV-positive» counts, «DOPE-A» does
  not), with its meaning in that topic (`by_topic`: AF = atrial fibrillation and, in the skull drawing, anterior fontanelle; PE =
  pulmonary embolism and pre-eclampsia, numbered when there are two). `content/print/lists.json` holds the tidy wording: `ab_fix`
  (short meanings, en dashes, mnemonics spelled out briefly), `ab_extra` (RCOG, NICE, U&E, hPL, aPTT, sFlt-1, PAPP-A … that terms.json
  lacks; a print spelling such as aPTT is also written in full in the text), and `gl`: one entry per glossary term (app term in lower case
  → [printed term, plain definition]: merged pairs such as mole/molar, praevia/placenta praevia, full eponyms such as Hegar's sign,
  definitions as sentences with «for example», «more than», «weeks»); a term not in `gl` gets an automatic tidy. paginate.js `columns()`
  lays out the columns itself (CSS columns lost entries H–M when Chrome printed them inside a fixed page): both lists in two columns,
  full pages fill both columns, a letter heading never ends a column, the last page uses the lowest column height that holds its entries.
  Owner, 2 Dec 2026 («the abbreviations look bad in organisation and tidiness»; three narrow columns wrapped most meanings): Abbreviations =
  a two-column table, 8.6 pt, 17 mm bold short-form column, one line per entry where it fits, a hairline under each row = 233 entries on 3
  pages; Glossary 9.6 pt, bold term, definition after it, later lines indented = 180 entries on 5 pages. Letter headings of both are light
  blue bars like the table headers (var(--tbl), blue left edge), text black. β-hCG is filed under B (`sortkey`).
- **Contents = one page laid out as in the app (owner, 2 Dec 2026: «organise the contents in the beginning as in the app, in one perfect
  page»; then «the colours are bad for printing»: the app's photo bands came out pink and heavy):** render.js builds it (front.html
  `.ctc`): a light header like the other front pages, an «Abbreviations» row, per chapter a heading bar in the print book's own colours
  (blue «CHAPTER N» tab with an arrow point + light blue bar with the title and «n topics · pages a–b», like the topic titles) over its
  topics as white tiles three to a row with a thin border (number on a light blue badge, title, page; all text black), a «Glossary» row,
  footer. No photographs, no colour gradients. The list is scaled (transform) to end 3 mm above the footer. Whole book
  **241 PDF pages** (6 front + 235).
- **Collages cut into labelled panels (owner, 2 Dec 2026: «such pictures are not visible well, you can cut them into parts and put them in
  a clear and nice order»):** build.py `SPLIT` lists the multi-panel pictures of the print book with a box per panel (in the original
  picture, leaving out the tiny labels and letters printed in it) and a label: ond_mechanism.jpg (8 stages of the mechanism of labour, 4 per
  row, its light blue background made white), ui_degrees.jpg (four degrees of inversion in one row; caption «Degrees of uterine
  inversion»), br_types.jpg (frank, complete, footling; the «© Pregmed» mark wiped). `split_pictures` (before `size_pictures`) writes the
  panels to build/print/img/ at every build and replaces the picture with rows of panels (thin frame) each with a numbered label under it
  (blue number disc + name); `size_pictures` skips these figures (`fsplit`). The other print pictures are single pictures (spotters, Leopold
  grips already separate, McRoberts). Whole book 242 PDF pages.
- **The owner's chosen pictures back in the print book (owner, 3 Dec 2026: «a lot of the pictures we removed are important; I want them in
  the book with the new organised way», 27 screenshots of app figures):** `<fig n="k"/>` lines placed in the section each picture explains
  (pc 3, dx 2, an 4, vt 2, dm 3, ht 5, eb 2/4/5, ap 2/3/4/6, pph 4/5, mp 2, nl 3, prom 1, cp 3, sd 1, oa 2/3, oe 2/3, ov 1–4; k counts every
  top-level `figure` and `div.fig` of the app topic, SVG boxes too: list them with a small script before choosing). New tag `<spots n="k"/>` =
  the k-th instrument row (`div.spots`) of the topic as one lettered figure (7.5: Cusco, Sims, speculum tray). A copied `div.fig` that wraps a
  captioned picture keeps only the picture (its note repeated the text). Figures are **numbered again in reading order per topic** (Figure
  7.3.1, 7.3.2 …; the app's numbers would skip). `size_pictures` sizes plain and labelled pictures of one figure together, and a picture row
  narrower than the text minus 62 mm gets its **caption beside it** (`fside`: number on its own line, thin rule, left-aligned), so single
  pictures no longer sit in a wide white band. `PIC_TALL` lets a picture with its own small labels print taller (ap_vasa_ill.jpg 80 mm).
  nl_mechanism.jpg (cardinal movements) is cut into its 7 labelled panels (`SPLIT`). Whole book 250 PDF pages; fonts still only CID TrueType.
- **Surgery print rules brought over, A4 design kept (owner, 11 Dec 2026: «these changes also I want them in the Obstetric pdf, I am going to
  print them … perfection level … real textbook standard»; chose «keep current A4 design»):** tools/print/paginate.js is now the Surgery
  page maker adapted to the A4 blocks (H = 262.6 mm): every topic opens a new page; a title never starts below 75 % of the page, and below 45 %
  only with its whole section or 142 px of it under it (a sentence that introduces a list or table counts only when it could start there and
  three items, rows or lines follow it; `GAPHUGE`: when moving the title on would leave more than 300 px empty it may stay up to 72 % with
  80–100 px under it); a section end that runs past the foot by less than 120 px is set a little closer on its page (`data-sq`, `--px` down to
  −2.5); a picture keeps the text that explains it (closer setting, picture up to 20 % smaller, or the picture beside its text: `sideBy`,
  `.fsb`); a table up to 55 % of a page is not cut unless that leaves more than 220 px empty (then 4+ rows may be cut, 2 rows on each side; 6+
  rows 3); tall rows are cut between their lines. **One text size**: render.js no longer sets `--lx` (text was up to 11 % larger in loose
  topics); the room left on a page opens only the spacing (`--px` ≤ 3.5, then ≤ 9.6 px before titles and around boxes, tables, pictures).
  render.js = the Surgery search (tighter topics, 7 cut heights × strict tables, moved page breaks, topic-end balance `pcut`, plan.json,
  `USEPLAN=1`, `REBAL=1`, `TAG`, `LAYONLY=1`, `DBG=<topic>`), every title on one line (`fitTitles`), and it STOPS when text runs past a foot.
  Chapter covers list only the topic names (no sub-lines). Pictures are drawn at most 1.3 × their file. No see-through layer in the PDF: the
  h2 fade ends in white, picture labels are solid white with no shadow, the SMRA logo and mark are put on white (`flat()` → build/print/flat/).
  Result: 251-page PDF (245 body pages), no title below 60 % with less than ~100 px under it, 44 mid-topic pages more than 60 px short.

## OSCE stations moved into their chapters (owner, 11 Dec 2026: «some topics feel repeated in the OSCE section, move and merge them»)
- App and print: PPH drill → end of 3.3 (pph), eclampsia drill → 2.5 (ht), shoulder dystocia drill → 5.4 (sd), cord prolapse drill → 5.1 (cp),
  normal delivery + episiotomy stations (old 7.7 ond) → end of 4.1 (nl), partogram + CTG stations (old 7.6 opc) → end of 4.2 (ol), each under its
  own sub-title (h2.mzsub) with page labels «… (OSCE station)»; operative delivery (oiv) is topic **4.9**; 7.6 = Newborn resuscitation (oem);
  chapter 7 = oa oh oe obp ov oem osp oco (7.1–7.8). Topics ond and opc no longer exist (47 topics). Moved app blocks have ids `<topic>:1000+old`
  (sub-titles `:999`); figures and section numbers of the changed topics were renumbered in reading order. Flashcards (by deck section),
  questions (oem-1/2 pph, oem-3/4 ht, oem-5 sd, oem-6 cp; ond → nl, opc → ol; all moved to their chapter's group) and Rapid Review sources
  (content/rr) follow their topics; platform/js/courses.js obstetrics part refreshed. Done with a one-off script, then merge_pieces,
  measure_blocks.js, paginate (EVEN=1 … TOPICS="ht pph nl ol cp sd oem"), chapter_covers, the Rapid Review flow and fill.js.
- Reviewers (owner, same day): رحمه حسن and مهج مجاهد (جامعة شندي) replace الحسين ابراهيم and محمد عوض احمد عمر on page 004 and the poster
  ab_reviewers.jpg (cards re-arranged: 7 small cards, the last centred; the new name drawn in Cairo Bold).
- Print only (owner: «the book print features go only to the PDF»): **each chapter has its own light colour** (build.py `CH_LIGHT`, `ch_pal`:
  --tb tab, --tbl light bar, --tbline table grid; titles, table headers, list letters); **a glossary after each chapter cover** (`ch_glossary`,
  `.tt.bm.glo`, words of that chapter only; the book-end Glossary is gone); **Contents = a textbook contents on one page** (render.js: two
  columns, chapter heading with a number tab in its colour, «Glossary of the chapter», topics with dotted leaders and page numbers);
  a number at the start of a table cell keeps its word on the same line («1. Fundal grip»: build.py, no-break space). PDF 264 pages.

## Print book: front pages, no glossary (owner, 12 Dec 2026, for the Obstetrics and Surgery print books)
«Make the authors, references, about this edition and reviewers pages like the Obstetrics ones; information about the app such as the
flashcards does not belong there; in About this edition say the book is also an app on every device, with its link, and what it adds;
reviewers with no head or deputy; references as source + short description with a nice design in both books (I really liked the Surgery
Contents). No glossary: only the very difficult words get a short, direct meaning the first time they appear; common words such as
hypovolaemia or necrosis need none.»
- **Front pages** = the app's cover (tools/print/front_shots.js now takes only `a00_cover`), then About the authors, About this edition,
  Reviewers and References drawn as real text by tools/print/frontmatter.js (the SAME file in surgery-rapid-review) in the design of the
  print Contents (English serif title, book line in small capitals, Arabic title + SMRA mark, a rule; section titles = the Contents chapter
  bar, mirrored for Arabic; footer band; each page scaled to end above its footer), then the Contents. Texts in content/print/front.json:
  the authors' page 002 in Modern Standard Arabic without the flashcards / question bank / drugs guide; About this edition without
  the drugs section, the audio lectures or the subscription paragraph, with a box «الكتاب تطبيقًا على كل أجهزتك» (what the app adds, the link
  studentmasterreview.com and a QR code, content/print/app-qr.svg); reviewers as equal cards, each with a person drawn in navy and gold in a round frame
  (owner: «instead of the letter, something nicer»; 4th field 'f' or 'm') (the name أريج يوسف corrected, اريح was a typo; page 004 of the app
  corrected too, with امنيه بكري علي). App, same day (owner: «the Obstetrics book the same as Surgery, without badges, photos or
  distinguished member; no real pictures»): page 004 avatars are the new drawn woman in a headscarf, its thanks line in standard Arabic,
  and the About poster ab_reviewers.jpg / abt_reviewers.jpg is now a picture of page 004 (the owner's poster had a head, a deputy, «عضوة
  مميزة» badges, a photo and a name, رنا عوض, that is not on page 004). The drawings (man with hair, suit and gold tie; woman in a
  headscarf; navy and gold, no real photos) are the same in the print book (frontmatter.js SIL) and in Surgery's tools/frontpages.py; the 15 references in four groups (lecture records and notes, textbooks, OSCE/cases/questions,
  guidelines) with their own descriptions.
- **No glossary pages**: build.py `hard_first` writes the meaning of a word from content/print/hardwords.json ([forms, meaning], about 65
  words: liquor, lochia, quickening, ballottement, moulding, restitution…) in brackets the first time it appears in each chapter; not in
  titles, box titles, wide tables, drawings, picture labels or captions, not inside brackets; not when the sentence explains it («, a …»,
  «is a …», a colon or bracket that shares a word with the meaning, a table row label); a bracket after the word that does not explain it
  takes the meaning first («quickening (the first fetal movements felt by the mother; 16–20 weeks)»). The «Glossary of the chapter» row
  is gone from the Contents. build/print/hardwords_used.json lists every word used and skipped.

## Print books without OSCE + one OSCE book (owner, 12 Dec 2026: «all the OSCE as one separate pdf book … print for obstetrics, surgery,
## pediatrics and medicine without OSCE, about 200 pages each, 250 the maximum, and a small OSCE book»)
- `PART=main python3 tools/print/build.py 1 2 3 4 5 6 && node tools/print/render.js` = the Obstetrics print book without chapter 7 and
  without the OSCE stations inside topics (every short-text `<sec>` whose title says "(OSCE…" or "OSCE station": PPH, eclampsia,
  shoulder dystocia and cord prolapse drills, normal delivery and episiotomy, partogram and CTG stations). 175-page PDF (6 front + 169).
  `PART=osce` keeps only those sections (and chapter 7) for the OSCE book. front.json says the OSCE stations are in a separate book.

## HANDOVER (12 Dec 2026): print books without OSCE, ≤ 250 pages each, + one small OSCE book — unfinished, continue here
Owner (12 Dec 2026, after the Surgery print cost came out high): «I want all the OSCE to be as one separate pdf book … make pdf print for
all obstetric, surgery, pediatric and medicine without OSCE and try to make the pages like 200 for each book, and small OSCE book … 200 or
250 is the maximum for the books». How to shorten = his Obstetrics rule (1 Dec 2026): «keep the facts as much as possible, reduce the
wording, the unnecessary pictures and other things». Shortening is PRINT ONLY (the app keeps its full text). Every number of the app topic
must stay in the print text (`python3 tools/print/numcheck.py <topic ids>` in Surgery/Medicine: every number of the app topic main column must be found in content/print/short/<id>.html).
Work branch in all four repos: `ccr-6365750d-48evi6` (Medicine's own branch is ccr-38b3f943-ba1ode; this work is on ccr-6365750d-48evi6,
push with `git -c push.negotiate=true push -u origin ccr-6365750d-48evi6`). Nothing goes to a live branch without the owner's word.

**State per book (whole PDF pages = front + Contents + body):**
| Book | Command (main book, no OSCE) | Now | Target | What is left |
|---|---|---|---|---|
| Obstetrics | `PART=main python3 tools/print/build.py 1 2 3 4 5 6 && node tools/print/render.js` | **175 (done)** | ≤ 250 | nothing; OSCE part below |
| Surgery | `PART=main python3 tools/print/build.py && node tools/print/render.js` (`QUICK=1` = one layout, prints pages per chapter, ~1 min) | 359 body | ~200–240 | print-only short texts `content/print/short/<id>.html` for chapters 2–17 (chapter 1 done: 25 → 16 pages); about −35 % wording, fewer pictures/boxes, as Obstetrics |
| Medicine | `PART=main python3 tools/print/build.py && node tools/print/render.js` | 274 (3 front + 2 Contents + 268 body) | ≤ 250 | look at the PDF (fonts `pdffonts` = only CID TrueType, layout); cut ~25 pages with print-only short texts (model: medicine content/print/short/acs.html, −15 % words = −1 page); see the Medicine CLAUDE.md |
| Pediatrics | `PRINT=1 PART=main python3 tools/nd/build.py && node tools/nd/print.js` (`QUICK=1` too) | 288 body (QUICK) | ≤ 250 | full print.js run not tried yet; then: let a topic run on after the previous one (as Surgery `TTROOM`), maybe 10.4 pt, an Abbreviations list (others have one), shortening; ask the owner whether chapter 16 Drugs stays (it was archived for the House Officer handbook in Obstetrics and Surgery) |

**Tools made (12 Dec 2026):**
- Surgery and Medicine share the SAME print tools (book-neutral): `tools/print/{build.py, paginate.js, render.js, print.css, frontmatter.js,
  fixes.py}` + per-book `content/print/print.json` ({name, subject, edition, year, stem, pdf, print_color, osce: [chapter nos], front_ids,
  cover_app, cover_print}). Medicine got a copy of Surgery's (fixes.py emptied, hardwords.json = Surgery's list for now: make a medicine
  list). `PART=main` leaves out the chapters in `osce`; `PART=osce` builds only them, numbered `OSCE_NO` (env), with no abbreviations;
  render.js then takes `START` (first page number) and writes `build/print/<stem>_osce.pdf` + `<stem>_osce.json` (pages, start, chapters with
  their pages) and stops (no front pages). Running head in osce mode «OSCE Master Review · 1st edition».
- Obstetrics: `PART` in tools/print/build.py drops (main) or keeps only (osce) the short-text `<sec>` whose title matches «(OSCE» or «OSCE
  station» (PPH, eclampsia, shoulder dystocia, cord prolapse drills; normal delivery, episiotomy, partogram, CTG stations); chapter 7 is the
  OSCE chapter. **render.js has no PART/START yet** (add as in Surgery before making the OSCE book).
- Pediatrics: `tools/nd/build.py` with `PRINT=1` = A4 print (no med.css, slim chapter band instead of the chapter cover, writes
  build/nd/pd_print.html; `PART`, `OSCE_CH=[15]`, `OSCE_NO`); `tools/nd/paginate.js` takes `window.__hmax` (A4 = 992) and puts the slim band
  at the top of the chapter's first page; new `tools/nd/print.js` = A4 render (drawing sizes, per-topic search like pages.js, running head,
  `START`, checks, front = cover5.jpg + frontmatter.js + one-page Contents) → `build/nd/Pediatric_Master_Review.pdf`; PART osce →
  `pd_osce.pdf/json`. Front texts `content/print/front.json` (8 reviewers from page 004; OSCE named as a separate book).
- `tools/print/frontmatter.js` is the same file in the four repos (Reviewers page only when front.json has reviewers).
- Front texts of every book say the OSCE stations are in the separate book «OSCE Master Review».

**The OSCE book (not started):** run each book with PART=osce and running page numbers (START = 1 + pages before), e.g. Obstetrics (ch 7 +
the station sections, grouped into OSCE topics), Surgery ch 18 (~11k words ≈ 38 pages), Medicine ch 11, Pediatrics ch 15; then a small combiner
script (in obstetrics tools/print, e.g. osce_book.py) that makes a cover + Contents from the four `*_osce.json` files (Part I Obstetrics …
Part IV Pediatrics) and merges the PDFs (pypdf). Keep it small: Arabic only in the general frames (opening/closing, history frame,
counselling), condition stations as English «Ask | Points toward» tables, few photos (Obstetrics precedent, CLAUDE.md "About 200 pages").

**Word counts** (app text, all chapters): Surgery 117.8k (OSCE 10.8k), Medicine 85.8k (OSCE 7.9k), Pediatrics 75.2k (OSCE 11.4k, drugs 1.8k);
Obstetrics short text ≈ 348 words a page. Rule of thumb: ~300 words a page with pictures and tables.

**Order of work:** 1) Medicine to ≤ 250 (closest), 2) Pediatrics full run + reductions, 3) Surgery short texts ch 2–17, 4) OSCE book,
5) send the owner the five PDFs with a short Arabic report. Checks for every PDF: `pdffonts` only CID TrueType; no text past a page foot
(render stops); no picture lost from its text; titles not at the foot.

**Owner, 12 Dec 2026 (latest, overrides «remove the chapter beginning pages»): KEEP THE CHAPTER COVERS in every print book.**
- Surgery and Medicine (tools/print/build.py `opener()` now writes only a slim band): bring back the full chapter cover page on its own
  page (picture, Part, Chapter N, title, «In this chapter» with topic pages), as in the Obstetrics print book; the old cover code is in
  the git history just before the commit that made the slim band. Pediatrics (tools/nd/build.py, `PRINT=1` writes `cov slim`): use the
  normal `cov` chapter cover in print too.
- Each cover adds about one page per chapter (Surgery +17, Medicine +10, Pediatrics +15), so the print-only text cuts must be that much larger.
- Why Surgery and Pediatrics PDFs were not delivered yet: both are far above 250 pages (Surgery 359 body pages, Pediatrics about 288) and
  can only come down by rewriting each topic as a print-only short text (Surgery about −35 % words in chapters 2–17, Pediatrics about −20 %);
  that is many hours of topic-by-topic work and the previous account's limit ran out first. Medicine: acs and malaria short texts done.

## HANDOVER 2 (12 Dec 2026, evening): print books
Read the section «HANDOVER 2» at the end of medicine-master-review/CLAUDE.md (branch ccr-6365750d-48evi6): the owner's latest instructions
Owner (latest): remove unpopular, non-examined topics (poisoning, snake/scorpion bites, also in Pediatrics) instead of shortening important topics. Owner confirmed: app AND pdf; ETAT and status epilepticus move to related chapters (details in medicine CLAUDE.md).
(Medicine: emergency chapter removed, shock / sepsis and septic shock / anaphylaxis move to Cardiology, poisoning and bites dropped;
≤ 250 pages is a target, not a reason to cut content), the state of each print book and the commands.

## Obstetrics print book goes to the printer first (owner, 12 Dec 2026: «for now I have decided to print only the Obstetric book»)
- The print book is the WHOLE book again, OSCE included («Bring the OSCE part back»): `python3 tools/print/build.py 1 2 3 4 5 6 7 && node tools/print/render.js`
  (no PART) → 247-page PDF. front.json says 7 chapters, listed in English (`chapters` in the first About-this-edition section).
- About the authors: «خطّتنا القادمة» and «كلمة في حقّ المؤلّفين» removed; instead «كتب أخرى في السلسلة» = the Surgery, Medicine and Pediatric
  covers on a shelf (frontmatter.js `shelf`, assets/img/series_*.jpg) with the line that they are apps on SMRA (studentmasterreview.com) and can be
  ordered in print through WhatsApp 0116984258. WHO, RCOG, MCQ, OSCE and the app's Question bank / Flashcards / Rapid Review are written in English.
- OSCE «What to say» Arabic cells read right to left (`table.t td.ar`). «call senior help» → «call for experienced help» (app page too); HELLP meaning tidied.
- The chapter order, plain names and picture removals decided for Pediatrics (its CLAUDE.md) will go to all apps later (owner).
- tools/print/frontmatter.js here now has `shelf` and `chapters`; copy it to the other repos when their front pages are next built.
- Owner, 13 Dec 2026: the urine dipstick is not an OSCE station: its print section left 7.4 (now «Blood pressure measurement», build.py
  `PRINT_TITLE`) and became a short section «Testing the urine» in 1.3 (content/print/short/anc.html); the spotter card stays. About this
  edition: one panel «الكتاب تطبيقًا، وكتب أخرى في السلسلة» = the series shelf (tools/print/shelf.py draws covers, navy shelf, gold
  brackets as one opaque picture), the QR code and link in one row, then the app features and how to get the other books. «شكر وتقدير»
  moved to About the authors; the ban list sits in the copyright box, without «نشر صور منه» and the WhatsApp / Telegram / Facebook line.
  PDF 245 pages. Same day: the urine dipstick spotter card removed too; the shelf and the QR code are two white cards of one height
  (gold top edge; QR card: «حمّل التطبيق», code, the link in a navy band, hint) so the link stays inside its card.
- Owner, 13 Dec 2026 (later): spotter tables have no empty slot: the Partogram sheet, CTG machine and CTG strip cards are full-width rows
  (`tr.spw`, picture 34 mm high) with pictures assets/img/osp_partogram.jpg and osp_ctgstrip.jpg (the app's drawings, made into pictures).
  Instruments, drugs & spotters close the print book: build.py `PRINT_LAST` / `PRINT_TITLE` make Counselling 7.7 and the spotters 7.8.
- Owner, 13 Dec 2026 (evening): the CTG strip card is out of the print spotters; the series is «Student Master Review» (not Note) in every
  print text and footer; front pages use English terms: Obstetrics, local protocols, local hospitals, protocols (for الإرشادات), guidelines
  (for توصيات); «لا نُحِلّ لأحد…» removed (it repeated the ban list). The cover pictures (book cover, series covers) still print «Student
  Master Note Series»: they are the owner's pictures.
- Owner, 13 Dec 2026: the covers say «Student Master Review Series» too: the series line of assets/img/cover5*.jpg (book page 1 and print
  cover), v2_cover_*.jpg (app Home card) and series_*.jpg (the shelf) was painted out and redrawn by tools/print/cover_text.py.
- Edge tabs (owner, 13 Dec 2026) were added and then removed the same day at his word, with the bleed file (both in git history, 7f24da8).
- B5 (owner, 13 Dec 2026) was tried (ISO B5 176 × 250 mm, 318 pages; commit 4781072 has every number that changes) and dropped the same
  day: «No go back to A4». The print book is A4 again, exactly as before the edge tabs (245 pages). Kept from that try: render.js STOPS when
  anything runs past the right edge of its text area (`CUTOK=1` only lists).
- Owner, 13 Dec 2026 («let us do what we did on the Surgery book»): a topic now follows on the same page when at least 62 mm is left under
  its title band (paginate.js `TTROOM`, as in Surgery; chapter covers keep their own page), and each page counts for more in a topic's layout
  choice (render.js `PAGEW`, default 360). A4 kept, text size kept at 10.8 pt (Surgery went to 10.4 pt). PDF 245 → 240 pages.
