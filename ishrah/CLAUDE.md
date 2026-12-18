# اشرح لي (Ishrah Li): learning platform for medical students in Sudan

Owner: Dr. Abdaljalil Abdalkareem Arja. Separate from the three books and from Student Master Review (owner, 17 Nov 2026:
"forget about my books and the library for now; the main concern is to build the app and every page ready").
Plain static app (HTML/CSS/JS, no build step) in this folder, with two Cloudflare Pages Functions and a Supabase database.

## NEXT BIG STEP: read `ishrah/PLAN-one-platform.md` first
Owner, 22 Nov 2026: SMRA becomes ONE platform on studentmasterreview.com with the three books (and all library books) inside it, one account and
subscription system, sub-apps and shortcuts. The plan, the state of every system and the owner's open questions are in `ishrah/PLAN-one-platform.md`.

## Continue from ChatGPT or Claude

- Repository: [jaberarja555-create/obstetrics-master-review](https://github.com/jaberarja555-create/obstetrics-master-review). The SMRA app (formerly Ishrah Li / اشرح لي) is in `ishrah/`. The shared working branch is `ccr-38b3f943-ba1ode`. Fetch it, check it out, and fast-forward before editing. Use `git log --oneline -15 -- ishrah` to confirm the latest work. Any account with repository read access can pick up here. Publishing changes requires GitHub write access.
- A push that touches `ishrah/` on the shared branch runs the [Ishrah workflow](https://github.com/jaberarja555-create/obstetrics-master-review/actions/workflows/ishrah.yml). It publishes the branch to Cloudflare Pages and to the live site at [studentmasterreview.com](https://studentmasterreview.com/) (since 22 Nov 2026; the old address ishrahli.org only redirects there, 301). GitHub’s `main` branch serves the Obstetrics book project and is separate from this deployment.
- Review any branch that contains additional Ishrah commits before integrating it. Use an empty `js/config.js` in an isolated local copy for preview data. Production data lives in Supabase, and deployment credentials live in the connected services. Keep credentials out of GitHub files and chats.

## Latest verified handoff

- As of 19 November 2026, the live application is at `b164b78` (asset version `149`). The [deployment run](https://github.com/jaberarja555-create/obstetrics-master-review/actions/runs/44580635473) applied the latest migrations and published successfully. The live page references `js/sell.js?v=149`.
- The last feature is paid and free library uploads by students or lecturers, with searchable tags, ordered file series, library staff publication, Bankak receipt review by Finance, and seller earnings and payouts. See the detailed library notes at the end of this file.
- Community posts and course requests publish inside their study space. Reports go to Control → Community. Library uploads still go through publication review. Latest database migration: `023_paid_library.sql`.

## Files
- `index.html` shell · `css/app.css` look · `js/config.js` connection (Supabase URL + anon key, Bunny library id; empty = preview)
- `js/db.js` data layer: the same calls for the preview store and Supabase (`DB.q/one/ins/upd/del/upload/fileUrl/videoUpload/videoPlay/lesson`)
- `js/core.js` language, icons, router (`IS.page(name, render, {auth, perm, area, lec})`), permissions `IS.can(section, action)`, shell, sign-in
  (Google, EMAIL + password confirmed by a 6-digit code, or phone + password; phone accounts are stored as `<phone>@phone.ishrah.app`)
- `js/student.js` Home, courses, course page + Bankak payment, lesson player, my learning, lecturers, events, community, notifications,
  favourites, achievements, certificate, account (profile), about, terms
- `js/library.js` My Library and library requests (kept, not developed further for now)
- `js/studio.js` lecturer studio: apply, dashboard, course builder (sections, video/written/quiz lessons, free previews, send for review),
  page designer, events, students, questions, earnings + payout request
- `js/control.js` control app pages: overview (`IS.ctrlOverview`), payments, course review, lecturer requests, lecturers & shares, payouts,
  students, library, requests, community moderation, events, announcements, categories, settings, activity log, reports, learning paths
- `js/org.js` organisation: messages/tickets (no WhatsApp anywhere: every request reaches its department inside the platform), tasks,
  a dashboard per role, Users & permissions (staff accounts, invitations, editable action matrix), two-factor login (TOTP)
- `functions/api/video.js` Bunny Stream: upload permission for the lesson's lecturer, signed player address for allowed students
- `functions/api/admin.js` set a temporary password (support / owner) with the service key
- `supabase/001_schema.sql`, `002_org.sql` database, row-level security, triggers. Run in order; both are safe to run again.

## Organisation (owner's hierarchy, 17 Nov 2026)
Owner (Super Admin) → General Manager → Academic Director · Finance Manager · Content & Library Manager · Community & Events Manager ·
Technical Manager · Support Manager → Supervisors & Staff. Each signs in at the same address and lands on the dashboard of their role.
Permissions = per role, per section, actions view · add · edit · delete · approve (`role_perms`; edited in Control → Users & permissions).
Staff get personal sections (`p:<section>`, `p:<section>:approve`), a department, a direct manager, an approval level (none · dept · full)
and 2FA (required by default for invited staff). The database enforces all of it (`ish_do(section, action)` in every write policy): a
suspended or blocked account, a missing 2FA step (aal2) or an approval level "none" all stop the action server-side. Only the owner touches
the owner and general-manager roles; the activity log (`audit`) can be written but never edited or deleted.
Tested on a local Postgres with Supabase-like stubs (17 Nov 2026): self-promotion refused, GM cannot change or appoint the owner/GM,
staff with approval "none" cannot approve, finance blocked without 2FA and allowed with it, finance sees only finance tickets, invitations
applied at sign-up, lesson content hidden from non-enrolled students, forgot-password request without signing in.

## To go live (owner's steps; Claude cannot do these without his accounts)
1. Supabase: create a NEW project «ishrah». Authentication → Providers: Email ON with "Confirm email" OFF (phone accounts use it), Google ON
   (Google Cloud OAuth client; redirect URL from Supabase). Authentication → Multi-factor: TOTP ON. URL configuration: add the site address.
   **Email accounts:** Authentication → Email Templates → "Magic Link": put the code in the message, e.g. «رمز التأكيد / Your code: {{ .Token }}»
   (the app asks for the 6-digit code, not a link). Authentication → SMTP Settings: connect a real sender (e.g. Resend, Brevo or Zoho with the
   platform's own address); Supabase's built-in sender allows only a few emails an hour and is for testing.
2. Database: GitHub secret `ISHRAH_DB_URL` (Session pooler string of the new project), then Actions → Ishrah → Run workflow → tick "apply database".
3. Bunny Stream: create a library, turn on "Token authentication"; Cloudflare Pages project `ishrah` → Settings → Variables (secrets):
   SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_KEY, BUNNY_LIBRARY, BUNNY_API_KEY, BUNNY_TOKEN_KEY.
4. `js/config.js`: supabaseUrl, supabaseAnonKey (public) and bunnyLibrary; push.
5. The owner registers FIRST (the first account becomes the owner), turns on 2FA under Security, then invites the team.
6. Domain: add the custom domain to the Pages project `ishrah`, and switch off HTTP/3 (QUIC) for it in Cloudflare (Sudanese networks break it).

## Tests
Browser journeys (preview mode): serve `ishrah/` on port 8820 (`python3 -m http.server 8820 -d ishrah`), then
`node tools/ishrah/flow.js <shots dir> 1440` (owner → lecturer → course → payment → certificate) and `node tools/ishrah/flow2.js <shots dir> 390`
(team, 2FA, tasks, student message answered by Finance). Run each at 1440 and 390; they print "OK, no errors" and any element running off the screen.

## Navy and gold design (owner, 18 Nov 2026)
- Look: navy surfaces with gold accents everywhere (CSS block "navy and gold design" at the end of css/app.css overrides the older teal one);
  gold logo `img/logo_gold.svg` (cap with the rod of Asclepius over an open book), hero picture `img/hero_gold.webp` (no logo on it).
- **Titles: big English, small Arabic under it** (`IS.T(ar, en)`; English mode shows English only). Names of specialities, sections, subjects and
  menu items are English with the Arabic small (`IS.navLbl`). Write every new title this way.
- **Specialities** (table `specialties`, `supabase/003_specialties.sql`): Medicine, Laboratory Science, Nursing, Dentistry, Pharmacy, each with a
  picture `img/sp_<id>.webp`; subjects and courses carry `spec`. Pages: `specialties`, `spec/<id>`; catalogue speciality bar (`courses/@<id>`);
  admin in Control → Specialities, sections and subjects.
- **Sections**: Basics · Clinical · International Exams (id `special`) · House Officer (Local exam, Internship exam, Clinical work).
  Medicine clinical subjects include Radiology, ENT, Anaesthesia, Ophthalmology, Dermatology.
- **Settings page** (`#settings`): language, appearance (light/dark/automatic), text size, account, help. No language or theme buttons in the top bar.
- **Choice lists with "Other"** (`IS.pick`): specialty, professional title, university, city; "Other (type it)" opens a box.
- Lecturer teaching sample: upload a file (≤ 50 MB, `sample_file`) or a link.
- Home: hero, specialities, feature strip, sections, featured courses (or "first courses on their way"), How it works, events, teach card.
  Control dashboard: "Getting the platform ready" checklist for owner/GM.
- International Exams subjects: USMLE, PLAB, MRCP, MRCS, MRCOG, MRCPCH, IFOM, Canada exams (MCCQE), Australia exams (AMC), OET, IELTS.
- Responsive pass (18 Nov 2026): `node tools/ishrah/fit.js` (app served on :8820) visits every page at 390/768/1024/1440 and lists anything wider
  than the screen; uneven card rows centre their last row; on tablets the course price box comes right after the header.
- Home has no side column: events, figures, community and "Teach" are one even row (`.hboxes`), so no empty space appears beside short content.
- Subject card pictures: the owner makes them from `ishrah/pictures-needed.md` (14 prompts, 2×2 grids); cut with
  `python3 tools/ishrah/cut.py <picture> <id> <id> <id> <id>` → `img/sub_<id>.webp` + `js/subimg.js`. The team can also upload one per subject.
- Owner's design (18 Nov 2026): the side menu stays on every page (the owner rejected a top menu on 18 Nov 2026), hero = logo
  (`img/logo_hero.webp`) · title and four features · books picture; speciality cards are horizontal (photo on the left in Arabic), subject cards
  have the picture on top and a gold "Soon" label, House Officer subjects are wide cards, section cards have pictures `img/sec_<id>.webp`.
  Subject pictures come from the owner's designs and photos (all 54 done; no logos of OET/IELTS/IFOM used, they are trademarks).
  Boxes never follow the scroll (no sticky side columns).
- Colours (owner, 18 Nov 2026, from his banner pictures): royal blue `#0a2a5c` / `#0d3a7d` with bright blue `#1e9bff` / `#3fb4ff`; gold only in the logo
  and small highlights. Every page banner has a photo (`img/ban_<name>.webp`, map `BANIMG` in core.js, fallback by area); no page is left without one.
- No empty space: `IS.balance()` turns a short side column into a row of cards; dashboards use balanced columns (`.cgrid`, `.cols.cflow`).
- The service worker loads the newest files first when online (cache only offline).
- Layout pass (owner, 18 Nov 2026: "areas disorganised, empty spaces on laptops and phones"; "make the Home page clean"):
  - Home = hero · specialities · featured courses · How it works · four boxes. The feature bar (Complete content … Academic services) moved to
    About (top), and "Browse by section" moved to the Specialities page (`sections(cs)` in student.js).
  - Speciality page (`spec/<id>`): subject sections sit in `.sjgrid` and share a row by their number of cards (`--n`; Dentistry Basics 2 +
    Clinical 5 = one row); cards fill their section in even rows (`--c7` at ≥ 1280 px, `--c5` at 901–1279, 3 then 2 a row on tablets/phones;
    a last card alone on its row lies flat across the row). Subjects without a photo show their icon in the same 16:9 picture box.
  - Phones: speciality cards all the same (photo 36 % beside the text; Medicine's name was cut), the feature bar is a list (icon beside text).
  - Courses banner `img/ban_courses.webp` = the five speciality photos side by side (owner: "not only medicine"); his book-spines picture is
    kept as `img/ban_books.webp`.
- Second pass, same day (owner: "colour options in Settings"; "Home not scrolling … clickable buttons as much as we can"; "the library must include
  the other specialities"; "remove all the empty spaces and organise the boxes"):
  - **Colours:** Settings → App colour: Royal blue (default), Teal, Green, Purple, Maroon, Graphite (`ish-pal`, `IS.PALS`, `IS.setPal`). Each colour
    is a whole stylesheet `css/pal-<name>.css` made from css/app.css by `python3 tools/ishrah/palettes.py` (every blue/navy moved to the
    colour's hue, gold and red kept); the head script of index.html loads the chosen one. **Run palettes.py after every change to app.css.**
    Banner photos stay as they are (they are pictures).
  - **Home on one screen** (`.lh`): welcome band with search · five speciality picture buttons · eight place buttons (Courses, My learning,
    Events, Lecturers, Community, My Library, Paths, Teach with us). No scrolling at 1440×900, 1366×768, 1280×720, 1024×768, 768×1024,
    390×844, 412×780 and 390×700 (a 360×640 phone scrolls about 30 px). How it works moved to About.
  - **Library by speciality:** a speciality bar (`#library/@<id>`, `@all`), files carry `spec` (from their subject; `supabase/004_library_specs.sql`
    adds `files.spec` and `requests.spec`), the upload form lists subjects grouped by speciality, the filter is Section + the speciality's subjects,
    cards and the file page name the speciality, requests have a Speciality field.
  - **Requests page:** request-type buttons, figures as one row of tiles, then the form and the student's list side by side at the same height;
    the "Quick suggestions" box was removed (it repeated the request-type buttons).
  - **Even rows everywhere:** `IS.evenRows()` (core.js, after every page and on resize) gives card rows (`.badges .tiles .rkinds .offers .sopts
    .qa …`, map `EVEN` with each card's smallest width) a column count that makes rows even (8 badges = 4 + 4, never 7 + 1 stretched).
    About's "What the platform offers" is `.offers` (it shared the class `.feat` with the feature bar and collapsed into one column).
  - Test inputs for flow.js are now in the repository: tools/ishrah/receipt.png and clip.mp4.
  - **The logo follows the colour** (owner, 18 Nov 2026): palettes.py also writes `img/logo_hero_<colour>.webp` and `img/logo_gold_<colour>.svg`
    (navy background, rod and snake in the colour; gold kept); `IS.logo()` / `IS.logo('hero')` give the right file (top bar, Home, About,
    certificate, control dashboard). Use `IS.logo()` for any new logo, never a fixed file name.
  - **Home speciality buttons, second design** (owner, 18 Nov 2026: "text and pictures look distorted on the phone"): the 520 px photos were
    stretched into wide strips (blurry, cut) with the names on top of them. Now each button is a plain card with the photo at its own shape
    (`.lsi`, 6:5 on laptops; a square thumbnail beside the name on phones and portrait tablets) and the names on the card. Spare height on
    tall laptop screens goes to the welcome band (bigger logo and title). The place button is "Teach" (it wrapped as "Teach with us").
  - The wide Medicine card on phones/tablets shows its description (2 lines) so its width is not empty space (hidden under 660 px high).
  - **Eye comfort** (owner, 18 Nov 2026): Settings → Appearance has four choices (Light, Dark, Eye comfort, Automatic; 2 × 2). Eye comfort =
    `data-theme="eye"` (light rules + warm paper colours + a soft warm filter over the whole screen, `:root[data-theme="eye"]::after`).
  - Courses → **Browse subjects is grouped by speciality** (owner, 18 Nov 2026: it showed only Medicine, the first 12 subjects): four subjects of
    each speciality under its own heading with «كل المواد (N)» to the speciality page; with one speciality chosen, up to 12 of it (`browseSubj`).
  - **Text size works** (owner, 18 Nov 2026: "text size is not working; it should be normal, small and large"): sizes in app.css are px, so the
    old root font-size did nothing. Settings → Text size = Small / Normal / Large (`ish-fs` s / n / l; an old "x" counts as Large), applied as
    `zoom` on `#main` (`--z` .9 / 1 / 1.15; the bars keep their size), set in the head script too. Home's one-screen height divides by `--z`.
    With Large text on phones the speciality cards are one per row (names never cut). Checked: no text cut in any page at Large on a phone.
  - **Profile and Settings without gaps** (owner, 18 Nov 2026): Settings = two columns `.setc` (Language + Appearance | Account + Help) of
    the same height, the boxes share the spare height (lists spread, version line at the foot); Profile = Personal information and the
    About me + Achievements pair are the same height, the three lecturer boxes too (buttons at the foot).
  - **Phone welcome band** (owner, 18 Nov 2026: "this part looks poor"): on phones the band no longer stretches (the spare height goes to the
    speciality cards), it shows the drawn logo (`.lhl2`, IS.logo()) instead of the dark square picture, greeting and title centred beside it,
    search under them; `.gtx` has room below so the dots of «لي» are not cut. The signed-in picture in the phone top bar was hidden by
    `.me span{display:none}` (the avatar is a span too) and showed as a dot: fixed.
  - Home never scrolls now on phones from 360 × 640 up (also 393 × 720, 390 × 844, 412 × 915), tablets and laptops: the space kept for the
    bottom bar on Home matches its real height (70 px, was 84) and a slimmer tier applies at 680 px high or less.
  - **Banner photos in other colours** (owner, 18 Nov 2026: "the colours are not well suited with the banners"): recolouring the photos pixel
    by pixel turned bright blue into neon green, so it was dropped (files removed). Now each colour's CSS shows the ORIGINAL photo with
    `mix-blend-mode: luminosity` over the banner's own colour (a soft duotone; palettes.py `TINT`); Royal blue keeps the photos as they are.
    On phones the control dashboard photo is a faint background (title readable). Green is less saturated (factor .72; icons were lime).
  - The Settings symbol (`gear` in core.js icons) is a real cog now (owner, 18 Nov 2026: it was drawn like a sun and read as a day/night
    button). The sun stays only for the Light option in Appearance.
  - **Real email accounts** (owner, 18 Nov 2026: "the email … must be a real connection with the email, with a password"): sign-in sheet =
    Google · Email | Phone tabs (`IS.AUTHTAB`). Email sign-up: name, email, password (8+), terms → a 6-digit code is sent (`DB.emailCode` =
    signInWithOtp, shouldCreateUser) → code screen (`codeSheet`: resend after 60 s, change email) → `DB.emailVerify` (verifyOtp) →
    `DB.setOwnPassword` (updateUser) → signed in. Email sign-in = email + password (`DB.signInEmail`). «نسيت كلمة المرور؟» on the Email tab sends a
    code and sets a new password (phone accounts keep the support request). The unchecked email box of the phone sign-up is gone; passwords 8+.
    Preview (no database): no email is sent, the code is shown on the screen. `supabase/005_email_accounts.sql`: an email account created
    with a password (not through the code) is refused; invitations by email and the first account becoming the owner wait for the email to be
    confirmed (`ish_join`, trigger `ish_user_confirmed`). Tested on a local Postgres 16 with Supabase stubs (owner after the code, phone
    account, refused password sign-up, invitation applied only after the code, Google invitation at once, unconfirmed stranger gets nothing,
    file runs twice). Browser test: `node tools/ishrah/email.js <shots dir>` (sign-up, wrong code, right code, sign-in, wrong password, forgot password, used email).
    Tests in tools/ishrah set `IS.AUTHTAB='phone'` before signing up by phone.
  - **Edit profile** has the phone number (owner: "the profile shows a phone number but there is no place for it"): email and phone side by
    side; the one used to sign in is locked (`DB.authKind()` = 'email' | 'phone'), the other can be added or changed.
  - **Announcements & News page** (owner, 18 Nov 2026, from his design picture): `#news` (side menu "News"), banner `img/ban_news.webp` cut from
    his picture; "Latest news" (3 cards: picture, tag chip, title, date; «عرض جميع الأخبار» → `#news/all`) beside "Top announcements" (latest 3
    public notices with a pin, «عرض جميع الإعلانات» → `#news/ann`); `#news/<id>` = the news item. News are table `news`
    (`supabase/006_news.sql`, read by all, written with the 'notify' permission); the team writes them in Control → Community → News
    (`control-news`: title, tag Events / Achievements / Initiatives / News / Academic, text, picture, optional notification to everyone).
    Phones: news cards are compact (square picture beside the title). Test: `node tools/ishrah/news.js <shots dir>`.
  - **Offline and downloads inside the platform** (owner, 18 Nov 2026: "nobody can download to the phone, but things can be downloaded in the
    platform and watched without internet: videos, lectures, books and others"): `js/offline.js`.
    - Offline bar `#offbar` under the top bar (grey: offline + «تنزيلاتي»; green for 3 s when back online). The app starts offline: sw.js keeps
      the app files and the two CDN libraries (supabase-js, pdf.js; cache `ish-cdn`, saved copy first); core.js remembers the categories
      (`ish-base`) and the signed-in profile (`ish-me`, used only while offline, `IS.OFFME`); a page that needs the internet shows
      `IS.offEmpty()` with a button to the downloads.
    - Download buttons (`IS.dlBtn`): every lesson (video 360/480/720p chosen in a sheet, `ish-dlq`; written; quiz) in its lesson bar,
      «تنزيل الكورس كاملًا» in the lesson side card (enrolled), and library files (PDF, pictures) on the file page.
    - Store: IndexedDB `ish-offline` (items, chunks, keys). Media are fetched and saved in 4 MB pieces, each AES-GCM encrypted with a
      NON-EXPORTABLE key per account; the lesson text / quiz / file details are encrypted too (`#m`). Not in the phone's files or gallery,
      no download link, another account on the phone cannot list or open them. Honest limit: a determined technical person could still
      record the screen; nothing in a web app can stop that.
    - 30 days, renewed online at most once a day per item (`renew`: lesson still open to the account / file still published; refused →
      deleted). Expired offline → «اتصل بالإنترنت ليتجدد».
    - `#downloads`: counts, space used (navigator.storage.estimate), a list per course and for books, open / delete / delete all, downloads
      in progress with cancel. `#dl/<id>`: the offline viewer (video player without download controls, written lesson, quiz checked on the
      device, PDF pages drawn by pdf.js, pictures).
    - Videos for download come from `GET /api/video?lesson=<id>&dl=480` (signed-in, same permission as watching): a 1-hour signed address of
      the Bunny MP4 file. **Owner's steps:** Bunny Stream library → enable "MP4 Fallback"; its pull zone → Security → Token authentication ON
      and copy its key; pull zone → Headers → add `mp4` to the CORS extension list; Cloudflare Pages `ishrah` secrets `BUNNY_CDN_HOST`
      (e.g. vz-xxxx.b-cdn.net) and `BUNNY_CDN_KEY`. Until then the app says video downloads are not switched on (written lessons, quizzes and
      books download already).
    - Test: tools/ishrah/flow.js step 8b (download the course and a book, switch the connection off, open each from My downloads).

## Owner's to-do list (kept for him; remind him when he asks, owner 18 Nov 2026: "remind me later … for now we build the app itself")
1. **Video downloads:** Bunny Stream library → "MP4 Fallback" ON; its pull zone → Token authentication ON (copy the key) and `mp4` in the
   CORS extensions; Cloudflare Pages `ishrah` secrets `BUNNY_CDN_HOST`, `BUNNY_CDN_KEY`; then try one video download on the live app.
2. **Making the app on Claude** (owner's words; ask him what he means when the time comes).
3. **Email sign-in:** Supabase Email Templates → "Magic Link" with the 6-digit code `{{ .Token }}`; SMTP Settings → a real sender.
4. **Go live** (steps 1–6 under "To go live"): Supabase project, `ISHRAH_DB_URL` + apply database (files 001–006), Bunny secrets,
   js/config.js, owner registers first and turns on 2FA, custom domain with HTTP/3 off.
5. ~~Subject pictures~~ done: all 54 subjects have a picture (18 Nov 2026).
- Courses toolbar on phones and tablets (owner, 18 Nov 2026: "this empty space"): search across the full width, then Filter · Sort · view
  in one even row; the speciality bar is one sliding row below 1180 px (on tablets it broke into two uneven lines).
- **Laptop welcome band, second design** (owner, 18 Nov 2026: "on laptop the main bar still looks bad"; on a 125 % laptop the band was tall with
  the logo and title small in one corner, the search far away, an empty middle and a stray «ية» from text baked into hero_gold.webp): the
  photo `img/hero_band.webp` (hero_gold without its text) shows whole on one side fading into the band; logo (112 px), greeting, title and
  subtitle on the other side with the search right under them. Speciality cards give spare height to their photo (no white space under the
  names on tall screens). Home does not scroll at 1920×1000, 1536×730, 1440×900, 1366×768, 1280×650, 1024×768, 768×1024, 390×844, 360×640.
- Speciality bar on laptops (owner, 18 Nov 2026: "empty space behind Pharmacy"): from 1180 px one even row of six chips across the width
  (Courses and My Library); below 1440 px long names wrap inside their chip instead of being cut. Phones/tablets keep the sliding row.
- Courses on laptops (owner, 18 Nov 2026: "empty space while you scroll"): no tall Filter column; from 1180 px the filter is a row of
  drop-down buttons (Subject · Lecturer · Price, one open at a time, a click outside closes it) placed in the same row as search, sort and
  view; results and Browse subjects take the full width.
- Same day, more owner fixes: Support has «طلب خاص» / Special request (ticket kind `special`, Support department); About's Vision · Mission ·
  Values fill their row (the grid kept an empty 4th slot); `.g2f` forms use auto-fit; the lecturer application's qualification is a grouped
  list per speciality (`IS.QUALS`: Medicine, Dentistry, Pharmacy, Laboratory Science, Nursing, Higher degrees + Other) and `IS.pick` accepts
  groups `{g, o}`; professional titles and specialty choices include the other specialities. Banner titles: `IS.banner` gives h1 `tl2`
  (> 20 chars) / `tl3` (> 30) for smaller type and more text room, so long English titles keep to one line. Control → Specialities, sections
  and subjects: each speciality box lists its subjects section by section (heading with icon and count) as aligned tiles (picture, English,
  Arabic, pen); two tiles a row on phones.
- **Photos keep their own colours** (owner, 18 Nov 2026: "the colours cover the image in a bad way; remove the effect of colours on photos"):
  the duotone tint (palettes.py `TINT`, mix-blend luminosity) is removed; every banner photo shows as it is in every app colour. On phones the
  banner photo is a clear strip across the top with the title under it (it was faded behind the text); the control dashboard banner too.
  The thin curve beside banner photos uses `--sky2`, so it follows the colour.
- **Our team page** (owner, 18 Nov 2026: "a nice place for the admins and other staff with their photos, so people know them and can reach
  them"): `#team` (side menu "Our team", banner ban_community), Leadership (owner, GM; bigger cards) then Departments and team (one centred
  grid, department chip on each card, «راسل …» buttons per department). A card = photo (profile photo, else initials), name, title shown
  (or the role name), short bio, «راسل» = a platform message to that person's department (ticket kinds via `TMSG`). Only staff who switch
  on «اعرض في صفحة فريق المنصة» appear: their own Profile → «بطاقتي في فريق المنصة», or a manager in Users & permissions (same fields,
  `IS.pubFields` / `IS.pubRow`). `supabase/007_team_page.sql`: profiles.pub_show / pub_title / pub_bio / pub_order and RPC
  `ish_team_public()` (anon + signed-in) returning ONLY the public card fields of shown, active staff; no phone or email ever. Tested on
  the local Postgres (hidden member absent, visitor cannot read profiles). Test: `node tools/ishrah/team.js <shots dir>`.
- Lecturers page has a speciality bar (`IS.LSPEC`, `IS.ACT.lspec`): a lecturer counts under the specialities of their courses, or the one
  their speciality / title / tags names (Medicine when nothing matches); each button shows how many lecturers it has.
- Use the shared branch described under “Continue from ChatGPT or Claude” at the top of this file.

## Speciality spaces (owner, 18 Nov 2026: "all specialities in one place is confusing … the student must choose and then be in a place for that speciality only")
- The app opens on the start page `#pick` (logo, sign in / create account, five speciality cards); every student page leads there until a speciality
  is chosen (gate in `IS.route`). The choice is `IS.SPEC` (device `ish-spec` + `profiles.spec`; a signed-in account's saved speciality wins).
- After the choice the student area shows that speciality only: `IS.pubCourses()` returns its courses, Home = welcome band, shortcuts and the
  speciality's own space (`IS.specPage`: subjects by section, its courses), Courses / Library / Lecturers have no speciality bar, Events,
  Community posts and Learning paths are filtered with `IS.inSpec` (items without a speciality are for everyone; new posts get the speciality;
  lecturers choose an event's speciality). Change: the speciality box at the top of the side menu, Settings → Your speciality, or `#pick`.
- Studio and Control are not filtered (they manage every speciality). Database: `supabase/008_spec_spaces.sql`.
- Tests: `tools/ishrah/space.js` (start page, choice, filtered pages, change). Tests that start from an empty browser must set
  `localStorage['ish-spec']` first. `flow.js` / `flow2.js` still use the old phone sign-up form and need updating to the email form.
- Research writing (owner, 18 Nov 2026, «كتابة بحث»): a request type in My Library → Requests (`research`: kind of research, stage, deadline added
  to the details; «Chapters you need» (Full research ticks all; topic and title, Chapter 1 Introduction … Chapter 5 Discussion, conclusion, abstract,
  references) and «Other services» (proposal, questionnaire, sample size, analysis only, data entry, editing, plagiarism, formatting, defence
  presentation, journal, other); no approvals to order (owner: «be smart»); Chapter 4 or Analysis only opens «Which analysis?» and the program; the form takes the full width while research is chosen; test tools/ishrah/research.js)
  and a Support message type «المساعدة في كتابة بحث» that reaches the academic team.
- **Colour stylesheets (owner saw old designs on his laptop, 18 Nov 2026):** a chosen app colour loads `css/pal-<colour>.css` INSTEAD of
  app.css, so every CSS change is invisible in those colours until `python3 tools/ishrah/palettes.py` is run. Run it before every commit
  that touches css/app.css, and bump `?v=` in index.html.
- Start page on laptops/tablets: header band (logo, name, sign-in buttons, books photo `hero_band.webp` fading in from the side), then the
  five cards (one row on laptops, 3 + 2 centred on tablets). `hero_gold.webp` replaced by the clean `hero_band.webp` (it carried a cut word).
- Phones/tablets (Android smearing while scrolling, 18 Nov 2026): the top bar is `position:fixed` (body padding `--toph`, set by `topH()` in
  core.js), and on touch screens there are no mask-images, no CSS filters, no backdrop blur and no hover lifts. Keep it that way.
- **Live address (owner, 18 Nov 2026):** every push to `ccr-38b3f943-ba1ode` is also published as the LIVE site of the Pages project `ishrah`
  (https://ishrah.pages.dev, custom domain https://ishrahli.org once added in Cloudflare → Workers & Pages → ishrah → Custom domains).
  Push to that branch (as well as the other account's) for a change to reach the domain. Still the preview store (no database yet).
- Android scroll smearing, third pass: no `dvh` units (use `svh`, stable while the address bar hides), `overflow-x:clip` on html/body,
  CSS `zoom` on #main only when a text size other than Normal is chosen. Do not bring dvh back.
- Preview Google button: asks the Gmail address and a 6-digit code (`IS.SUB.gpreview`, `PEND.google`); never signs in by the address alone. Live = real Google.
- **Going live (18 Nov 2026), progress:** Hostinger mailboxes no-reply@ and support@ishrahli.org made; 9 Hostinger email DNS records copied to
  Cloudflare (MX mx1/mx2, SPF, DMARC, DKIM a/b/c CNAMEs, autodiscover, autoconfig, CNAMEs DNS only); Hostinger nameservers changed to
  derek / zainab .ns.cloudflare.com (waiting for Cloudflare "active"); DNSSEC off. Supabase project (Ireland): URL
  https://fglawgpusfbgkokpnoej.supabase.co, publishable key sb_publishable_kEhLRQjZuYzKNFyyMGKhPA_QGuC3q25 (public). **Do not put them in
  js/config.js until the database files are applied** (the app switches to live mode as soon as config.js has them). Functions accept the new
  sb_secret_ server key (apikey header only).
- **LIVE (18 Nov 2026):** https://ishrahli.org and www (Cloudflare Pages custom domains on project ishrah) run on the real database.
  Done: ISHRAH_DB_URL secret, database applied (workflow trims spaces/quotes around the secret), config.js filled, Supabase custom SMTP
  (smtp.hostinger.com 465, no-reply@ishrahli.org), Magic Link + Confirm signup templates with {{ .Token }}, OTP length 6, "Confirm email" ON,
  Site URL https://ishrahli.org + redirects (ishrahli.org, www, ishrah.pages.dev, *.ishrah.pages.dev), Cloudflare Pages vars SUPABASE_URL /
  SUPABASE_ANON_KEY / SUPABASE_SERVICE_KEY (secret), Google OAuth (Google Cloud project "Ishrah Li", client 989457790089-fus9tth5n26bcpkhansb0539glvfummi,
  in production, no logo so no verification). The owner registered first by email (Owner) and turned on 2FA; a Google sign-up works (student).
  Fixes found live: ish_new_user no longer refuses accounts with a password (Supabase gives OTP sign-ups a random one: "Database error saving
  new user"); #security is exempt from the speciality gate and keeps the area. HTTP/3 off for ishrahli.org and Supabase email rate limit 100/h (owner confirmed).
  Videos: Bunny not set up yet (owner: later).
- **Video from a link until Bunny (owner, 18 Nov 2026: "do all your recommendations"):** a video lesson can take a YouTube (unlisted) or Google
  Drive link (studio lesson editor, `IS.ACT.vlink`); stored in `lessons.video_id` as `yt:<id>` / `gd:<id>` (`IS.extVideo` parses links, `IS.extEmbed`
  gives the iframe: youtube-nocookie embed with rel=0, Drive /preview), so `ish_lesson` hides it from students who may not watch, like an upload.
  `DB.videoPlay` returns the embed without calling api/video; link lessons cannot be downloaded (no button; `extlink` message). While
  `ISH_CONFIG.bunnyLibrary` is empty the upload box is replaced by a "coming soon" note. Tips shown: Unlisted not Private, age-restricted
  medical videos do not embed, Drive only for small groups; paid lessons (price > 0, not a free preview) get a warning that links can be shared.
  When Bunny is set up, uploading a file replaces the link lesson by lesson.
- **Lecturer guide (owner, 18 Nov 2026: "the guide … and guidance about the type of video and lectures and our terms for acceptance, quality,
  noise"):** page `#studio-guide` (js/guide.js, open to everyone): publishing in 6 steps, video standards (picture, sound, slides, length),
  content standards, acceptance terms (what the review checks + not allowed + returned with notes), after publishing. Linked from the studio
  menu, the dashboard quick actions, the apply page and the lesson editor. "Send for review" now needs the tick «I confirm the course meets the
  standards… my own work… identifies no patient» (`#gdok`). Wording of the terms is mine; the owner may change it.
- **No internet on the live site (owner, 18 Nov 2026: the home page kept spinning offline):** supabase-js waits for a session refresh that never
  comes, so `IS.route` now shows the offline card at once when `navigator.onLine` is false (pages in `OFFOK` still open: downloads, dl,
  settings, terms, pick, studio-guide) and any page still loading after 12 s shows "connection very weak" + Try again. Back online, that page
  reopens by itself. `IS.loadMe` keeps the account signed in offline from `ish-me` even when the session could not be renewed (sign-out clears it).
  Tested with the real supabase-js in Chromium (served locally), going offline mid-use and starting offline.
- **Android smear test switch (owner, 18 Nov 2026: the friend still sees it after three passes):** `ishrahli.org/?safe=N` (kept on that device in
  `ish-safe`, head script in index.html sets `html[data-safe]`, red "SAFE N" label at the top): 1 = all off, 2 = top/bottom bars not fixed,
  3 = no shadows/animations/blur/blend, 4 = no banner pictures; `?safe=0` back to normal. Use the friend's answers to make the real fix.
- **Saved page copies offline (owner, 18 Nov 2026: offline card was not enough):** every page a signed-in account opens online (not dl, lesson,
  control, security, studio-lesson, pay) is kept as its last HTML in localStorage (`ish-pg:<hash>`, index `ish-pgx`, 25 pages, 300 kB max each,
  tied to the account id); without internet that copy shows under a note "last saved copy"; pages never opened show the offline card.
  Sign-out clears them (`IS.clearCopies`).
- **Google's own button (owner, 18 Nov 2026: students saw "Sign in to fglawgpusfbgkokpnoej.supabase.co"):** with `ISH_CONFIG.googleClientId`
  the sign-in sheet loads https://accounts.google.com/gsi/client and renders Google's button (`IS.gsiMount`, popup, FedCM); its ID token goes to
  `sb.auth.signInWithIdToken` (`DB.googleToken`, raw nonce to Supabase, SHA-256 nonce to Google), so Google names ishrahli.org. If the script
  fails, our button and the old redirect stay. Google Cloud client needs every site address as an Authorized JavaScript origin
  (https://ishrahli.org, https://www.ishrahli.org, https://ishrah.pages.dev for previews).
- **Request changes on a lecturer application (owner, 18 Nov 2026):** status `changes` + note (control-apps «Request changes», `IS.ACT.appchg`,
  notification to the applicant); the applicant sees the notes on #studio-apply, edits and sends again («Send the updated request» → pending;
  the reviewer sees «Updated after you asked: …» and gets a notification). Migration 009_app_changes.sql: update policy allows status
  pending/changes; ish_guard lets the applicant move changes → pending only.
- **Roles shown (owner, 18 Nov 2026: "identify someone as admin or lecturer or student, or 2 things"):** `IS.myRoles()` = team role (control),
  Lecturer (studio, when approved), Student only when neither (owner: "if lecturer or admin don't put student"); `IS.roleChips()` shows them as coloured chips that open each space: on Home under the
  greeting when an account has 2+ roles, and at the top of the More sheet. The studio switch (side menu, More) appears only for approved
  lecturers. Approved lecturers see "Lecturer studio / Open the studio" instead of "Join as lecturer", and Home "Teach" becomes "My studio".

- **Phone page review, continued (18 Nov 2026, after the other account hit its limit mid-review):** welcome message no longer writes «د.»
  twice (`IS.drName` strips a title already in the name); My Library title is English-big like every page and its tabs are a 3-a-row grid on
  phones; Profile shows the real role (e.g. مالك المنصة) instead of «طالب طب»; Support request types 2 a row on phones; My downloads
  storage line reads the right way round in Arabic and an empty list shows 0 KB; every visible file box uses the app's own button and
  language (`IS.fileUI`, also for boxes added later; hidden pickers such as the profile photo are left alone). Test (preview copy with an
  empty config.js served on a port): `PORT=8821 node tools/ishrah/phone.js "<pages>" <shots dir>` lists text cut off, things wider than the
  screen and doubled greetings for each page.
- **No more preview branches (owner, 18 Nov 2026: "no need to work with branches, now the domain works"):** every finished change goes
  straight to the live site: push to `ccr-38b3f943-ba1ode` (it publishes https://studentmasterreview.com; ishrahli.org redirects there). Either account: fetch, continue from that
  branch, push back to it (and to the account's own session branch only if the session requires it). Test in a local preview copy first.
- **Start page on one screen** (owner, 18 Nov 2026: "not well organised, scrolling for nothing" on phone and tablet): `IS.fitPick()` gives
  `.pick` exactly the height left on the screen and the speciality cards share it (photo grows, names stay). Phones: Medicine across the
  top, the other four 2 × 2; laptops and landscape tablets: five in a row; portrait tablets: 3 + 2. No scroll at 360×640 … 1440×900
  (test: `PORT=8821 node tools/ishrah/pick.js "<sizes>" <shots dir>`).
- **Android tablets, fourth pass** (ghost copies while scrolling, side menu leaving an empty strip at the bottom): on touch screens
  (`hover:none`) the side menu is `100lvh` tall, the fixed bars are on their own layer (translateZ), and page cards have no shadows,
  transitions or animations. If the owner still sees ghosts, ask him to try `?safe=1…4` and tell which number stops it.
- The old phone sign-up in flow.js / flow2.js: they now set `ish-spec` and take `PORT`; flow.js stops at «publish course» (`[data-act=cpub]`)
  in the review screen — still to update.
- **Whole-app check (owner, 18 Nov 2026: "2 search places and the sign-in duplicated … I don't want to search such issues and tell you one by
  one"):** `node tools/ishrah/audit.js [ph,tp,tl,tx,ts,lp] [pages]` (PORT = a preview copy with an empty config.js; shots in au/) opens every
  page at phone 390, tablet 820×1180 / 1180×820 / 1280×800 / 1024×600 (touch) and laptop 1440, signed out and signed in (+ one detail page of
  each list) and reports DUP-SEARCH, DUP-AUTH, DUP-BTN (same text and same target), WIDE/OFF, CUT, ROW (grid last row under 62 % filled),
  SCROLL (page scrolls only a few px), TEXT (undefined/null/NaN…), OVER (texts drawn on each other), UNDER (end of the page under the bottom
  bar). **Run it after every layout change and fix what it reports before pushing.** Rules that came out of it:
  - one search and one sign-in per screen: `IS.dedupe()` marks body `mq` (the page shows its own search box) and `min` (it shows a sign-in
    button); the top bar then hides its search (field and phone icon) or its «دخول».
  - side menu and page scroll separately: `#side{overscroll-behavior:contain}`, `IS.sideLock()` (a side menu with nothing to scroll does not
    take the finger), `html,body{overflow-x:clip}` (the page never slides sideways).
  - even rows: `IS.evenRows` covers more grids (`EVEN`), and when the count cannot divide evenly it tries cards up to 22 % narrower first.
  - one edit button on the profile («تعديل الملف»); the speciality banner counts accepted lecturers of that speciality (`IS.lecSpecs`, the
    same rule as the Lecturers bar), not only those with a published course.
- **Who is online (owner, 18 Nov 2026: "indicators like who is online and who is not, or last activity time or date"):** migration
  `010_presence.sql` (`hide_seen`, `ish_seen()` heartbeat, `ish_presence(ids)`, `ish_team_seen()`; tested on a local Postgres: a student gets
  only lecturers and the team, never other students or anyone who hid it; the team gets everyone; a visitor only lecturers). App: `IS.beat()`
  writes last_seen on opening, on every page and once a minute while the app is on the screen; a page puts `IS.seen(id)` (green «متصل الآن»
  = active in the last 5 minutes, else «آخر نشاط قبل …») or `IS.av(o, cls, id)` (green ring) where a person is shown, and `IS.hydrateSeen()`
  fills them after the page opens and every minute. Shown on: lecturer cards and page, the lecturer on course pages, Our team, community
  authors (lecturers/team only), control students / lecturers / team lists, support page and conversations («فريق الدعم متصل الآن» for the
  student, the student's last activity for the team). Settings → Account → «حالة الاتصال» (lecturers and team): shown / hidden.
  `IS.ago` counts in standard Arabic (دقيقة · دقيقتين · 3 دقائق · 11 دقيقة; ساعة/ساعات; يوم/أيام/يومًا). On phones a list row's name
  takes the first line (`.tr>.grow`).
- **Start page on phones (owner's phone, 18 Nov 2026: round signs hidden behind thin strips of picture):** the four small cards drop the
  round sign, the subject count is a white label on the picture's corner (Medicine too), and the picture takes the room; signs always draw
  above pictures (`.pkt` z-index). Counts use `IS.cnt(n, 'sub'|'course')`: 1 مادة · مادتان · 3–10 مواد · 11 مادة (كورس · كورسان · كورسات).
- **New emblem and top bar (owner's design picture, 18 Nov 2026: "the logo and the search bar place and design"):** the emblem is an open
  book, a heartbeat line and a stethoscope, drawn as SVG in `img/logo_gold.svg` (file name kept so `IS.logo()` and palettes.py's colour
  copies work; it follows the app colour), on the Home banner without a tile, start page, certificates, control banner; app icons
  (icon-512/192, apple-touch-icon, favicon) rendered from it on navy. Top bar: «اشرح لي» in white after the emblem (no small line), a wide
  white search pill with its sign in a round button (laptops; Home's banner search is hidden there so the screen keeps one search), a
  day/night button (`data-act=theme`, sun/moon) in the gear's place (Settings stays in the side menu and «More»), bell, account.
  Fixed: on 1024–1279 px the account photo was hidden with the name.
- **Course / lecture requests to lecturers (owner, 18 Nov 2026: "the request can't be forwarded to another lecturer; it should be able to
  name a specific lecturer or be general"):** migration `011_lecturer_requests.sql` (tickets.lecturer_id / lecturer_name, ticket_msgs.lec;
  the named lecturer may read and answer that request only, `ish_ticket_lec_guard` stops a lecturer changing anything but its state; tested
  on a local Postgres). Ticket kind `course` = «طلب كورس أو محاضرة»; the message form has «إلى»: «عام: فريق المنصة يختار المحاضر المناسب» or a
  lecturer (the student's speciality first); each lecturer page has «اطلب كورسًا أو محاضرة» (form opens on that lecturer). Team: «إسناد إلى…»
  lists the platform team and the lecturers (forward = notification to the lecturer and the student). Lecturer: studio menu «طلبات الطلاب»
  (`studio-requests`, conversation `lec-ticket/<id>`); answers show as «<name> · المحاضر». Test: scratchpad lreq.js journey (student →
  lecturer page request, general request, lecturer answers, owner forwards, student reads).
- **One lecturer request per person (owner, 18 Nov 2026: "I accepted a request as lecturer, then found it duplicated: waiting and the lecturer
  accepted"):** the form sent from two devices made two rows; approving one left the other waiting. Now: the apply form updates an open request
  instead of adding one; approving closes the person's other open requests; Lecturer requests, the control dashboard and the academic dashboard
  count waiting requests with `IS.cleanApps` (not someone already a lecturer, one per person) and the requests page closes a stray waiting
  request of an active lecturer. Migration `012_one_lecturer_request.sql`: tidies existing duplicates (newest kept, older ones «Duplicate
  request»), a unique index allows one open request per person, a trigger closes open requests when a lecturer becomes active (tested on a local
  Postgres). **Owner still has to run Actions → Ishrah → apply database for 010, 011 and 012.**

## Study sections (owner, 18 Nov 2026)

- Students choose a speciality at `#pick`, then a section at `#pick-section` in this order: Basics, Clinical, International Exams, House Officer. The current section appears on Home and in the sidebar or mobile header. The section chooser links back to the speciality chooser. Each speciality remembers its last section on this device (`ish-study-sections`).
- `IS.studyScope` uses a known subject's speciality and section, with the saved course or file fields as a fallback. The Studio course form offers only subjects in the chosen speciality and section. Each student space shows its own subjects, published courses, lecturers, library files, community discussions and learning paths. A lecturer appears in each section where they have a published course. Lecturer profiles, search, course requests, My Learning, favourites and the certificate list follow the current space.
- Cross-section links to a course, lesson, lecturer, library file or thread offer to switch spaces before showing the content. Studio and Control can still preview the material they manage. The events calendar is organised by speciality. Account tools and saved offline downloads are available across sections, and cached study pages are keyed by speciality and section.
- This change uses the existing data fields, with no new migration. `PORT=8821 node tools/ishrah/space.js <width>` exercises all four Medicine sections, a second speciality, direct links, persistence and Studio subject selection in a local preview. `PORT=8821 node tools/ishrah/audit.js ph,tp,tl,tx,ts,lp` includes the new section chooser.

## Section previews and public course requests (owner, 19 Nov 2026)

- On the section chooser, the top chip names the speciality and opens `#pick`. The small “Choose your section” bar is a heading. The four picture cards fit within one screen. The grid uses two columns on phones and taller desktops, and four columns on short landscape displays.
- Home opens a scrolling feed for the current speciality and section. Courses, announcements, approved requests, events, news and discussions can be filtered by type and sorted by Newest or Popular. Popular uses available engagement counts (enrolments, joins, votes, ratings, registrations and replies). Control can publish announcements and news to a section or the whole platform. Lecturers select the section when publishing events. Older events without a section stay available through Events.
- Students submit a general or named-lecturer course request with an optional fixed proposed price in SDG per person, a date and time in Sudan time, rules, and a signup target. Control → Requests → Course requests uses the existing course-review permission to approve or decline before publication. Readers can react, comment and join. The author can close joining after approval, set it to close automatically at the target, or delete a request without paid or pending seats. Early signup expresses interest. A positive accepted fee moves the request to payment and counts confirmed seats.
- Approved lecturers use Studio → Teaching opportunities to send availability and terms. Lecturers publish their proposed terms with a fixed price on the request, and the requester can accept one offer. The agreed terms appear above the signup controls for everyone. Offer conversations are limited to the requester and the lecturer. Named requests notify the chosen lecturer and offers, messages and decisions send in-app notifications. Closed requests keep their public discussion visible and private negotiation available.
- Approved lecturers can add a picture, a YouTube or Google Drive preview, a linked course and up to six highlights when writing a course preview. Video loads when the student clicks Watch preview. Course requests and community posts have like and dislike reactions and an approval percentage calculated from them. The same account can switch or remove its reaction. Discussions use the existing replies and moderation controls.
- The interface uses one language per label. Arabic mode shows Arabic navigation and headings. Catalogue names such as Medicine, Physiology and USMLE stay in English. English mode shows English interface labels. This replaces the earlier bilingual-heading rule.
- `013_course_requests.sql` adds the request and feedback tables, audience fields, media fields, row-level security and transactional signup, offer and vote commands. The production workflow applies and verifies this numbered file before deploying when it changes. The earlier numbered migrations retain their existing manual workflow. Browser journey: `PORT=8821 node tools/ishrah/course-requests.js 390` and repeat at 1440. The journey also checks the feed, media and reactions. The section fit, language and scope journey is `tools/ishrah/space.js`.

## Public teaching agreements

- `014_public_course_terms.sql` exposes only terms explicitly published by the lecturer on an approved request. The requester accepts the published terms, which appear as the teaching agreement above Join. The request card shows the title, lecturer, fixed price, and date before the details, public agreement, files and actions. The lecturer can enter a date and time in Sudan time. Offer conversations remain private.
- Offers submitted while the form promised privacy become public only when that lecturer supplies a fixed price and publishes them. The production workflow applies the new migration before deploying. The course-request browser journey checks public proposals, the accepted agreement, signup, and private messages.

- Feed posts use coloured emoji actions for like, dislike and comments. Approval is likes divided by total positive and negative reactions. The comment icon opens comments inside the feed card or jumps to the comments already on a detail page. The migration maintains counts for course-request comments.
- The community composer gives students Discussion and Question, with course requests in their own form. Active lecturers and staff with permission to add announcements also get Announcement and Course preview. The database enforces these post types. The feed filters each type and earlier posts with preview media are labelled Course preview.
- Requests can include up to four pictures or supported documents of at most 10 MB each. The private `course-request-files` bucket and attachment policies give access to the requester and course reviewers while the request is pending. Everyone can see attachments on approved requests.
- Paid course previews link to a published course and use its listed fee. Positive accepted teaching agreements use the same Bankak checkout and Control → Payments receipt queue. The payment screen shows the speciality, section, account, exact amount, name, phone and receipt field. Receipt submission reserves a seat up to the target when automatic closing is enabled. Finance confirmation counts the student as joined. My Learning shows paid group enrolments, and Studio includes those payments in student lists and earnings. Free agreements use direct signup.
- `014_public_course_terms.sql` adds attachment access and receipt-backed group enrolment. The payment guard keeps positive enrolments pending until approval. Finance uses the existing Bankak account from Control → General settings. No payment credentials or new banking configuration are needed.

## Receipt-only payments

- The Bankak checkout for courses and teaching groups shows the account details and exact amount. Students submit their name, phone number and receipt image. Migration `015_payment_receipts.sql` removes the transaction-number requirement and keeps old payment records intact.
- After submitting a receipt, students land on `#payment/<enrollment-id>` and see Under review, Approved or Rejected. The course, request and My Learning link to the status when applicable. Rejection includes the finance reviewer’s reason and students can submit a new receipt if enrolment is open.
- Control → Payments lets finance staff message a student privately about any paid enrolment. The message lives on that payment’s status page and sends an in-app notification. The database restricts messages to the recipient and finance staff with payment access. Sending a message leaves the payment status as it was.

## Section publishing and offline navigation

- Home → Create a post opens a role-specific chooser for the current speciality and section. Students get Course request, Question and Discussion. Approved lecturers also get Create a course, Create an event, Course preview and Announcement. The real course form starts in the selected study space.
- A course can be recorded, live online or both. Studio stores the fee, course details, maximum students, start date and time in Sudan time, teaching method, cover and optional YouTube or Google Drive preview. Live-course session links are stored separately and accessible to confirmed enrollees, the lecturer and authorised reviewers. A paid seat is reserved by a receipt under review. Rejection makes the seat available again.
- Control → Requests → Question review lets reviewers approve or decline new section and lesson questions. Authors see their status before publication and receive a notification when a decision is made. Declined questions show the reviewer’s reason. Discussions keep their usual publishing flow.
- Lecturer applications accept one or more teaching specialities and require one or more sections for each selected speciality. Approval carries those exact study spaces onto the public profile. Approved lecturers can edit their choices in Studio → My page. Existing lecturers with published courses keep their previous placement until they choose teaching specialities. Existing lecturers without courses are matched by professional speciality, with Medicine used when no match is known. Course listings remain scoped to the selected section.
- Each of the 20 built-in study spaces has distinct artwork in the section chooser. Courses uses the shared catalogue banner for a section and the subject’s picture on subject pages.
- Arabic mode keeps Arabic instructions in the research request form and English chapter titles. Greetings use Dr. for Latin-script names and د. for Arabic-script names in both interface languages. Chapter identifiers and the selection behaviour are unchanged.
- The browser saves the app shell for offline startup. Previously viewed browse pages can open from the device while live data refreshes. Saved pages are scoped to account, language, speciality and section. Offline startup restores study settings and the saved account without waiting for Supabase, and downloaded lessons are available from My downloads. Posting, live sessions and payments still require an internet connection.
- `016_section_publishing.sql` adds teaching formats, seat limits, private session links, the question-review queue and lecturer teaching specialities. The production workflow applies it before the app deploys.

## Library activity and ratings

- Newly published books, slides and files appear in the selected study space’s Home feed from their publication time. Home has a Library filter and Newest, Popular, Best rated and Most rated sorting. My Library offers Newest, Best rated and Most rated. The file page and cards use the same rating per file and one editable 1–5 star rating per signed-in account. Reactions and comments remain separate.
- The file reader opens inside the app. Signed-in readers can download from Home, My Library or the file page. The app stores its existing encrypted offline copy. PowerPoint and other Office files keep the original upload and use an accompanying PDF for the in-app reader and offline download. PDFs, images and plain text open directly.
- A supplied cover takes priority. New PDFs use the first page and images use a small copy when a cover is absent. Other or previously uploaded files without covers use a styled file thumbnail. Migration `017_library_activity.sql` adds publication time, shared feedback, and visibility policies for stored files and new covers.
- My Library replaces the Books tile with **Exams** and the Presentations tile with **MCQs** in both languages. New uploads use the updated categories. Previously published books also appear under References, and older presentations can still be found in All and search.

## Lecturer payouts

- Lecturers manage the Bankak account from Studio → Earnings → Bankak account, or from My page. Migration `018_lecturer_payouts.sql` moves existing details from the public lecturer profile into a private table. Only that lecturer and staff with `payout:approve` can read them. Payout receipts are served through short-lived signed URLs in the private `payout-receipts` bucket.
- Control → Lecturer payouts lists pending requests, outstanding balances and payout history. Finance makes the Bankak transfer, then selects its course or teaching group, records the amount and uploads the receipt. They can add a transfer reference and a note for the lecturer. The database checks the available balance across the lecturer’s earned share and the selected course, including past payouts. A duplicate submission with the same receipt is treated as a retry.
- The lecturer sees the amount, course, date, receipt and finance note from Studio → Earnings or the in-app notification. Older payout history stays accessible. The live workflow applies migrations `017` and `018` before deploying.

## Lesson layout, course pricing and Google sign-in

- Lesson pages put the title, lesson position and main media in one reading column. The lesson list, progress, course download and certificate share one panel. It opens below the player at every screen size. The video, outline and study tabs use the same full-width column. The active lesson stays in line with the others. Previous and Next follow the actual course order, and the notes, questions and description tabs support keyboard navigation. Questions load when their tab opens.
- Studio → Course details offers **Free** or **Paid**. New drafts start as Free. Paid requires a positive fee, and an existing course opens with the choice that matches its saved price. Free saves a zero fee and retains the existing free-enrolment flow. The public course cards and details show the fee or free status and identify paid courses.
- Google’s branded sign-in button stays primary. An additional account chooser requests Google's `select_account` prompt. The sign-in sheet gives recovery steps for Google's browser account limit and keeps email and phone available. If Google or Supabase returns a sign-in error, the sheet shows the recovery options. The Google account limit applies inside the browser. A private Chrome tab can be used to sign in with the same Google account.


## Compact lesson layout and in-place feed feedback

- Continued from the shared branch after the Studio and course artwork updates, the compact layouts, and migration `019_report_moderation.sql`. New section posts and course requests publish immediately, with reports handled in Control → Community. Legacy items awaiting review keep their existing queues.
- The lesson outline opens below the player and stays closed by default. The study panels follow at the full lesson width.
- Likes and dislikes update immediately on their card and reconcile from one save request. The app restores the previous display if that save fails. Comments open in the feed card with a local composer and recent replies. Announcements have Like, Dislike, Comment and Report, with Share removed.
- Library ratings open a five-star picker from the feed, catalogue or file page. One click saves the reader's rating and updates the shared score in place. The old file rating links open the picker when followed directly. A file's uploader can view reader ratings.
- Migration `020_announcement_feedback.sql` adds feedback only for public notices. It reuses replies and their moderation, and returns updated reaction and rating totals in the same write request. The production workflow applies it before the matching client deploys.

## Medicine section artwork and feedback on every feed post

- Medicine → Choose your section uses the original Anatomy, Physiology and Biochemistry artwork in `img/sec_basics.webp` for Basics. International Exams uses the owner's supplied USMLE poster, optimized into `img/choice_usmle.webp` and fitted to show the whole artwork. Clinical and House Officer keep their photos. [USMLE artwork source](https://www.laumed.org/blog/comprehensive-guide-to-usmle)
- Home puts Like, Dislike, Comment and Report in one row on every card, including courses, events and news. Likes and dislikes update immediately. Comments open inside the card. Announcements have no Share button. Every regular post's approval is its percentage of positive reactions. The feed uses that percentage for Best rated and reaction count for Most rated. Enrolled learners' course reviews continue to appear on the course.
- Library cards, the feed and the file page open the same five-star picker in place. The selected star highlights immediately and the shared rating updates on save. Readers can change their rating. Uploaders can see the rating their file received. Reports for course listings, events and library files go to Control → Community for review, with publication managed in the relevant Control area.
- `021_feed_interactions.sql` extends the existing feedback, replies and reports to courses, events and news, and supports reporting library files and comments. It keeps reactions and comments restricted to published activity. GitHub Actions applies it before publishing the browser update. Asset version `140`.

## Speed, book reader, one score (owner, 19 Nov 2026)

- **Speed** ("very slow moving between places, pictures appear slowly"): `DB.q` / `DB.one` (Supabase) keep each read for 45 s and send a read
  asked twice at once only once; any insert, update, delete, upsert, `sb.rpc` or sign-in change empties the store. Signed file addresses are
  reused for 50 minutes (`createSignedUrl` 3600 s, kept in `ish-signed`), so the browser keeps covers and photos in its cache. sw.js: the app's
  own pictures, fonts and `pdfjs/` come from the phone first and refresh in the background; uploaded pictures (Supabase storage, image
  requests) are kept by file path in cache `ish-media`; the app page itself waits at most 250 ms for the network before the saved copy
  opens. Saved page copies now open at once on every student page (`QUICK_COPY` = `READABLE_COPY`), also for team members.
- **Book reader** (`js/reader.js`, "books must open perfectly, as in a real PDF reader"): `IS.openReader({id, title, url | blob, page})` opens a
  full-screen layer over the app (Back closes it). Pages drawn at the screen's pixel density only near the screen (IntersectionObserver),
  far pages released; real text layer (copy, select); highlight in 4 colours (`ish-hl:<id>`, tap a highlight to recolour or remove; list in
  «تظليلاتي»); search the whole book; zoom − / + / Fit, pinch and Ctrl + wheel (`ish-rz`); page number tap = go to page; last page reopens
  (`ish-rpg:<id>`); a tap hides the bars; full-screen button; keyboard arrows. `IS.renderLibraryDocument` hands every PDF to it (file page and
  My downloads offline). **Fonts:** pdf.js gets `cMapUrl` and `standardFontDataUrl` from our own copy `ishrah/pdfjs/` (cmaps + standard_fonts of
  pdfjs-dist 3.11.174) and `useSystemFonts: false`: books that do not embed Times/Arial were drawn with wrong letter widths on phones (the
  "distorted text" the owner saw). Test: scratchpad rdr.js with a 201-page PDF (first page with text < 1 s, select, highlight, zoom, search
  48 hits, jump, Back).
- **One score everywhere** ("the rating should depend on likes and dislikes, with a grade title as we grade books"): `IS.grade(row)` = every
  like 5 stars, every dislike 1 star, every book star rating itself; average out of 5 → `IS.gradeInner` shows stars (text ★ with a gradient fill:
  phones have masks switched off), the number, a coloured grade (ممتاز ≥ 4.5 · جيد جدًا ≥ 3.75 · جيد ≥ 3 · مقبول ≥ 2 · ضعيف; «لم يُقيَّم بعد»
  with no votes) and the number of votes. Feed rows = Like · Dislike · Comment (· Share) … score · Report; phones put the score on its own
  line. The bar keeps its counts in data attributes and `regrade()` updates the score after every like, dislike or star (`IS.regradeBars`).
  Books: the score badge is the button that opens the star picker.
- Medicine → International Exams uses `img/choice_usmle_wide.webp` (the poster with blurred sides, 16:9) so it fills its card; on phones the
  four sections are wide cards one under another with the name on the picture. Studio → My page has a live preview of the page colour.
  Round avatars never stretch in list rows (`.li>.av`). Asset version 141, shell cache ish-v46.
- File page: the «Read in the app» section is gone; the main button beside the book is «Open the book» / «Continue reading · p. N» (`IS.ACT.readbook`: PDFs open the full-screen reader, pictures and text files a sheet; `#file/<id>/read` opens it at once). Course cards and the course page show the same score (`IS.gradeInner`) instead of the old course-review star; tapping a feed score opens «How this rating is made» (likes, dislikes, enrolled students' reviews or book stars).
- **Team Manage menu (owner, 19 Nov 2026: "an admin should be able to delete or edit any post or book"):** `js/manage.js`. `IS.manageBtn(kind, id)` = ⋯ button shown only to team members whose role allows it (post: community edit · file: library approve · news: notify edit/delete · notice: notify delete · event: events edit/delete · course: review approve). It sits in every feed card header and, through `IS.onRoute` (called by the router after every page), in a gold «Team tools» bar on post, file, news, event and course pages. The sheet edits the title and text (book: title, author, description; course: title, short description) and deletes: posts and files get status «removed» (undo from Control), news/notices/events are deleted, courses are hidden. Edits and deletions go to the activity log.
- **Courses are graded only by students who joined** (owner, 19 Nov 2026): `IS.grade(row, 'course')` uses only the reviews (the database already accepts a review only from an active enrollment, free or paid); course cards in the feed have no Like/Dislike buttons; the score sheet says only enrolled students can rate, from the course page. Feed Best rated / Most rated sort by the same score as the cards.
- **One comment design** (owner, 19 Nov 2026: "this looks distorted"): `IS.commentItem` = picture, name · time, text, then small matching pill buttons (⚑ إبلاغ, 🗑 حذف for the writer or moderators); used on the book page, inside feed cards and for discussion replies (`.cmt`, `.cact`).
- **Library series / groups of files** (owner, 19 Nov 2026: "upload multiple files as a group, like sheets; open nicely as a book series, ordered"): `js/series.js` + migration `022_file_series.sql` (files.series_id, series_title, series_no; applied by the deploy workflow). Upload window has two modes: One file · A group of files (series name, type, subject, author, description, several PDFs/pictures at once, sorted by name with numbers in order (1, 2, 10), each part renamable and movable up/down, progress «Uploading part 2/5»). Each part is a normal file row (review, rating, comments, download). The library and the Home feed show ONE card per series (`IS.seriesCollapse`, `IS.seriesCard`: stacked cover, number of parts, pages, «Open the series»); `#series/<id>` = header (cover, title, parts, pages, «Start with part 1» / «Continue: part N») and the ordered parts (open, download, page reached, ✓ when finished); a part's page shows «Part N of the series: …»; the reader shows «End of this part → Part N+1» at the end. Parts awaiting review appear one by one in Control → Library.
- **Paid or free library files, sold by anyone** (owner, 19 Nov 2026: "the upload file should also appear as paid or free and has tag; even
  students can share paid files or free; publishing goes through admin; students can gain money according to their selling"): `js/sell.js` +
  migration `023_paid_library.sql` (applied by the deploy workflow). Upload (one file or a series) has Free / Paid + price in SDG and up to 8
  tags (`IS.sellFields`, `IS.readSell`); a series has one price and is bought whole. Student uploads stay pending until Control → Library
  publishes them (it shows price and tags). Paid files show a gold price badge and «اشترِ · price» (`IS.buyBtn`) instead of Open/Download;
  Bankak receipt → `file_buys` (pending) → `#purchase/<id>` status → Control → **Library sales** (menu, perm `pay`) approves or rejects →
  the buyer reads and downloads. The database decides access: storage rule `ish_read` + `ish_file_open(files)` let only the owner, library
  staff or a buyer with an approved purchase read a paid file (covers stay public); the purchase trigger takes price, title and seller from
  the file, needs the receipt, refuses buying your own file and a second open purchase. Sellers earn `file_share` % (settings, default 70):
  `#sales` (Library → «مبيعاتي») = figures, Bankak account (`seller_accounts`, private), «اطلب تحويل الرصيد», sales list, transfers with receipts;
  Finance records transfers in Control → Library sales → Sellers to pay (`ish_seller_payout`, checks the balance). Tags are searchable
  and tapping one searches the library. Tested on a local Postgres (access before/after approval, series, own file, duplicate, payouts over
  balance) and in the browser (scratchpad sell.js: seller → publish → buy → approve → open → payout) at 390 and 1440.


## Series covers and balanced feedback

- Group uploads let each part have its own optional cover. The uploader can reorder parts while keeping each cover and PDF reading copy attached to its file. PDFs use the first page and images use the uploaded image when no cover is chosen. Office files use the first page or slide from their PDF reading copy. A failed upload can resume in the same open form.
- Series pages show a thumbnail for each part. Older parts without a saved cover lazily render a first-page preview when the current reader can open their document. Library cover links use an account-scoped cache and a single batched lookup for uncached covers. Previously visited series pages can show their saved layout while refreshing.
- Series reactions and star ratings belong to the series itself. The Home feed, My Library, and the series page share the controls. Migration `024_series_feedback.sql` stores the votes and is applied by the deployment workflow.
- Likes and dislikes have equal and opposite weight. The score uses the submitted star average as the base, or 3 when there are only reactions. The adjustment is (likes − dislikes) divided by the total number of reactions and submitted ratings. Scores stay between 1 and 5. Course scores continue to use enrolled students' reviews.

## Library upload rights, uploader edits, and navigation

- Series cards place the Free or Paid badge in the action row beside Open the series.
- New single-file and series uploads require a declaration of origin and sharing rights. Only the uploader’s original work that is not already freely available can be sold. Redistributable free material or work shared with the creator’s permission stays free and requires public source attribution. Migration `025_library_upload_rights.sql` enforces the declaration and price constraints. Reviewers see the declaration in Control → Books & files and confirm it before publishing a paid upload.
- My Library → My uploads and the file page let uploaders propose changes to the title, author, description, tags, file, reading copy and cover. The current version remains available until an authorised reviewer approves the proposed version. Control → Books & files → Edits awaiting review shows proposed changes. Reviewers can approve, return with a note, or hide or remove a file. They cannot directly rewrite library uploads. Migration `026_library_file_revisions.sql` manages private revisions, reviewer access to proposed attachments and uploader notifications.

## Multiple library subjects, series edits and PDF bookmarks

- One file or a series can be tagged with multiple subjects from its study section. Existing single-subject uploads still appear under their original subject. The library includes a series once under each matching subject. Subject names remain in English in both interface languages.
- The uploader can edit shared series information from the series page and edit each part from the ordered parts list. Shared title, author, description and subjects go to Control → Books & files for review. Approving a shared edit keeps the parts, their order, and their individual publication status. Migration `027_library_subjects.sql` checks the study section and keeps shared and individual edits in separate review entries.
- Online PDF reading opens the viewer while the app requests the signed address and prepares PDF.js. The reader renders the first or saved page before drawing nearby pages. Search text is visible, and tapping a result jumps to highlighted matching text. Readers can save and remove page bookmarks on their device, and the bookmark panel shows the PDF's own contents when available. Asset version `152`, with reader version `153` for the bookmark label.
- All public scores use one neutral starting score of 3 out of 5, then average the real feedback with it. One like gives 4.0 and one dislike gives 2.0. The neutral score has less influence as more people vote. File and series stars take precedence over the same reader's reaction in the score, while the reactions remain visible. Courses use enrolled students' reviews. Migration `028_balanced_ratings.sql` maintains the overlap counts and returns them with the feedback update.
- Same-area navigation keeps the current page visible and inactive while an uncached destination loads. Saved student pages already open from their last copy. Read-only database calls and presence updates no longer clear unrelated cached reads. First loads and fresh data still depend on the network.

## Discussion publishing

- `029_discussion_publishing.sql` makes the shared staff check resolve `public.ish_team()` from within the post-publishing trigger. Discussion publishing keeps the existing student and lecturer permissions. The deploy workflow verifies that the staff check runs with an empty search path before publishing the app.
- The Community rules panel in both languages asks members to respect others, post useful and relevant material, check and cite sources, avoid duplicates and spam, and report violations. Student script version `153`.

## Study section names

- Basics, Clinical, International Exams and House Officer keep their English names in the Arabic and English interfaces. The header, sidebar, section chooser, study page titles and course and upload forms use the English category names. Actions and page labels such as «تغيير» and «اختر قسمك» still follow the selected language. Updated scripts use asset version `154`.

## Stars are the rating, reactions are popularity; space members; welcome band (owner, 19 Nov 2026)
- **Rating = stars only** ("like, dislike just make the post popular … rating as stars; 1, 3 and 5 stars ≈ 3"): `IS.grade` is the plain
  average of the star ratings (no neutral 3, likes/dislikes not counted). Every feed item (post, course request, announcement, event, news,
  file, series) has the star picker (`IS.libraryRating(row, true, kind)`, saved by `ish_feed_rate(kind, target, stars)`; authors cannot rate
  their own). Courses keep enrolled students' reviews. Feed sort «الأكثر شعبية / Most popular» = likes + dislikes (comments only break ties);
  Best rated / Most rated use the stars. Migration `030_star_ratings.sql` (rating_count / rating_points on notices, events, news,
  course_requests; counter trigger; stars allowed on every kind except courses). Supersedes "Series covers and balanced feedback" and the
  neutral-score note in "Multiple library subjects". Test: scratchpad stars.js (1 + 5 stars = 3.0; a like leaves the score).
- **Members of each speciality space** ("each speciality has its own sign-in; show how many doctors or nurses and how many online, also
  lecturers"): `031_space_members.sql` — table `space_members` (user, spec, joined_at, last_seen), `ish_space_join(spec)` (a signed-in
  account that opens a space joins it; `IS.beat` renews it every minute via `IS.spaceJoin`), `ish_space_stats(spec)` (counts only, visitors
  too): members (non-lecturers), online in the last 5 minutes, lecturers (active, teaching that speciality or members of it), lecturers online.
  A row under the Community banner, never on its picture (`IS.spaceBox`, filled by `IS.onRoute`, refreshed every minute): 4 figures + «أنت عضو في مساحة Medicine» or «سجّل الدخول
  لتنضم…»; the subtitle names the speciality. manage.js `IS.onRoute` now chains the previous hook.
- **Home welcome band on phones/tablets** ("organise that blue bar"): logo at the start, greeting / section / speciality beside it, role
  chips under the text, search across the full width (CSS block at the end of app.css). Asset version 155, shell cache ish-v55.
- **Welcome band, owner's own design** (19 Nov 2026, from his picture): gold greeting, big white section name, speciality in light blue, role
  chips; the logo in a glowing glass circle on the other side; a faint heartbeat line across the band (inline SVG, no photo); search across
  the bottom (laptops keep the top-bar search). **The glass-circle logo is the app's logo look** (owner: "depend the logo like this in the
  app"): `.glogo` style also on the top bar logo and the start page. CSS block at the end of app.css (overrides the earlier band rules).
  Asset version 156, shell cache ish-v56.
- **Reader on phones, second pass** (owner, 19 Nov 2026: "opening a book is very slow; no bookmark or contents list; zoom on the phone moves
  in a disorganised way"): (1) pdf.js asks only for the pieces it needs (`disableAutoFetch`, `disableStream`, 256 KB ranges; the first page
  shows before the whole book is downloaded when the file server allows range requests) and the opening screen shows the download %. (2) Top
  bar: Contents (list icon) and a quick bookmark button for the page in view (gold when saved; a gold ribbon on bookmarked pages). The panel has
  two tabs: «المحتويات» (the book's own outline with levels, or a grid of page numbers when it has none) and «إشاراتي» (count, add/remove,
  jump). (3) Zoom keeps the spot under the fingers in place: pinch scales around the fingers and follows them, then lays the pages out at the
  new size with that spot under the fingers (`anchorAt`, `zoomTo(z, x, y, anchor)`); buttons zoom around the screen centre; double tap = 2×
  at that spot / back to fit; zoom is kept per book (`ish-rz:<id>`); the browser's own page zoom is off inside the reader (`touch-action`).
  Test: scratchpad rdr2.js (201-page PDF at 390 px: spot on the page before/after a pinch identical). Asset version 158, shell cache ish-v58.

- **Reader on phones, third pass** (owner, 19 Nov 2026: "make the zoom and bookmarks work better on phone"): each page canvas stays under a
  pixel budget (5 MP on touch screens, 12 MP otherwise; phones refuse bigger canvases, so deep zoom used to give blank or flickering pages);
  zoom 60–400 %, the Fit button shows the zoom % (gold) and returns to page width; iPhone Safari's own screen zoom is blocked inside the reader
  (`gesturestart`). The Contents/Bookmarks panel opens OVER the pages (they no longer jump down; top measured from the bar); each bookmark row
  shows the page number and the page's first words. **Bookmarks, highlights and the last page follow the account** (`032_reader_state.sql`,
  table `reader_state`, own rows only): every change is saved locally with its time and sent ~1 s later (page changes 4 s, and when the reader
  closes); on opening, the newer side wins, and the remote last page is used unless the reader already moved. Test: scratchpad rdr3.js
  (panel does not move the pages, rows with text, 400 % canvas within budget, bookmarks and page restored on a second device).
- **Welcome band spacing on phones** (owner: "Dr Arja, Clinical, Medicine distributed nicely, not congested"): the three lines are centred
  beside the logo with 8 px between them, the heartbeat line runs only on the logo side, chips and search follow with even gaps.
  Asset version 161, shell cache ish-v61.
- **The team sees who is in a space** (owner, 19 Nov 2026: "an admin should know specifically who is online and who is registered there"):
  for accounts with the students or dash permission, the four Community figures are buttons («عرض الأسماء») that open a sheet with the
  people (photo, name, member or lecturer, join date, «متصل الآن» or the last activity; online first; name search over 8 people).
  `033_space_people.sql`: `ish_space_people(spec, kind)` refuses anyone without that permission; students and visitors keep only the counts.
  Asset version 162, shell cache ish-v62.
- Welcome band, third pass (owner: "use the bar's space, not one place with empty space"): greeting, section (larger) and speciality are centred in the space beside the logo, chips centred under them.
- Space figure tiles are cards (owner: "design the button place in a better way"): icon, number, label; for the team a «عرض الأسماء» pill (green on the online tiles) opens the list. Asset version 163, shell cache ish-v63.
- Space tiles compact (owner: "why are they big and ugly"): one short row each (icon, number over label, small «عرض» tag for the team). Asset version 165, shell cache ish-v65.
- Space figures, final design (owner: "still bad and disorganised"): two blocks, Members and Lecturers (icon, title, total; a green «● N متصل الآن» line under each). For the team the total opens everyone (small arrow) and the green line opens those online. Asset version 166, shell cache ish-v66.
- Space figures in the owner's own design (his picture, 19 Nov 2026; supersedes the two-block version): four tiles, totals blue and «online now» green, icon in a rounded square, number over label, divider, «عرض →» pill (team only), soft corner waves; membership pill with ✓, stethoscope and a heartbeat line. On phones the pill goes under the number. Asset version 167, shell cache ish-v67.
- **Books open from the phone after the first time** (owner, 19 Nov 2026: "opening a book is still slow"; the file server is in Ireland, so
  every opening paid many slow round trips): `IS.openLibraryBook` first asks `IS.bookBlob(file, path)` (offline.js) for a copy on this device
  (a manual download, or one kept automatically) and opens it with no internet; otherwise it opens online (1 MB range pieces) and, 2.5 s
  after the first page shows, `IS.bookKeep` saves the whole file in the same encrypted store as downloads (≤ 80 MB, not on data-saver, same
  30-day renewal; marked `auto`). A copy is used only for the same file version (`pth` = path). Test: scratchpad fast.js.
- **The rating breakdown is for the team only** (owner: "this should not be seen by students except admins"): «كيف حُسب التقييم؟» and the
  sheet open only for team accounts (`IS.team()`); students see the stars and can rate. Asset version 168, shell cache ish-v68.
- **Control → Usage** (`control-usage`, menu Site & app, perm `settings`; owner, 19 Nov 2026): file storage per kind (library, pictures,
  receipts, payout receipts, application files, request attachments) with sizes and counts, database size, counts of accounts / posts /
  comments / files / courses / lessons / enrolments / purchases / notifications, the 10 largest files, against the plan limits (settings
  `plan_name` free|pro, `plan_storage_gb` 1|100, `plan_db_mb` 500|8192, editable there); bars orange at 70 %, red at 90 %, with advice
  (upgrade to Pro or move library files to Cloudflare R2). Download traffic is only on Supabase's page (link to the project). Migration
  `034_usage.sql` (`ish_usage()`, settings/dash viewers only). Library sales is now in the grouped Control menu too (Payments group).
  Asset version 169, shell cache ish-v69.
- **Books are kept on the phone only after 2 minutes of reading** (owner agreed, 19 Nov 2026): a quick look no longer downloads the whole
  book (first download is Supabase traffic); `o.onFirst` runs 120 s after the first page, only if the reader is still open. Asset version 170.

## Before the public launch: move library files to Cloudflare R2 (owner, 19 Nov 2026: "when I want to publish all, we move to R2")
Supabase charges download traffic (free ≈ 5 GB/month, Pro ≈ 250 GB then ≈ $0.09/GB); Cloudflare R2 has free downloads and ≈ $0.015/GB-month
storage (10 GB free). Plan: owner creates an R2 bucket in his Cloudflare account and gives the Pages project a binding; a Pages Function
serves library files after checking the reader may open them (same rule as `ish_file_open`: published and free, owner, library staff, or an
approved purchase) with short-lived signed links; uploads go to R2 through the same function; a one-time copy moves existing `library`
objects; `DB.fileUrl('library', …)` then returns the R2 link. Accounts, posts and the database stay in Supabase. Remind the owner before launch.
- **Alerts** (owner, 19 Nov 2026: "notifications for every post; admins get a sound for every user request, better on the phone"):
  `035_alerts.sql` + `js/alerts.js` + `functions/api/push.js` + push handlers in sw.js.
  - Every published post (discussion, question, course request, event, library file or first part of a series, course) → a notice for its
    speciality and section (`notices` user_id null + spec/cat, `actor` = author, `kind` 'post'; the author never sees their own).
  - Every user request → a personal notice for each team member whose role covers it (`ishrah_private.staff_for(perm)`, `kind` 'team'):
    payments (pay), library purchases (pay), lecturer applications (apps), files and file edits waiting (library), questions waiting, courses
    sent for review, course requests (review), support messages and replies from students (tickets), reports (community), library requests
    (requests), lecturer and seller payout requests (payout). One trigger function `on_activity` on all these tables; an error in it never
    stops the user's action.
  - In the app: every 20 s for the team (40 s for others) and at once on a push, new notices play a sound + vibration (stronger 3-note sound
    for team requests) and show a message; Settings → Alerts: phone alerts on/off, mute, test sound.
  - Phones (Web Push): Home and Control ask once («فعّل التنبيهات», later = 1 day for the team, 3 days for others; iPhone needs the app on the
    Home Screen). Each device = `push_subs` (endpoint, speciality, section, team; `ish_push_save`). A new notice → trigger `push_out` →
    pg_net POST /api/push {id, secret} → `ish_push_targets` (checks the secret in `push_cfg`, picks the phones, stores the text) → empty
    pushes signed with VAPID (keys made once and kept in `push_cfg`, readable only with the server key) → the phone asks /api/push?peek for
    the text and shows it; a tap opens the page. Phones that left are removed (404/410). Needs the pg_net extension (the migration enables it)
    and the existing Pages secrets SUPABASE_URL / SUPABASE_SERVICE_KEY; `settings.push_url` = https://ishrahli.org/api/push.
  - Tests: local Postgres (who gets which notice), scratchpad pushfn.mjs (function with fake services: valid ES256 VAPID, wrong secret 403,
    gone phone deleted), alert.js (team sound once, own post excluded, Settings box). Asset version 171, shell cache ish-v71.
- **Message alerts follow the department** (owner: "which admin receives which notification, so he does his work"; `036_alert_routing.sql`):
  a support message alerts the owner, the general manager and the staff of its department (`profiles.dept` or their department role), or
  only the assigned person once assigned (+ owner/GM); assigning a message alerts the new person. Other requests go by role permission
  (`staff_for`). The activity trigger reads `status` through `to_jsonb(new)` (ticket_msgs has no status column; reading it directly made
  student replies fail — fixed before it reached students).
- **Course requests wait for approval again** (owner, 19 Nov 2026: "a student made this course request; it did not go through admin";
  `037_course_request_review.sql`): a new request from anyone without review approval is saved «pending» (trigger
  `course_request_waits`; 019 had made them public at once); the team is alerted «طلب كورس جديد بانتظار موافقتك» (link to Control → Course
  requests); approving notifies the student and the named lecturer (existing RPC) and alerts the speciality/section. The student is told
  «أُرسل طلبك للمراجعة…». The request page header shows the requester, speciality and section as separate tags. The deploy log has a
  "Phone alerts check" step (pg_net installed, number of registered phones, delivery results; counts only). Asset version 172.
- **Edit and send again; cover pictures; team tools on requests; whole cards open** (owner, 19 Nov 2026; `038_course_request_edit.sql`):
  - Course requests have `cover` (a picture in the public `media` bucket, checked by a constraint). The requester adds it in the request form
    or later; the team can change it. `ish_course_request_edit(request, payload)`: the author edits title, details, cover, price, date, rules,
    target and automatic closing; the request goes back to «pending» (team alert «طلب كورس معدّل بانتظار موافقتك») unless the author can
    approve reviews. A request with payments cannot be edited by its author. Team (review edit/approve) edits keep the status (logged).
    Request page: «عدّل الطلب وأعد إرساله» for the author, notes while pending or declined.
  - Posts: `ish_post_edit(post, title, body)`: the author's edit hides the post («pending») until Control → «مراجعة المنشورات والأسئلة»
    (control-questions, now every waiting post) approves it; approving an edit notifies the author and does not alert the space again.
    Community editors' own edits stay published. Button «عدّل المنشور» on the post page.
  - «أدوات الفريق» (manage.js) covers course requests too (kind `request`: edit with the full form, approve/decline while pending, delete),
    on feed cards, request cards and request pages (also the control and studio request pages).
  - Feed cards, course cards and request cards open their page from anywhere on the card (`data-go`, core.js; buttons, links, votes and the
    comment panel keep their own action).
  - Covers are shown whole (`IS.poster(src)`: the picture with `object-fit:contain` over a soft enlarged copy; no blur on touch screens):
    course cards, feed pictures, request covers. In the feed, request and course covers are a wide 16:9 picture above the text.
  Asset version 173, shell cache ish-v73.

## Medical library redesign

- The shared design uses warm ivory surfaces, teal actions, ink headings and soft gold details. The start screen and section home use original medical-library artwork in `img/hero_medical_library.webp`. Banner photos still follow each page's subject.
- The palette is shared by the student app, Lecturer Studio, Control and the PDF reader. English headings use a serif display face and Arabic headings keep Cairo. The darker theme uses deep green surfaces. Settings still offers accent choices.
- Mobile study-section and Library cards put artwork beside the title. International Exams uses the original USMLE artwork for the taller mobile frame. The redesign starts from the branch containing Claude's request review, editing and alert changes.
- Asset version 174 and shell cache `ish-v74`. Regenerate colour variants with `python3 tools/ishrah/palettes.py` when editing the shared stylesheet.

## Approved emerald redesign · 20 Nov 2026

- The student app, Lecturer Studio, Control and PDF reader share the new medical-library design. The surfaces are mint and ivory, with emerald actions, ink text and gold accents. English display headings use Georgia and Arabic headings keep Cairo. Dark mode and the optional accent palettes remain available.
- Original assets are in `img/collection/`. The open book and stethoscope mark is shared by the app, certificates, browser icon and installed app. Run `python3 tools/ishrah/palettes.py` to regenerate the colour stylesheets and logo variants.
- The five built-in specialities each have four section illustrations. The Medicine Clinical home and speciality picker use the panoramic gallery. Page artwork matches the topic, including Courses, Library, Community, Events, finance and administration. Custom speciality artwork, uploaded covers and existing subject illustrations take precedence where supplied.
- The section Home links to the course catalogue and section picker. Feed cards use side-by-side covers and text and a wider screen shows two cards per row. Comments, reports, ratings and other actions use the existing workflows.
- Asset version 176 and shell cache `ish-v76`. Opening comments keeps the active card in its desktop column. This release needs no database migration.

## Opening screen and artwork refinement · 20 Nov 2026

- Removed the older blue backgrounds from the speciality picker. The opening card pairs readable ivory or dark-mode content with a dedicated photograph of health sciences teaching in Sudan (`img/collection/platform.webp`). The photograph and controls have separate layout regions, including on phones.
- Replaced the five built-in speciality illustrations and the Courses, Library, My Learning, Community, Events and Downloads banners with original scenes of students, teaching and simulation. Nursing Basics shows a student learning vital signs. The Clinical home uses its dedicated section photograph. Uploaded and custom artwork still takes precedence.
- Asset version 177 and shell cache `ish-v77`. No database migration is needed.

## Clinical blue design · 20 Nov 2026

- Supersedes the emerald default. Shared surfaces use cool blue, white and deep navy. The landing card shows a health sciences teaching scene, with a separate account row and clear language and terms controls on phones. Home uses section-specific artwork and places mobile search below the hero.
- Original photorealistic illustrations in `img/collection/` show relevant equipment, study spaces and materials. The built-in specialities and study sections each have their own artwork. Courses uses anatomy materials, My Library uses a library interior, and Studio uses a recording setup. Custom study artwork and uploaded course and library covers keep their existing precedence.
- The color settings still offer the optional palettes and light, dark and eye-comfort modes. Regenerate variants with `python3 tools/ishrah/palettes.py`. Asset version 178 and shell cache `ish-v78`. No database migration is required. The branch already supports multiple subject tags in both library upload modes through migration 027.

## Opening screen rebuild and resilient Home · 20 Nov 2026

- The speciality picker uses a content-sized layout with a split student photograph and brand panel, a separate account row, two-column illustrated cards on phones and a visible campus backdrop. Each card identifies the speciality and its subject count. Language, terms and role-specific workspaces stay available beneath the cards.
- Refreshed the five speciality images and the Clinical Home, Courses and My Library artwork. Uploaded and custom artwork still takes precedence. Light, dark and eye-comfort settings remain available.
- The Home header, navigation and search render before the section feed. A feed error or timeout offers retry in the feed area. The offline copy is refreshed after the feed loads successfully.
- Asset version 179 and shell cache `ish-v79`. No database migration is required.

## Fit the opening picker to the reference · 20 Nov 2026

- The five-card specialty picker keeps Medicine full-width and places each clinical photo on the right. The teal hero, diagonal cards, outlined footer buttons and illustrated campus follow the provided reference. Short landscape screens use a compact three-column grid.
- The standard picker fits the dynamic viewport, including the signed-in Studio and Control buttons. Larger in-app text, custom specialty counts and extra-short viewports can use normal page scrolling so their content remains reachable.
- Asset version 180 and shell cache `ish-v80`. No database migration is required.

## Shared clinical design and artwork refresh · 20 Nov 2026

- The section picker uses the opening screen's diagonal picture cards, teal outlines, ice-blue surfaces and paired icon and title. It fits between the toolbar and bottom navigation at standard phone sizes. The opening screen layout remains as approved.
- Replaced the built-in pictures for all 20 specialty sections and the Community, Events, Learning and Studio banners with fresh medical scenes. Shared navigation, panels, course and library surfaces use the opening screen's visual styling.
- Bundled collection images use the current asset version in their URLs, including CSS backgrounds. The service worker gives versioned images a separate cache key, so older green artwork cannot appear under the new URL. Asset version 181 and shell cache `ish-v81`. No database migration is required.

## Comments like Facebook; tidy library card buttons · 20 Nov 2026
- Owner: "make people interactions in post like in Facebook; now people can't reply to each other". `039_comment_threads.sql` + `js/threads.js`.
  - Every comment (discussion, course, event, news and announcement comments in `replies`; `course_request_comments`; `library_comments`)
    can be answered and liked. A reply joins its top comment's thread (`parent_id` = top comment, one level like Facebook) and names the person
    answered (`reply_to`, `reply_to_name`, shown in blue before the text). `ish_comment_reply(kind, parent, body)` and
    `ish_comment_like(kind, comment)` (kinds 'reply' · 'request' · 'file'; table `comment_likes`, `like_count` on the comment). A guard trigger
    stops people setting these fields directly.
  - Notifications (`kind 'social'`): the person answered «ردّ … على تعليقك», the top comment's writer «ردّ … في نقاش تعليقك», and the owner of
    the post, request, file, course or event «علّق … على …». Never to yourself.
  - Look: bubble with name and text, likes badge on the bubble, small actions under it (time · أعجبني · رد · إبلاغ/حذف), replies indented
    under a line; threads with more than 2 replies fold into «عرض الردود السابقة (N)»; reply box inline with «الرد على <name>», Enter sends on
    computers. `IS.commentItem` (now in threads.js), `IS.thread(rows, kind, item, opts)`, `IS.withThreads` (adds the replies of the comments
    shown and this account's likes). Used on the post page, the comment panel of every feed card, the course request page and the file page.
- Library cards in the feed (owner: «تنزيل، افتح الكتاب، مجاني … aligned well»): the price label on its own line, then the buttons side by
  side with the same height and width (one button takes the whole width).
- Asset version 182, shell cache ish-v82.

## Facebook reactions on posts and comments; comments on book series · 20 Nov 2026
- Owner: "people should be able to react to other comments; book series don't have comments or reactions; like, dislike, angry and heart".
  `040_reactions.sql`. Reactions: 1 👍 like · 2 ❤️ love · 3 😡 angry · -1 👎 dislike (one per person; the same again removes it).
  - Feed items: `feed_feedback.reaction` and `series_feedback.reaction` accept the four; `love_count` / `angry_count` added beside like/dislike
    on posts, files, notices, courses, events, news, course_requests (trigger `feed_feedback_count`); `ish_feed_react` / `ish_series_vote`
    return all four counts. Bar = summary of the top emojis and the total (`.rx-sum`) + one «تفاعل» button that opens the picker (`.rx-pick`;
    the button then shows the chosen reaction in its colour) + comment + share + stars + report (`IS.paintReact`). Most popular = all
    reactions together.
  - Comments: `comment_likes.reaction`, counts in the comment's `rx` jsonb ({"1":n,"2":n,…}), `like_count` = total; `ish_comment_react(kind,
    comment, value)`; the bubble badge shows the top emojis and total; «أعجبني» under each comment opens the same four reactions.
  - Book series: reactions in the same picker and their own comments (`library_comments.series_id`, `ish_series_comment`; replies and reactions
    through the same thread functions; notifications go to the series owner). Comments open inside the series card and on the series page
    (`#series/<id>/comments` opens them).
- Asset version 183, shell cache ish-v83.

## Live reactions and comments; who reacted; emoji only · 20 Nov 2026
- Owner: "comments and reactions don't appear instantly like Facebook unless you leave the page; I tried with 2 accounts"; "the text
  (لم يعجبني) is distorted, just depend on the emoji"; "the numbers of reactions look bad, you don't know what 3 means"; "press the
  reactions to know how many of each type". `041_live_feedback.sql` + `js/live.js`.
  - `live_pulse` (key 'post/<id>', 'series/<id>', … + time; readable by all; in the `supabase_realtime` publication): triggers on feed_feedback,
    series_feedback, comment_likes, replies, course_request_comments and library_comments touch the item's key. The app listens with Supabase
    Realtime (and checks `live_pulse` every 15 s when the live connection is not open); for an item on the screen it empties the read cache
    (`DB.forget`), re-reads the counts (`IS.patchFeed`), reloads an open comment panel (skipped while the person is typing or choosing a
    reaction), and redraws a post / request / file page in place (`IS.keepScroll`). `IS.livePulse(key)` can be called directly (tests).
  - `ish_reactors(kind, target)` (kinds post · request · file · announcement · course · event · news · series · c:reply · c:request · c:file):
    names, photos and reactions. The summary pill under each post (`.rx-sum`, emojis + «3 تفاعلات» via `IS.rxCount`) and the badge on each
    comment open the sheet «التفاعلات»: tabs All · 👍 n · ❤️ n · 😡 n · 👎 n and the people, each with their emoji on the picture.
  - Emoji only: the React button shows just the emoji (grey 👍 until you react), the picker has no words, and a comment shows only the chosen
    emoji instead of «أعجبني» once reacted.
- Asset version 184, shell cache ish-v84.

## Facebook-style post footer and comments · 20 Nov 2026
- Owner (with a Facebook screenshot): "see the difference between Facebook's comments and the app: text, names, size and everything";
  "still you didn't organise the buttons, and the size of things and text".
  - Post footer (`IS.feedVoteBar`): one small stats line (`.fv-stats`: reactions pill «👍❤️ 3 تفاعلات» that opens who reacted · compact stars ·
    «5 تعليقات», hidden at 0) and, under a thin line, one row of equal flat buttons (`.fv-acts`): «👍 أعجبني» (shows the chosen reaction and its
    colour; opens the emoji picker) · «تعليق» · «مشاركة» · ⚑. Card title 16.5 px, summary 14 px. `IS.cmCount` = تعليق · تعليقان · تعليقات.
  - Comments: 36 px pictures (28 px for replies), grey bubble with 13 px name and 14.5 px text, one action line «time · أعجبني · رد» with the
    reaction count at its end, report/delete in a ⋯ menu beside the bubble; replies folded as one-line previews (picture, name, text) until
    tapped; the name of the person answered shows only when answering a reply. Comment boxes are slim rounded fields with a round send button
    (`IS.cmtBox`), growing with the text; Enter sends on computers.
- Asset version 185, shell cache ish-v85.

## One layout for every feed card · 20 Nov 2026
- Owner: «ضع مجاني والنجوم جنب بعض، فتح الكتاب أو السلسلة جنب تنزيل، عرض الكورس بحجم مناسب، أظهر النجوم وعدد المقيّمين فقط (بدون 4.0)، مجاني أخضر
  والمدفوع برتقالي». The price badge (`IS.priceTag`: green free, orange paid) sits in the stats line beside the stars (feed cards set `row._price`;
  series pass the first part's price); the stars show only the number of raters (`.gnum` hidden in the stats line); the price words are gone
  from detail lines and button rows; «عرض الكورس», «افتح الكتاب» + «تنزيل» and «افتح السلسلة» are the same equal buttons (`.library-feed-actions`);
  the share label is hidden on phones under 420 px so the action row never cuts a word.
- Asset version 186, shell cache ish-v86.
- Totals split (owner: «Distortion», the comments count ran off the card): `.fv-rate` = price badge + stars (raters only) on their own
  line; `.fv-stats` = reactions pill · comments count (wraps, hidden when both are empty). Asset version 187, shell cache ish-v87.

## Video hosting decision (owner, 20 Nov 2026)
- «نخلي اليوتيوب للمحاضرات المجانية، و Bunny لقدام للمدفوعة»: YouTube (unlisted) links for free lessons and free previews; paid recorded
  lessons move to Bunny Stream once the owner sets it up (to-do item 1). Reasons given to the owner: YouTube/Drive links leak and download
  easily, YouTube terms do not allow charging for access, age limits and copyright claims, ads; Drive blocks a file after many views and
  plays badly on weak networks. When Bunny is live: Studio should require an uploaded video (not a link) for lessons with price > 0 that are
  not free previews; until then the existing warning on paid link lessons stays. Live sessions: owner asked about costs (Daily, LiveKit,
  JaaS, protected Zoom/Meet links); not decided yet.

## Book page, single books and series parts · 20 Nov 2026
- Owner: «Distortion» on the book page on phones (details squeezed beside the cover, download button crushed); «the single book has no comment
  area nor reactions»; «no comments or reactions for books inside a series». Book page on phones: cover centred on top, title 22 px, the rest
  full width; `.file-actions` wraps (open = full row). My Library book card (`fileCard`, `.bcard`) = cover · type · title · author · tags ·
  «افتح الكتاب» + «تنزيل» (or buy) · ♡ / folder · the same feedback bar as feed cards (price + stars, reactions, comments, actions). Each series
  part has its own feedback bar (`.sp-fb`), and its buttons «افتح · تنزيل · تعديل الملف» stay on one row. Course page tabs are a 4-column
  grid on phones. Check used before publishing: scratchpad pages.js (file, series, course, post, request, event, news, library, home at
  360/390/820/1440: wider than the screen, off screen, squeezed buttons, words broken into a column).
- Asset version 188, shell cache ish-v88.
- Edit buttons are a round pen only (`.btn.iconly`); series parts show 📄 pages · 📖 page reached · ✅ finished · ⏳ awaiting review and a thin
  reading-progress line; series show only the number of parts (`IS.partsCount`), not pages. Asset version 189, shell cache ish-v89.

## Full series editor, series cover, saving feedback · 20 Nov 2026
- Owner: «edit book series should be for everything like you are doing it from start, and also can put cover picture for the series»;
  «مجاني مكرر، ومكان التعليق والتفاعل ممكن يكون فوق مع السلسلة»; «it takes long time to upload a file or make or edit a post».
  - `042_series_full_edit.sql`: `files.series_cover` (public media picture); `ish_submit_series_revision(target, revised)` = name, type, subjects,
    author, description, tags, free/paid + price with the rights declaration, series cover, order of parts, new part names, parts to remove
    (at least one stays); stored as the series revision (`changes.full`); approving (`review_library_revision`) applies it to every part
    (series_no from the order, titles, removed parts status removed). New parts = ordinary uploads into the series (pending); an insert guard
    stops anyone adding a part to another owner's series and copies the series cover. Editor = series.js `IS.ACT[edit-library-series]`
    (cover, fields, sale fields, parts list with rename / up / down / remove, «أضف أجزاء جديدة»); Control review shows cover, price, type,
    the new order with old names and the parts to remove. Cards and the series page use `IS.seriesFace` (series cover first).
  - Series page: the feedback bar is inside the series box (`.shead-fb`); no second price badge; removed parts never shown.
  - Every form button shows a spinner and «جارٍ الحفظ…» at once, and «جارٍ الرفع 45%» while a file uploads (db.js live upload sends with
    XMLHttpRequest and reports progress through the `ish-upload` event; falls back to supabase-js). Real speed is limited by the network and
    the Ireland server (R2 move before launch).
- Asset version 190, shell cache ish-v90.
- Series page (owner: «nothing like open from start»; «تعديل السلسلة فقط قلم»): no «ابدأ من الجزء الأول» button (each part opens from its row;
  «تابع: الجزء N» only after a part was started); the series edit is a small pen in the corner of the series box (`.shead-edit`).
- Request cards, new design (owner: «Request appears badly, the star down, people who join and organisation of text and design»): `requestCard`
  = cover with the status on it (or the status beside the name when there is no cover) · requester and time · title · speciality · section ·
  lecturer · two lines of details · facts line (joined · date · price badge); no approval star; in Control «وافق وانشر» / «ارفض» on the card.
- Asset version 191, shell cache ish-v91.

## Ask the named lecturer before publishing a request; notification badge · 20 Nov 2026
- Owner: «إذا جاء طلب من طالب يطلب محاضرًا معينًا، كيف تبلغه الإدارة قبل الموافقة»; «المحاضر يضع شروطًا (عدد الطلاب، السعر لكل طالب، الزمن)،
  والأدمن يحوّل الطلب إلى إعلان كورس أو يبقيه طلبًا والناس تبدي اهتمامها». `043_lecturer_check.sql` + course-requests.js:
  - `ish_request_check(request, action, payload)`: ask (team) → the lecturer is notified («طالب يطلب كورسًا منك: هل أنت متاح؟») and may read the
    waiting request; answer (the named lecturer: available + price per student, students, date and time, conditions / unavailable / needs details +
    note; kept on the request `ask_*` and, when available, as the lecturer's private offer) → team alert; publish (team): announce = open with
    the lecturer's terms as the accepted public agreement (price → payment, students → target with automatic closing, date) · request = open as a
    plain request (people register interest; lecturer told) · general = lecturer removed, open for anyone.
  - Control card: ask status chip, «اسأل المحاضر» / «انشر كإعلان كورس», «انشر كطلب» / «ارفض»; Control request page: panel with the lecturer's
    terms and the three publish choices. Studio → Teaching opportunities lists asked requests first; the request page has the answer form.
- Push notifications use `badge-96.png` (white logo on transparent; the full-colour icon showed as a white square in the Android status bar).
  «ألغِ اشتراكي» under a website notification is added by Chrome on Android and cannot be removed by a site.
- Asset version 192, shell cache ish-v92.
- Control dashboard (owner: «احمد كمحاضر مكرر؛ الاشتراكات الفعالة مقصود بيها شنو، لو عن الكورسات ما يحسب المجاني»): quick figures = «اشتراكات
  مدفوعة مؤكدة في الكورسات» (active enrolments with price > 0) and «تسجيلات في كورسات مجانية» apart; revenue this month = confirmed paid
  enrolments decided this month; the average rating reads «4.5 / 5». The «طلبات المحاضرين (للاعتماد)» box lists only waiting requests; a person
  with several decided applications shows once (`IS.cleanApps`, control-apps). Asset version 193, shell cache ish-v93.
- **Fast like Facebook (owner, 20 Nov 2026: "making a post or editing or opening … should not feel slow"):** a comment or reply shows the
  moment it is sent (threads.js `IS.instantComment`, faint `.sending` until saved, then a quiet redraw with `IS.quietRefresh`; on failure the
  text goes back into the box with a message) on posts, books and requests (requests now use the pill box `IS.cmtBox`). The post page asks
  the server for its course, comments and lecturers together (`Promise.all`). db.js `forgetFor`: a comment, comment reaction or post
  reaction forgets only its own tables and the counts of what it is on (`NEAR`); every other write still forgets all saved reads. The
  client no longer sends a second reply notification when live (the 039 trigger does it). Measured with a 300 ms delay per call: comment
  visible 2.2 s → 0.1 s, post page 1.6 s → 1.25 s. Asset version 194, cache ish-v94.
- **Courses have reactions too** (owner, 20 Nov 2026: "why the course still has no interactions; I told you for all posts"): course cards
  in the feed and the course page show the same reactions pill and «أعجبني» picker as every post (`feedVoteBar` no longer leaves them out;
  the server already accepted course reactions in 040, and comments were working). Stars on courses stay enrolled students' reviews.
  Asset version 195, cache ish-v95.

## No waiting, and the app works offline · 20 Nov 2026
- Owner: "do what is needed to make the user feel no delay, and also it works offline". All in js/db.js (live mode), core.js and threads.js.
  - **Saved data on the phone:** every database read (`DB.q`, `DB.one`, and the read-only rpcs in `SAVE_RPC`) is also kept in IndexedDB
    `ish-data` (store `r`, key `<account id>|<read>`, newest 900). Opening a page answers from the phone at once and asks the server in the
    background; when the server's answer differs, `ish-fresh` redraws the page in place (core.js, skipped while the person types, a sheet,
    picker or comment panel is open or a button is saving; tried again 4 s later). A read held in memory and older than 1.5 s is checked the same way.
    After the person's own change the related saved reads are "dirty" (`forgetFor` / `NEAR`): the server is asked first and the saved answer is
    used only after 1.5 s without a reply. Background calls that change nothing on screen (`QUIET_RPC`: ish_seen, ish_space_join,
    ish_push_save; tables reader_state, push_subs) no longer empty the saved reads. Sign-out deletes them (`DB.clearSaved`).
  - **Offline:** pages are built from the saved data (fully working, not the read-only HTML copy; that copy and the offline card remain the
    fallback when nothing was saved, router timeout 2.5 s offline). Comments (post, course, event, news, book, series, request, replies) and
    reactions (posts, comments, series) made offline go to an outbox (`ish-outbox` in localStorage, per account), show at once with
    «⏳ يُرسل عند عودة الاتصال», stay in place after moving between pages (`pendingRows` adds them to the comments read from the phone) and are
    sent in order when the internet returns (also every 30 s and after sign-in). The offline bar says what works and how many are waiting.
    Other changes (payments, uploads, editing, approvals) still need the internet.
  - Test: scratchpad lf3.js = the app in live mode against a fake Supabase in the page (300 ms per call): post page 0.9 s first time → 16 ms
    again, 36 ms after reopening the app; a comment added on the server appears by itself; offline home and post pages work; offline comment and
    course reaction kept and sent when back online.
- Asset version 196, shell cache ish-v96.
- **Same buttons on every post; rating works again** (owner, 20 Nov 2026: "all posts have the same reactions and buttons like share, comment,
  reaction; some posts miss buttons; people can't rate while it shows stars"): the star panel looked for the old footer (`.feed-action-row`)
  and failed silently since the Facebook-style footer, so no post could be rated; it now opens under the stars line (`.fv-rate`). Your own
  post says «هذا منشورك؛ يقيّمه الآخرون». `feedVoteBar` gives every kind the same row: reaction · comment · share · report (share route by kind
  when the caller gives none; announcements share #news/ann; a series reports its first part). Course stars are a button that explains
  enrolled students rate on the course page and opens it. Test: scratchpad same.js. Asset version 197, cache ish-v97.
- **Other accounts see ratings and reactions quickly** (owner, 20 Nov 2026: "I rated a post, then from another account it didn't appear even
  after updating the page"): (1) the quiet redraw never ran on Home: `busyNow` (core.js) took the feed's sort/type drop-downs as edited
  (a select has no defaultValue); drop-downs now count only when their choice changed, and the feed toolbar never blocks. (2) live.js
  `refreshItem` updates the stars too (`IS.updateLibraryRating` with rating_count / rating_points), not only reaction counts. (3) The backup
  check of `live_pulse` runs every 5 s while the live connection is down (every 20 s while it is up), and a dropped live connection is opened
  again after 10 s. Test: scratchpad rate2.js (fake Supabase: stars appear by themselves; after a reload the newer figures show in 0.7 s).
- Reaction emojis in the summary sit side by side (no overlapping circles; heart and angry looked inside each other). Asset version 198, cache ish-v98.
- **Ratings reach other accounts in about a second** (owner, 20 Nov 2026: "rating still takes longer to appear"): (1) the backup check
  compared the server's change times with the PHONE's clock (`lastAt` started as the phone's time), so a phone whose clock runs ahead missed
  every change until a reload; it now starts from the newest server time (first poll only reads it). (2) A direct message between open apps:
  after a rating, reaction or comment is saved, db.js fires `ish-sent` and live.js sends a Realtime broadcast `pulse` {key} on channel
  `ish-live`; the other apps redraw that item at once (does not depend on the database feed; the database feed and the 5 s check stay as
  backups). (3) The deploy log prints whether `live_pulse` is in the `supabase_realtime` publication and how many pulses came in the last
  hour. Test: scratchpad rate3.js (two windows, 300 ms per server call: the second window shows the new rating 0.9 s after the first presses).
  Asset version 199, cache ish-v99.
- **Comment names on one line like Facebook** (owner, 20 Nov 2026: "AHMED MOHAMMED HAMID DWALBYT appears in 2 lines"): the name in a comment
  bubble never wraps (13 px, semibold); a name longer than the screen allows is cut with … (max width min(100vw − 150 px, 520 px); replies
  40 px less). The small reaction emojis on a comment are separate (`.cmt-es i`), so 👎 no longer sits on ❤️. Test: scratchpad nm.js.
  Asset version 200, cache ish-v100.
- **Comments, second pass** (owner, 20 Nov 2026: "still very bad", with a screenshot): the comments box is a grid whose column grew to the
  longest one-line name, so the bubble, its ⋯ and the comment field ran past the card's left edge; columns are now `minmax(0,1fr)`. The ⋯ menu
  moved into the line under the comment (time · أعجبني · رد · count · ⋯, like Facebook), so the bubble and name use the full width; names
  12.5 px semibold (12 px under 380 px), avatars 32 px on phones; the reaction count follows «رد» instead of sitting far away; the chosen
  reaction emoji is text-sized. «AHMED MOHAMMED HAMID DWALBYT» fits on one line at 360 and 390 px; only names longer than the screen get ….
  On phones the share button is icon-wide so «أعجبني» is never cut. Test: scratchpad nm.js. Asset version 201, cache ish-v101.
- **Report like Facebook** (owner, 20 Nov 2026: "the report is bad"; it was one bare text box): `IS.ACT.report` (student.js) opens «الإبلاغ عن
  منشور / تعليق / ملف …» with eight tappable reasons (wrong or misleading medical information, spam, abuse, inappropriate content, shared without
  permission, scam, reveals a patient's details, something else) as a list with round select buttons, optional details (required for «سبب آخر»),
  «أرسل البلاغ» enabled once a reason is chosen, then a confirmation in the same sheet (the author is not told who reported). The saved reason
  is "<reason>: <details>", so Control → Community shows it as before. The same account reporting the same item again on this device sees
  «أبلغت عن هذا من قبل». Test: scratchpad rep.js. Asset version 202, cache ish-v102.
- **⚑ instead of ⋯ on comments; «إدارة» on every card** (owner, 20 Nov 2026): the line under a comment shows ⚑ (report, opens the report
  sheet) and «حذف» in red when allowed (`.cmt-tools`); no ⋯ menu. The team's manage button is a gold pill with a shield and «إدارة»
  (`IS.manageBtn`) in every feed card header, on library cards (corner of the cover, `.mng.onc`), series cards and the series page team bar.
  New kind `series` (library approve): rename the series for every part, open its page, or hide the whole series (all parts «removed»,
  undo from Control). Test: scratchpad mng.js. Asset version 203, cache ish-v103.
- **Your current picture and name on everything you wrote** (owner, 20 Nov 2026: "I changed my profile picture but it didn't appear in the
  comment area"): comments and posts keep a copy of the writer's name and picture (book and request comments had no picture at all).
  `044_profile_sync.sql`: `author_photo` on course_request_comments and library_comments; a BEFORE INSERT trigger `fill_author` takes the name
  and picture from the writer's profile for posts, replies, request comments, library comments and course requests (also stops posting
  under another name); `profile_sync` (AFTER UPDATE OF name, photo ON profiles) rewrites them on everything the person wrote; existing rows
  filled once. threads.js `IS.commentItem` shows the signed-in person's current picture and name on their own comments at once. Tested on
  the local Postgres (file twice; a FAKE name replaced by the profile name; a profile change reaches posts and replies). Asset 204, ish-v104.
- **The React button is not an emoji** (owner, 20 Nov 2026: "the reaction area emoji should be different from the reactions; it shows the last
  reacted emoji and looks confusing"): `IS.rxIcon(key)` (course-requests.js) draws a line icon: grey outline thumb + «أعجبني» before reacting,
  then the chosen reaction's own line icon (thumb up, heart, frowning face, thumb down) and word in its colour (blue / red / orange / dark red).
  Under comments the chosen reaction is its word in its colour (no emoji). Colourful emojis appear only in the reaction counts and the
  picker. Test: scratchpad rxb.js. Asset version 205, cache ish-v105.
- **Same team tools on every post; authors' ✏️ 🗑️** (owner, 20 Nov 2026: "admin control should be the same in all posts: delete, suspend,
  send to the owner to adjust; nice emoji instead of words; owners have edit and delete on their posts"): `045_team_tools.sql`:
  `ish_team_act(kind, target, action, note, data)` (kinds post · file · series · course · event · news · notice · request; actions edit ·
  suspend · resume · return · delete; definer, so team edits of library text pass the library edit guard; same permissions as before; every
  action in the activity log; return = a notice to the author, optionally suspended until fixed; suspended = status 'suspended', a request
  goes back to 'pending'; notices got a `status` column) and `ish_own_delete(kind, target)` (own post, file, series, event or request; a
  request with payments stays). manage.js rewritten: «🛡️ إدارة» opens emoji tiles ✏️ تعديل · ⏸️ إيقاف مؤقت / ▶️ أعد النشر · 📨 أرسل للمالك ليعدّل
  · 🗑️ حذف (requests waiting: ✅ وافق وانشر · 🚫 ارفض), with the item's state; `IS.ownBtns(kind, row)` puts ✏️ 🗑️ in the header of the author's
  own feed cards (post edit, library upload edit, series editor, request edit, event form, course → studio). Suspended announcements are
  hidden from students. The series rename of 203 went through DB.upd and would have been refused live by the library guard; it now uses
  ish_team_act. Tested on the local Postgres (suspend, return with note, resume, file and series edit, finance refused, own delete, other's
  post refused) and in the browser (scratchpad mng3.js).
- Library series cards are labelled «المكتبة» like single books (owner: «ما محتاج تكتب سلسلة في المكتبة»); the type line no longer adds «· سلسلة».
- **Lecturers: who is online** (owner: «في مكان المحاضرون مفروض أعرف منو أونلاين»): green dot on the picture, «● متصل الآن» in green or
  «آخر نشاط قبل …» on each card. `046_presence.sql` re-applies 010 (it had been applied by hand only); the deploy log prints whether
  ish_presence exists and how many accounts were active in the last 10 minutes. Lecturer cards (owner: «الأسماء الطويلة مفروض ما تأثر على شكل
  العرض»): names up to two lines with room for two in every card, one-line titles, the same rows in every card and the button at the bottom.
- **Comments saved twice, reactions undone** (owner: "I put a comment and it came duplicated"): db.js wrapped a supabase rpc builder with
  `Promise.resolve(call)` twice; a builder sends its request again on every then(), so since asset 194 social rpcs ran twice (comments
  doubled, a reaction toggled on and off). The call is now made into one promise first. `047_duplicate_comments.sql` removes copies (same
  writer, place and text within 10 s). The fake Supabase in scratchpad rate4.js now behaves like a builder (counts requests: 1 per rating).
  Asset version 206, cache ish-v106.
- **Reactions that seemed to vanish; lecturer ratings; author tools on detail pages; paid items through the team** (owner, 20 Nov 2026):
  - db.js `WSEQ`: every change made by this person counts up; a read that started before a change and answers after it is neither shown nor
    saved (marked dirty instead), and writes forget again once the server has them. The vanishing reaction itself was the double request
    fixed in 206 (the second toggled it off); rx5.js (builder-like fake Supabase, react while a background refresh runs) stays correct.
  - Every lecturer has a rating (`IS.lecRating` / `IS.lecStars`): the reviews of their published courses, weighted by the number of reviews,
    on lecturer cards and the lecturer page; «☆ لم يُقيَّم بعد» when none.
  - Names: `IS.lecName` writes a title only if the lecturer wrote one, in the name's script («Dr. Arja», «د. عبدالجليل»; never «د. Arja»), on
    cards, the lecturer page and the course page.
  - Course page lecturer block (`.chlec`): medium picture centred, name, title and online status in one column; the lecturer picture
    follows the profile picture (`048_own_paid.sql` trigger `lecturer_photo_sync`, backfill of empty lecturer pictures).
  - Authors see «كورسك / فعاليتك / ملفك / طلبك» with ✏️ 🗑️ at the top of their own course, event, upload, series or request page (`.ownbar`,
    manage.js onRoute). Paid course, book or series: ✏️ / 🗑️ open a message to the team (`own-ask` → `IS.newTicket('content')`, subject
    «طلب تعديل/حذف: …») and the bar says «مدفوع: التعديل والحذف عبر الإدارة»; `ish_own_delete` refuses paid items (`own_delete_paid`) and now
    hides a free course (runs that one checked update as the server, since the course guard only lets lecturers move to draft/review).
  - Course page on phones: tabs on one line («التقييمات 1»), reviews = picture · name and time on one row · stars · text.
  Test: scratchpad own.js, cpage.js, local Postgres t48.sql. Asset version 207, cache ish-v107.

## New design level, page by page (owner, 20 Nov 2026: "I am taking the design of the app to this level … I am going to send other pictures
## and try to match all the app")
- **Section chooser** (`#pick-section`, his two pictures): blurred hospital background with a navy overlay (`img/collection/bg-hospital.webp`,
  made from medicine-clinical.webp, blur 14; not fixed on touch screens), white welcome bar (picture, «مرحبًا بك Dr. Arja», bell), white title
  «اختر قسمك» with a stethoscope and two glowing heartbeat lines, subtitle with the speciality, cards in each section's colour (`--sc`:
  Clinical blue #1f6fd6, Basics green #12a37c, House Officer purple #6c4bd6, International Exams orange #e5801f; tinted label side, coloured
  diagonal edge, round arrow on the photo corner), and white pill buttons under them (English/العربية, Lecturer studio for lecturers, Terms
  and privacy, Control app for the team; one row of small buttons on phones). Side menu kept on laptops (his second picture). CSS block
  "Section chooser in the owner's design". Asset version 208, cache ish-v108. Next pages follow the owner's coming pictures.
- **Teal glass design across the app (owner, 20 Nov 2026, his Clinical Home picture: "match the colors"; his photo of #pick: "bad background,
  buttons not fit"):** CSS block "Owner's teal glass design" at the end of app.css (light theme only; dark keeps its colours). One deep teal
  (`--tealg` #0a5562 → #127886) for active menu items, primary buttons, banners, the speciality chip and the search button; white glass
  (`--glass`) for the top bar (a floating rounded bar on laptops), the side menu (a floating rounded panel with the emblem and «اشرح لي» at its
  top, `.sbrand`; the top bar hides its own name there), boxes and cards; page background = a blurred hospital ward on the page root
  (`body::before`, `img/collection/bg-ward.webp` made from events.webp; the plain colour sits on `:root`, never on body, or it hides the picture).
  Section chooser: no dark wash, teal title, all four cards teal with big signs. Speciality chooser (#pick): same light ward (the pale sky and
  campus strip are gone), teal cards with a round arrow, the buttons under the cards in ONE row across the full width (2 rows were squeezed).
- **Home feed on laptops (owner, 20 Nov 2026: "on the phone good … on the laptop this mess"):** from 1024 px cards sit side by side
  (`auto-fill, minmax(300px,1fr)`: three on a 1366 laptop), every card in a row the same height, each card = label and time · title · a wide
  16:9 picture · stars and buttons at its foot; no lone last card across the row; a card without a picture puts its text in a soft panel.
  Card labels and times never break inside a word. Asset version 209, cache ish-v109.
- **Pages from the owner's design pictures (20 Nov 2026: Courses, Events, News, Lecturers, Community):** CSS block "Page banners, empty
  states and Courses in the owner's design" + following blocks. Every page banner (`.ban.bpic`, light theme): deep teal panel, white title,
  bright teal icon tile, a small heartbeat line after the title (`.bt::after`, SVG), the photo on the other side with a slanted edge
  (clip-path) and a bright teal line along that edge (`.ban.bpic::before`, drawn over the photo's own box; skipped for studio and long titles);
  banner count tiles white. Empty states = glass card, big teal sign, teal button. Courses: filters, search, sort and view in one row from
  1280 px; one or two results are wide cards (picture beside the details). Lecturers: the join card is teal with the studio photo and a cream
  button; an approved lecturer sees «استوديو المحاضر · افتح الاستوديو» there. Asset version 210, cache ish-v110.

## Master Review design, page by page (owner, 20 Nov 2026: "we are going to name the platform Master Review"; "start from the main screen")
- Name: `IS.brandName()` = Master Review / ماستر الطبي. Green and gold look from the owner's pictures; built one page at a time, each shown to
  him before the next. Preview of the first screen alone: `ishrah/mr/` (ishrahli.org/mr/).
- **Speciality screen `#pick` and section screen `#pick-section`** are re-registered in `js/mr.js` (loads after student.js) with `css/mr.css`
  (root class `.mrx`; `.mr` is already an app class). No app top bar, side menu or bottom tabs there. Top: Home, profile chip (or Sign in),
  logo `img/mr/logo-gold.webp` + name, bell (red dot follows #bellN), ONE day/night button (`data-act=theme`), Settings. Welcome with laurels,
  «Choose your speciality / section» pill, cards, glass dock: Language · Studio (studio or studio-apply) · Terms · Admin (team only) ·
  Features (section screen: `IS.ACT.mrfeat` opens every side-menu place as gold tiles; the owner: "we are not going to show the side bar
  anymore"). Backgrounds `img/mr/bg-wide.webp` (landscape) and `bg-tall.webp` (portrait). Section circles: Medicine uses the owner's pictures
  `img/mr/sec-medicine-<basics|clinical|special|house>.webp`; other specialities use their existing section artwork until he sends theirs.
  Fits one screen with no scroll at 1672×941, 1366×660, 820×1180, 390×844, 360×640 (scratchpad app2.js). Fonts: Poppins in `fonts/`.
- **Sudan Master Review Academy (SMRA), owner 20 Nov 2026:** `IS.brandName()` = Sudan Master Review Academy; inside the app the LOGO carries
  the name (no written name beside it): `img/mr/logo-smra.webp` (owner's logo with the Arabic and English names; the checkerboard baked into
  his PNG was removed, scratchpad logo/cut.py) and `img/mr/smra-mark.webp` (emblem only, sign-in windows).
- **Section page `#home` and My Library `#library` in the owner's pictures** (mr.js wraps the original pages through `IS.pageOf(name)`, so all
  data and actions stay): small top bar (Home → section chooser, Search, Features grid · SMRA logo · day/night/eye button, bell, account),
  banner = photo + teal panel with a gold curve (`pban`), title pill «محتوى …» (`ptitle`), filter bar (Sort · Post type / Content type ·
  Publish or Share; Library adds a subjects filter button), Library: «ملفاتي» and «مبيعاتي», white cards with the picture or cover at the side.
  The old welcome band, search box and place buttons are hidden there (every place is in Features). Light mint page; dark theme dark green.
- **One theme button cycles Day → Night → Eye comfort** (`IS.ACT.theme` in mr.js; owner: "one press gives day, night, eye protection").
- **Bottom bar on the new pages** (owner, 20 Nov 2026): Library · Courses · Community · Lecturers · My learning (`bnav` in mr.js, `.mh-nav`,
  fixed at the bottom, the current page in teal). **Roles (Platform owner, Lecturer …) are shown only inside the profile** (`#account` wrapper
  in mr.js puts `IS.roleChips` under the name; removed from the More sheet).
- **Profiles in the owner's design** (20 Nov 2026, his two pictures): `#account` (mine) and `#person/<id>` (anyone; names in feed posts and
  comments link there). Cover, picture in a gold ring (camera on mine), name + verified sign (team or active lecturer), title/year, roles (mine
  only), bio, chips (speciality, university, city), Posts · Followers · Following, Follow / Following button (others) or Edit + ⋮ menu (mine:
  courses, certificates, favourites, notifications, account settings, settings, support, security, studio or apply, team card, sign out),
  tabs Posts · Files · Saved (mine). `#account/settings` keeps the older page. Migration `049_follows.sql`: table `follows` (own rows
  only), `ish_profile_card(uid)` (public card, never phone or email; counts and `me_follow`), a notice to the person followed. Tested on the
  local Postgres. The bottom bar is full width and attached to the page edge (owner: "not separated").
- **Courses in the owner's picture** (20 Nov 2026): `#courses` wrapped in mr.js (banner, «محتوى الكورسات», Sort · Category (subject) ·
  filter button (the older price/lecturer filter as a panel) · «إنشاء كورس» for lecturers / «اطلب كورسًا» for others). While that page is on
  screen `IS.courseCard` draws `mrCourseCard` (`.mc-card`: «كورس» label, title, subtitle, lecturer, stars and grade, picture with the
  section and ♡, then price · time · students · lessons · Enrol / Continue / View details); elsewhere the older card stays.
  Bottom bar now starts with «الرئيسية» (the section page); the top 🏠 opens the section page, or the section chooser when already there.
- **Post layout in the owner's picture** (20 Nov 2026, all feed and library cards): header label · 🕒 time · «إدارة» (✏️ 🗑️ hidden when
  «إدارة» is there), title, subtitle, «subject • kind», 👤 author line, «افتح الكتاب» filled + «تنزيل» outlined; a stats line
  [🎁 مجاني | 💬 6 تعليقات | 👍👎 3 تفاعلات … ★★★★★ (1) in a grey pill] (words hidden under 440 px, numbers stay); buttons as outlined
  pills: أعجبني (light blue) · تعليق · share · ⋮ (= report). CSS at the end of css/mr.css (`.mrh .feed-votes`).
- **Every other student page in the new frame** (owner, 20 Nov 2026: "organise the remaining pages"): core.js calls `IS.pageFrame(name, html)`
  (mr.js) for every student page that is not already a `.mrx` page: new top bar, light page, bottom bar (active item by `NAVOF`), the page
  inside `.mh-old`; CSS `.mra` restyles the shared parts (banners → photo + teal panel with a gold curve, boxes, pill buttons, tabs,
  fields). manage.js's «yours» / «team tools» bars move into the page's path line (`.crumb`) or under the top bar; ✏️ 🗑️ hidden when
  «إدارة» is there. Not framed: cert, pick, pick-section; studio and control keep their own look.
- **Section page opens at once** (owner: "I keep feeling this delay"): the last loaded posts of each section are kept on the phone
  (`localStorage mr-feed:<account>:<spec>/<section>:<lang>`) and shown immediately; the fresh feed replaces them when it arrives.
- **Lecturer page in the owner's picture** (20 Nov 2026): mr.js wraps `#lecturer/<id>`: teal card (cover photo, gold wave, picture in a
  gold ring with a blue verified sign, name in a gold-edged pill, title chip, last activity, section | speciality, «متابعة» gold (follows,
  migration 049) · «إضافة للمفضلة» · «اطلب كورس أو محاضرة»; the lecturer sees «تعديل صفحتي» and «الاستوديو»), then courses · followers,
  Qualifications and Rating tiles (tap scrolls to them) and «تاريخ التسجيل كعضو». About, qualifications, courses, events and links follow.
- **Student and admin profiles in the lecturer design** (owner, 21 Nov 2026): `#account` and `#person/<id>` use the same teal card (`lp-*`):
  admin = role chip («مالك المنصة», «المدير العام») + «راسل الفريق»; lecturer = title + «صفحة المحاضر»; student = year (or «طالب») and a
  University tile; then posts · followers · following, Role/University and Files tiles, city, «تاريخ التسجيل كعضو». Own profile: camera on
  the picture, «تعديل الملف» + «المزيد». Migration `050_profile_card_roles.sql` adds role (never p:*), lecturer and created_at to the card.
- **Profiles, owner's second picture** (21 Nov 2026): plain big name, gold-edged title chip, one row of four figures (`lpStats`: lecturer =
  followers · courses · rating · qualifications; person = followers · posts · achievements (own) / following (others) · role, title or
  university), contact tiles (lecturer: the email / WhatsApp he put in his public links; own profile: own email and phone, seen only by
  you; never another person's private contact), city, «تاريخ التسجيل كعضو».
- **Rating as a pop-up** (owner, 21 Nov 2026: "like the reactions: the stars appear and you choose; not opening below"): library.js
  `rate-library-file` opens `.library-rate-panel.pop` (fixed, placed above the stars, else below), five big stars; a choice saves,
  closes it and shows «حُفظ تقييمك ★★★★»; a tap elsewhere, scrolling or leaving the page closes it.
- **Lecturer page, owner's description** (21 Nov 2026): under the teal card, four small buttons — المتابعون · الكورسات · الإنجازات ·
  المؤهلات — each opens its list in a sheet (`IS.ACT['lp-list']`: followers from `ish_followers` (migration 051, name and picture only),
  courses, achievements made from real figures (approved lecturer, courses, students taught, rating, events, followers), qualifications);
  then «التواصل» (WhatsApp number → wa.me, email → mailto, from the lecturer's own public links; the lecturer is invited to add them on
  My page); then two small tiles «عن المحاضر» (opens the bio) and «تاريخ الانضمام». The long boxes below were removed; courses and events stay.
- **Lecturers list**: compact horizontal cards (picture in a gold ring, name, title, rating, courses, «عرض الملف»), the studio / join card
  teal with white text and a gold button.
- **Compact sizes** (owner, 21 Nov 2026: "things and text are big; one has to scroll"): a block at the end of css/mr.css makes banners,
  titles, posts, course and library cards, profile and lecturer cards, buttons and the bottom bar smaller. Keep new parts this size.
- **Contact asks first** (owner, 21 Nov 2026): the WhatsApp / email tiles on the lecturer page open a small sheet («ستنتقل إلى واتساب لمراسلة
  …» with the number, «متابعة إلى واتساب» / «إلغاء»); only «متابعة» opens wa.me or mailto (`IS.ACT['lp-contact']`).
- **Contact = one button** (owner, 21 Nov 2026, replaces the contact tiles and the confirm sheet): «التواصل مع المحاضر» opens a list of the
  ways (WhatsApp number, email), each row with a small «راسل» (green for WhatsApp, blue for email) that opens wa.me / mailto.
- **Lecturers list in the owner's picture** (21 Nov 2026): mr.js wraps `#lecturers`: a `.mlc` card per lecturer — picture panel (gold ring,
  online badge, stars and rating count, courses) beside name + verified, title, two lines of bio, speciality | section, followers; buttons
  «عرض الملف» · «متابعة» (follows) · «إعجاب» (favourite).
- **Lecturer card, owner's third picture** (21 Nov 2026; `.mlx`, replaces `.mlc`): picture in a gold ring with a small online / last-activity
  badge, name + verified with the title as a green pill (no bio on the card: owner, 21 Nov 2026); one line: rating · section · speciality ·
  courses · followers; buttons «عرض الملف» · «متابعة» · «طلب» (course or lecture request to this lecturer) · «مفضلة» (bookmark icon).
- **Buttons and labels are never cut** (owner, 21 Nov 2026): on the new pages button text is smaller (clamp by screen width) and wraps to
  a second line instead of «…» when a phone has a bigger system font; the lecturer-card buttons drop their icons when the card is narrow
  (container query). Check new buttons at 360 px: `scrollWidth > clientWidth` must find nothing (scratchpad big.js).
- Lecturer card (owner, 21 Nov 2026, latest): the picture alone; the name on its own line; under it the title pill and the last-activity
  pill (green «متصل الآن», grey «آخر نشاط قبل …», never cut).
- **Stars without numbers** (owner, 21 Nov 2026): ratings are still the average of everyone's stars, but the new pages show only the stars
  (no grade words either): `.gnum` / `.gcount` and the numbers in lecturer and profile ratings are hidden by CSS.
- **Release step changed (21 Nov 2026, owner: slow loading on weak networks):** do NOT bump one `?v=` for every file any more. Run
  `python3 tools/ishrah/stamp.py`: each file in index.html gets `?v=<hash of its content>` (the colour stylesheets share one hash), so a
  phone downloads again only the files that changed. Still bump `SHELL` in sw.js; its install now copies everything the phone already has
  from the older cache (pictures, fonts, unchanged scripts) instead of starting empty. Collection pictures keep `artworkVersion` '181'.
- **Community page, owner's picture** (21 Nov 2026): figures in one strip with thin separators (green dot beside «متصل الآن»), then four
  buttons الإعلانات · الموارد (course previews) · الأسئلة · النقاشات that show only that kind of post (`IS.ACT['cm-kind']`, posts carry
  `data-pk`); posts are white cards with small pill buttons.
- Community: above the posts the same bar as the section page — الترتيب (الأحدث · الأكثر تفاعلًا · الأكثر تعليقًا, reorders the list on the
  page) · التصنيف (same as the four kind buttons, kept in step) · «انشر» (replaces the big «اكتب منشورًا» button).
- Community posts use the section page's post card (`IS.feedPostCard(row)` in student.js = the Home `feedCard`): header, reactions,
  comments, share, ⋮, stars, «إدارة»; list `.cm-feed` (filters and sorting work on it).
- Report is a red flag everywhere (owner, 21 Nov 2026), not ⋮.
- **Only Medicine is open** (owner, 21 Nov 2026): on `#pick` the other specialities show a lock and «قريبًا» and cannot be chosen
  (`IS.specLocked(id)` in mr.js; the platform owner, `team` has 'owner', can still open them). A device that had chosen a locked
  speciality is sent back to `#pick` (core.js route gate). To open a speciality later, change `specLocked`.
- **Post page reads like a post** (owner, 21 Nov 2026: "the question and its description and all the other things are misplaced"):
  student.js post page = `article.thread.pthread`: header (picture · name · «الآن · سؤال» kind in the app colour · 📌 when pinned) with the
  writer's / team's small emoji tools at the end of that line (✏️ edit for the writer, 📌 pin and 🗑️ remove for moderators, 🗑️ own delete for
  the writer otherwise), then the title and the text full width, then stars (at the start) and the action row; the separate row of
  «عدّل المنشور · تثبيت · حذف» pills is gone. The comment field is one rounded field (no inner box: `#main .cmt-rbox textarea` beats the
  framed pages' input rule). CSS at the end of css/mr.css. Test: scratchpad post.js (390, 1440).
- **Locked specialities in the owner's picture** (21 Nov 2026: "for all other than the owner, the other specialities like this"): for
  everyone except the platform owner (`IS.specLocked`), Nursing · Laboratory · Pharmacy · Dentistry are muted grey-green cards with a faded
  icon, a grey wave, a lock in a small circle at the corner (`.mr-lockb`) and a gold «قريبًا» ribbon (`.mr-soon`); the open speciality has a
  gold glowing frame while others are locked. Plain colours only (the old grayscale filter is switched off; filters smear on touch screens).
  The icon stays whole: on locked cards it is smaller and higher (`.art` inset 5% 0 58%) and the ribbon sits just above the wave (bottom 40%).
- **«منشور»: a plain post like Facebook, for everyone** (owner, 21 Nov 2026: «بدل معاينة كورس أضف منشور، شخص يقدر يعمل منشور مثل حق
  الفيسبوك»): the publish chooser (`#community/new`, `postChoices`) starts with «منشور» for every signed-in person; «معاينة كورس» is no longer
  offered there (old course previews still show, and `#community/new/course_preview` still works for lecturers). `#community/new/post` =
  writer's picture and name, one big text box («بماذا تفكر؟»), «أضف إلى منشورك»: 🖼️ picture (preview with ✕, shrunk to 1280 px, `media`
  bucket) · 🎬 YouTube / Drive link · 🏷️ optional title. post_kind `post`; published at once like a discussion. Feed card and post page show
  the text itself (no title line when there is none) with the picture across the card under it (`.feed-fb`); the Community page has a fifth
  kind button «المنشورات». Migration `052_free_posts.sql`: post_kind 'post' allowed; `guard_lecturer_post` and `guard_post_kind` let a plain
  post carry a picture or video link from anyone (formats still checked) but never a course link or highlights. Tested on the local Postgres
  (student post with picture + video saved; course link, course preview and discussion with a picture still refused; file runs twice) and in
  the browser (scratchpad fp.js, fp2.js at 360/390/1440).

## Paid video plan, for when paid videos start (owner, 21 Nov 2026: "we will do this later when we publish and will have paid videos")
Rate given by the owner: about 13,000 SDG per US dollar; courses sell for 20,000–30,000 SDG (about $1.5–2.3), so every cent of video
delivery matters. Agreed approach: free videos stay on YouTube (unlisted); paid recorded lessons go to Bunny Stream (Volume network, token
authentication). To build then:
1. Lecturer guide + later a converter: slides lectures compressed to about 0.2 GB per hour; 480p by default on phones (720p by choice).
2. Resume where the student stopped; offline download (already built) so re-watching costs nothing.
3. Access period per paid course (6–12 months) and a device limit per enrolment.
4. Minimum price for paid recorded courses (about 15,000–20,000 SDG); paid lessons must be Bunny uploads, links only for free lessons and previews.
5. Storage allowance per lecturer and clean-up of unsold / rejected course videos; Bunny cost beside revenue in Control → Usage.
6. Cloudflare R2 for video (free delivery, own HLS conversion and AES key protection) when the Bunny bill passes about $10–20 a month.
Estimates given (Bunny Volume ≈ $0.005/GB): 20 h course watched once ≈ 260 SDG compressed, 455 SDG at 480p, 910 SDG at 720p.
Fixed bills: Supabase Pro $25/month ≈ 325,000 SDG (≈ 52 sales at a 25% share); stay on the free plan as long as possible (library files to R2).

## Audio lectures in Cloudflare R2 (owner, 21 Nov 2026: "let us move to R2, and also let us make the audio lecture feature")
- Lessons have a fourth kind **audio** («درس صوتي»): Studio → course → Curriculum → «+ درس صوتي»; the editor takes MP3 / M4A / OGG / AAC / WAV
  up to 95 MB, reads the length, warns when the file is over ~45 MB an hour (advice: MP3 Mono 48 kbps ≈ 20 MB an hour, Audacity steps),
  shows a preview player and «احذف التسجيل». Free preview, notes under the recording, publish checklist and course totals work as for video.
- Storage: `functions/api/audio.js` with the R2 binding **MEDIA** (Pages project ishrah → Settings → Bindings → R2 bucket `ishrah-media`,
  variable MEDIA). PUT ?lesson= (the lesson's lecturer or review team; key lessons/<lesson>/<uuid>.<ext>; sets lessons.kind 'audio' and
  video_id 'au:<key>' with the service key, so ish_lesson hides it like a video; the old file is deleted); DELETE ?lesson=; GET ?lesson= →
  a signed address for 6 h (free preview of a published course, active enrolment, its lecturer, review team); GET ?f&e&s streams with range
  requests (HMAC with MEDIA_SIGN_KEY or the service key). Without the binding every call answers 501 and the Studio says audio storage is
  not switched on. Deleting a lesson or a course removes its recording first.
- Student player (`IS.audioPlayer` / `IS.audioWire` in student.js, CSS "audio lectures" in mr.css): play/pause, ±15 s, seek line, speed
  0.75–2× (`ish-arate`), continues where the student stopped (`ish-apos:<lesson>`, «تابع من 0:18»), lock-screen title (Media Session);
  offline download into the encrypted store and the same player in #dl. Icon `mic` added to core.js.
- Tests: scratchpad au.js (preview: add audio lesson, upload, listen, speed, resume, download, offline play at 390 and 1440) and the real
  function under `wrangler pages dev --r2=MEDIA` with a fake Supabase (no sign-in / stranger refused, wrong type 415, enrolled plays, full
  file identical, range 206, tampered link 403, replace deletes the old file, delete).
- Still to do: library audio (single recordings or series like books) if the owner wants it; R2 for library files (same bucket).
- **Recordings shared from Telegram, and many at once** (owner, 21 Nov 2026: "build for me the sharing from Telegram"):
  `manifest.webmanifest` has a `share_target` (POST multipart to /share-target, files field `audio`, audio types and extensions), so on
  Android the INSTALLED app appears in the share list (Telegram: long-press one or several recordings → Share → اشرح لي). sw.js keeps the
  files in IndexedDB `ish-share` (store `f`) and opens `#studio-share`. Any device: «ارفع عدة تسجيلات» under each curriculum section picks many
  files and opens the same page (`studio-share/<course>/<section>`, files in memory). The page (studio.js "RECORDINGS SHARED…"): course and
  section (or «+ قسم جديد»), files in natural order by name (1, 2, 10) with editable titles, size, files over 95 MB skipped; «ابدأ الرفع»
  makes one audio lesson per file in that order (length from the file), uploads each (progress per row, screen kept awake, warning on
  leaving), removes uploaded files from the phone, keeps failed ones for «أعد محاولة الباقي»; without R2 it stops and keeps them.
  iPhone cannot show web apps in the share list: save from Telegram to Files, then «ارفع عدة تسجيلات». Test: scratchpad sh.js.
- **English pages, Settings, colours and text size** (owner, 21 Nov 2026: "in English it appears bad, text big"; "Settings must be fully
  reorganised with nice small buttons; app colours and text size are not working"; "the sign in up here does not appear well"):
  - English typography on framed pages: body 14px / 1.6 (Poppins is wide; Arabic keeps its spacing), smaller headings and banner titles;
    the Terms page is a list of cards (icon tile, title, text). Bottom bar English label «Learning» (was «My learning»), smaller type so
    nothing is cut. Sign-in buttons: white text, one line («دخول» on the speciality/section screens, never cut).
  - **Settings** (`IS.page('settings')` in student.js, CSS ".st2" at the end of mr.css): speciality card with «التخصص»/«القسم» pills;
    «اللغة والمظهر» rows with small segmented switches (language; Light/Dark/Eye/Auto; colour dots; text size A/A/A); Account rows
    (profile, security, notifications, favourites, downloads, online status for lecturers/team, sign out in red); the Alerts box of
    alerts.js now fills the `.st-alerts` slot; Help rows; version 1.2. Narrow phones put each switch under its label.
  - **App colour now reaches the SMRA design:** mr.css hard-coded its greens, so the colour choice changed nothing. palettes.py now also
    writes `css/mr-pal-<ocean|teal|purple|maroon|graphite>.css` (every green/teal hue 135–195 moved to the colour); index.html loads
    `#mrcss` by `ish-pal`, `IS.setPal` swaps both stylesheets. Choices (`IS.PALS`): SMRA green (key 'blue', default), Blue ('ocean'),
    Teal, Purple, Maroon, Graphite; an old 'green' choice becomes the default. The teal banner rules of app.css are repeated at the end
    of mr.css so they recolour too. Photos keep their own colours. **Run `python3 tools/ishrah/palettes.py` after every change to mr.css
    or app.css**; stamp.py gives all app/pal/mr files one shared version.
  - **Text size works on the new pages:** mr.css forced `zoom:1` on framed pages; it is now `zoom:var(--z,1)` (Small 0.9, Large 1.15).
  Test: scratchpad st.js (colour change, text size, no sideways scroll) and en.js.
- **Bottom bar fits every screen; the look button opens a menu** (owner, 21 Nov 2026: "even the buttons down … in every device it doesn't
  fit well"; "pressing day/night/eye should show options, not change immediately"): mr.js `IS.fitNav` (after every page, on resize and when
  the fonts load) gives all bottom-bar labels ONE size, the largest (12 px; 14 px from 900 px) at which every label fits its button, down to
  8 px; labels are one line, clipped never with «…». Checked at 320–1440 px in Arabic and English: nothing cut. `text-size-adjust:100%`
  on html. The top-bar look button (`IS.ACT.theme`, mr.js) opens `#lookmenu` under it: Day · Night · Eye comfort · Automatic, the current
  one ticked; a choice applies and closes it; a tap outside, scrolling or resizing closes it. Test: scratchpad nav.js.
- **Light (white) look is the default; logo apart from «Sign in»** (owner, 21 Nov 2026): every device is put on the light look once
  (core.js flag `ish-theme-reset1`, also read by the head script so there is no dark flash); students can still choose Night / Eye /
  Automatic from the look menu or Settings. On the speciality and section screens (phones ≤ 600 px) the header is a row where the logo
  takes only the room between the buttons (max 170 px), so it never sits on «Sign in» (10–22 px gap at 320–393 px). Test: scratchpad pk.js.
- **Never stuck on the loading circle** (owner's laptop, 21 Nov 2026: endless spinner on #home with many tabs open): (1) db.js gives
  supabase-js its own auth `lock`: the cross-tab navigator lock is waited for at most 3 s, then the call runs (a sleeping tab holding the
  lock used to freeze every new tab); (2) `IS.start` (core.js) waits at most 8 s for the base data and the account, then opens with what
  the device saved (`restoreBase`) and routes again when the server answers. Tests: scratchpad lf3.js (live start unchanged) and hang.js
  (server never answers → app shown after 8 s).
- **Background matches the app colour** (owner, 21 Nov 2026): `python3 tools/ishrah/bgcolors.py` writes img/mr/bg-wide-<colour>.webp and
  bg-tall-<colour>.webp (only the room's green/teal surfaces, hue 138–212, move to the colour; plants and objects keep theirs);
  palettes.py points each css/mr-pal-<colour>.css at its own pictures.
- **Automatic look follows the device live**: a prefers-color-scheme listener in core.js re-applies it while the app is open, and the
  head script resolves 'auto' before the first paint. On Windows, Chrome follows "Settings → Personalisation → Colours → Choose your
  default app mode", not the taskbar (Windows mode) setting. Test: scratchpad auto.js.
- **No big arrow when the colour changes** (owner, 21 Nov 2026): `IS.setPal` used to change the href of #ishcss / #mrcss, so for a moment
  the page had no styles and icons (the chevron) drew huge. Now `swapCss` loads the new stylesheet beside the old one and removes the old
  only when the new one has loaded (8 s safety); `IS.setPal` returns a promise and Settings redraws after it. Test: scratchpad swap.js.
- The day / night / eye button is one round button on every screen (laptops too); «Sign in» on the new top bar is white on teal.
  Arabic text in cards starts from the right even when the app is in English (`unicode-bidi:plaintext`, text-align start).
- The look button: one press switches Day → Night → Eye comfort (owner, 21 Nov 2026; replaces the menu). Automatic stays in Settings.
- Filled buttons (top-bar Home, Publish, Follow, Enrol, active tabs…) keep white icons and text in every app colour (a page rule had
  turned the Home icon dark on purple / maroon / graphite). From 900 px the new pages use the whole width (no centred 1240 px column):
  cards in as many 440 px columns as fit (2 on a 1366 laptop, 3 on 1920). After mr.css changes run palettes.py (mr-pal-*).
- Laptops: banners 120–170 px high; course cards give the picture 34 % (4:3) so the whole card shows on one screen.
- Course cards on laptops: the lecturer (picture and name) sits beside the stars (`.mc-lec2`); phones keep him under the picture.
- **«تعلّمي» in the new design** (owner, 21 Nov 2026; mr.js wraps `#learning`): banner, four figures (my courses · average progress ·
  lessons done · certificates), tabs الكل / قيد التعلّم / مكتملة (`#learning/going`, `#learning/done`), course cards with picture and %,
  lecturer, progress bar, «تابع» / «ابدأ» / «راجع» and «الشهادة», enrolment requests as small rows, links to favourites, downloads, achievements.
- Banner panels follow the app colour (`--pn1` / `--pn2` on `.mh-ban`); on phones the request / publish button in a filter bar is just «+».
- English text (owner, 21 Nov 2026): ordinary English text uses the phone's regular font (Segoe UI / Roboto) at weight 400, Poppins only for titles, names and buttons, `font-size-adjust:.5` so English matches the Arabic size.
- **Control app in the new frame** (owner, 21 Nov 2026): `IS.pageFrame` also wraps control pages (`.mrc2`): the new top bar (🏠 →
  #control), the page inside `.mh-old`, a bottom bar of the first four control places + «المزيد»; the dashboard welcome is a teal card with
  the role pill, figures in one strip (4 a row on phones, 8 on laptops), quick actions as small tiles.
- The old name «اشرح لي / Ishrah Li» in visible texts became «أكاديمية السودان للمراجعة / Sudan Master Review Academy»; the installed
  app's name (manifest) and the share sheet say SMRA.
- **Lecturer studio in the new frame** (owner, 21 Nov 2026): `IS.pageFrame` also wraps studio pages (`.mrs2`), top-bar 🏠 → #studio, bottom bar لوحتي · كورساتي · طلابي · أرباحي (studio-money) · المزيد; figures in one strip (3 a row on phones, 6 on laptops).
- R2 for audio switched on by the owner (21 Nov 2026): bucket ishrah-media, binding MEDIA on the Pages project ishrah.
- **Shared recordings go to the right course** (owner, 21 Nov 2026: "it went to the old published course"): opening a course in the studio
  remembers it (`ish-lastcourse`); `#studio-share` with no course picks that one, else the newest draft (was: the first course in the list),
  and shows «تأكد من اختيار الكورس والقسم الصحيحين». Curriculum: each section and each lesson has a move button (route icon) to move it to
  another of the lecturer's courses (`movesec`, `moveles`; course totals updated on both sides).
- **Size of an uploaded recording (owner, 21 Nov 2026: "how do I know the file size I uploaded"):** the studio's audio lesson editor shows «حجم الملف المرفوع: X MB» under the player (`#asz`): one byte is asked from the signed R2 address (`Range: bytes=0-0`) and the total is read from Content-Range (Content-Length when the server ignores Range). The size is not stored in the database.
- **The platform owner gets every alert** (owner, 21 Nov 2026: «كمالك للمنصه مفروض يصلني كل شي»; he sent a course for review himself and was left
  out because the one who acts is never alerted): `053_owner_all_alerts.sql` — `alert_team` and `alert_ticket` still skip the person who acted,
  except an owner (`ishrah_private.is_owner_id`). Other staff are still not alerted about their own actions. Tested on the local Postgres.
- **Appointing people from inside the platform** (owner, 21 Nov 2026: «اقدر اعين ناس مباشره من داخل المنصه ويصلهم اشعار انو تم تعينهم بواسطة
  مالك المنصه، مثلا كمحاضر او مدير شي معين»): `js/assign.js`. A gold «تعيين» button on a person's profile (`#person/<id>`), a lecturer page
  and Control → Users (person sheet), for the owner and staff who may edit the team or approve lecturers. The sheet lists «محاضر» (makes the
  lecturer row at once, studio opens; same RLS as approving an application) and every team role the signed-in person may grant
  (owner/GM only by the owner); a role opens the existing staff form with that role chosen (department, approval level, 2FA). Notices:
  «تم تعيينك محاضرًا بواسطة مالك المنصة», «تم تعيينك المدير المالي بواسطة مالك المنصة» (`IS.assignerTitle()` names the appointer's role),
  «حُدّثت صلاحياتك في الفريق بواسطة …» when only the details change. Test: scratchpad asg2.js.
- **A published course no longer appears twice** (owner, 21 Nov 2026: "when I publish a course it appears both as a published course and
  an announcement"): the automatic section notices of 035 (`alert_space`, notices with `user_id` null and `kind` 'post') were read by
  `annList` as public announcements. annList (Home feed, #news/ann) and Control → Announcements now leave out kind 'post'; those notices stay
  in the bell and phone notifications only. annList reads 4× its limit before filtering so real announcements are not crowded out.
  Test: scratchpad dup.js.
- **Staff form** (owner, 21 Nov 2026: "I can't write the number here"; "what do the order on the page and the direct manager mean"): in
  Control → Users & permissions the phone is locked only for accounts that SIGN IN with their phone (phone set, no email); for email
  accounts it is a contact number the manager can add or fix (saved with the rest, `row.phone`). Short hints (`.fhint`) under «المدير
  المباشر» (who this person reports to; they see his tasks and requests on their dashboard) and «الترتيب في الصفحة» (card order on the Our
  team page, smaller first, 100 = no preference). Test: scratchpad ph.js.
- **Users & permissions reorganised** (owner, 21 Nov 2026: "this page needs organising, some parts are repeated"): `control-team` (org.js)
  is a slim figures strip (members, pending invitations, roles, departments) and three tabs: **الفريق** (`#control-team`, members grouped
  under their role with department, 2FA and online status, tap a row to edit; «إضافة عضو»; pending invitations with cancel) ·
  **الأدوار والصلاحيات** (`#control-team/roles/<role>`; old `#control-team/<role>` links still open it; role chips with member counts, the
  permission table of that role, save / copy from another role) · **سجل الأنشطة** (`#control-team/log`, last 40). Removed the repeats: the
  add form that sat on the page (it opens only in its sheet) and the separate hierarchy list (merged into the grouped members). The
  permission table fits a phone with all five actions visible. The staff form legend reads «البطاقة في صفحة فريق المنصة». Test: scratchpad tm.js.
- **Staff form: the role decides the rest** (owner, 21 Nov 2026: «تختار الوظيفة ثم القسم ثم الدور والمدير المباشر… تكرار كثير»): only the
  role is chosen. `sfDept`: a manager role is its own department (role ids = IS.DEPTS ids); only «المشرفون والموظفون» choose a department.
  `sfManager`: GM reports to the owner, managers to the GM (else the owner), staff to their department's manager (else GM, else owner).
  A summary box (#sfauto: role description, department, reports to) updates on change (`sfSync`). Manual manager, approval level (with a
  hint) and extra sections are inside «إعدادات متقدمة (اختياري)». IS.SUB.staff saves the computed dept and manager_id unless a manager was
  picked by hand. Test: scratchpad sf2.js.
- **Team role on the lecturer page** (owner, 21 Nov 2026: "I appointed Ahmed academic director, why does nothing show"): mr.js lecturer page
  reads `role` from the profile card (050) and shows a gold chip «🛡️ المدير الأكاديمي | فريق المنصة» under the title, and the first
  achievement «عضو فريق المنصة: …». An appointment takes effect at once (no acceptance step); the person gets a notice naming who
  appointed him, and needs 2FA to open Control if «المصادقة الثنائية إلزامية» is ticked. Test: scratchpad lt.js.
- **Admin pass** (owner, 21 Nov 2026: «صفحات الإدارة عايزة تصميم وتعديل وإصلاح الأخطاء، اعمل مرور شامل»): scratchpad ca.js seeds sample data and
  visits every control page (32 views) at 393 and 1366 px, checking sideways scroll, cut text, "undefined/NaN" and errors, with
  screenshots (H=<height> env for whole pages). Fixed:
  - **Reports** (`control-reports`, control.js): the bar chart's month labels ran opposite to the bars in Arabic and overlapped on phones.
    Now: icon tabs in one row (`.rp-tabs`), key figures per tab (`rfig`: revenue total / this month / paid enrolments / waiting payment;
    courses published / review / drafts / students; users total / new / lecturers / team; lessons done / this month / active learners /
    event registrations; events), month bars as horizontal rows newest first with the month written out (`hbars`, `mlabel`), «top courses
    by revenue», course and event rows as cards, and a sentence instead of a row of zeros when there is no data.
  - **Inbox** (`control-tickets`) was left outside the new frame (the exclusion regex matched every name starting control-ticket); only the
    conversation page `control-ticket` is excluded now.
  - **Tab rows** in framed admin/studio pages wrap on phones instead of running off the screen.
  - **Specialities and subjects** (`control-cats`): subject photos were stretched to full width by the framed page; tiles are compact again
    (two a row on phones, ~13,000 → ~5,800 px).
- **Appointed staff: access and 2FA** (owner, 21 Nov 2026: the appointed manager saw «لا تملك صلاحية» and a 2FA request the owner never
  asked for): (1) the staff form ticked «2FA إلزامية» whenever the profile had no saved value (`mfa_required !== false`); it is now ticked
  only when `mfa_required === true` and reads «اطلب منه المصادقة الثنائية (اختياري، مُطفأ عادةً)». (2) A person appointed while his app was
  open kept the account read before the appointment; core.js route now re-reads the account (and the 2FA state) once before showing «no
  access». (3) The role summary in the form lists what the role can open («صلاحيات هذا الدور (8): …», bold = can also add/edit/approve)
  with a link to change the role's permissions; «صلاحيات إضافية لهذا الشخص فقط» explains it adds sections on top of the role.
- **Main menu buttons checked everywhere** (owner, 21 Nov 2026: «أزرار القائمة الرئيسية… مرات بتوديك لحتات غلط»): scratchpad nav2.js (every
  link of the bottom bar, top bar, Features and More in the platform, studio and control, by address) and nav3.js (real clicks from six
  start pages: page reached, area, sheet closed, bottom-bar highlight). All links reach existing pages; fixed what led out of place:
  the top-bar search is not shown in the studio and control (it opened the students' search and left the area); notifications keep the
  current area (`area: 'keep'`), so the bell no longer drops you into the student app; the Features sheet has «انتقل إلى …» buttons for
  the other areas (lecturers and team); the More sheet no longer lists the current area or a second «الإعدادات».
- **One tap to the admin** (owner, 21 Nov 2026: the manager could not find Control in «المزيد»; «خلّي الوصول للتحكم ساهل»): in the student
  area the top bar (mr.js `htop`) has a gold «👑 الإدارة» button for team members (→ #control) or «الاستوديو» for lecturers (→ #studio);
  under 400 px only the crown shows. With it, the phone top bar becomes a row and the logo takes the room left (max 150 px), so nothing
  overlaps (checked at 360 / 393 / 412 / 1366, scratchpad adm.js). The Features sheet also has «انتقل إلى التحكم / الاستوديو».
- **Course page: edit button, lesson order, certificate, tidy text** (owner, 21 Nov 2026): the ✏️ of the course page was hidden whenever
  «إدارة» showed, so the owner-lecturer had no way to the editor; the course's lecturer now sees «✏️ تعديل الكورس وترتيب الدروس» (→ studio
  curriculum) under the main button. The curriculum explains the ⌃ ⌄ order arrows and ⇄ move. **Certificate per course**: migration
  `054_course_cert.sql` (courses.cert, default true); Studio → course details «شهادة إتمام» switch; the course page lists it only when on,
  certificate links (lesson panel, My learning) and #cert respect it. Text: «3 دروس / درسان / 11 درسًا» (`IS.lessonsN`), mic icon for an
  all-audio course, «داخل التطبيق فقط، مع تنزيل الدروس للمذاكرة دون إنترنت» instead of the wrong «دون تنزيل», calmer sizes on the course
  page (CSS "course page: calmer type"). Test: scratchpad ce.js.

## مرشد المنصة: the guide assistant (owner, 21 Nov 2026: "personal guide like AI inside the app"; chose an app guide only, Claude Haiku 5.5)
- App: js/assist.js. **No floating button** (owner, 21 Nov 2026: a button that appeared and disappeared was annoying and invited needless
  questions; then «too far» for Settings only; then not in the top bar). It is a tab «مساعدة» (`#asfab`) on the MAIN SCREEN only (`data-page=home`),
  always fully there and still (no sliding, owner: «ما تختفي وتظهر»), see-through and frosted (backdrop blur) so it
  does not cover the page, signed-in accounts; also Features (⋮⋮),
  Settings → Help and the Support page (`data-act="assist"`). The top bar keeps its look button. Chat panel `#asst` (bottom sheet on phones, corner window on computers),
  suggested questions, «محادثة جديدة». The conversation stays in sessionStorage `ish-assist` of the tab; nothing is stored on the server.
  Answers are escaped; only **bold**, list lines and Markdown links to the app's own `#routes` become HTML (clicking one closes the panel).
- Server: functions/api/assist.js (official SDK `@anthropic-ai/sdk`, package.json in ishrah/, `npm ci` step in the workflow; wrangler never
  uploads node_modules). Model `claude-haiku-5-5`, effort low, max_tokens 2048, the fixed app description `GUIDE` as a cached system prompt
  (the page and language go in the last user message so the cache holds). It answers only about using the app; medical questions are
  declined.
- **The guide follows the app by itself (owner, 21 Nov 2026: "we are still building the app … be sure the assistant will be updated"):**
  `GUIDE` is generated into functions/api/_guide.js by tools/ishrah/guide.py = the hand-written description tools/ishrah/assistant_guide.md
  + «PLACES IN THE APP», every menu entry of the code (route + Arabic / English name, grouped platform / studio / control). It runs from
  stamp.py at every release and again in the deploy workflow, so new pages and renamed menu items reach the assistant with nothing to do.
  It prints a WARNING naming any page that no menu names and the description does not mention. **Every change to how a feature works
  (steps, buttons, prices, limits, rules) must also be written in tools/ishrah/assistant_guide.md in the same commit**; do not edit
  _guide.js by hand. Detail pages opened with an id (one course, one lesson…) are in `DETAIL` in guide.py.
- Limits and cost (055_assistant.sql): `ish_assist_take` counts messages per account per Khartoum day: 15, team 60 (env ASSIST_LIMIT /
  ASSIST_TEAM_LIMIT); `ish_assist_log` keeps the tokens; Control → Usage shows this month's messages, users and an estimated cost
  (Haiku 5.5: $0.10 / $0.50 per million input / output tokens, cache reads $0.01; dollar at 13,000 SDG).
- Switching it on: the owner adds the secret ANTHROPIC_API_KEY himself (Cloudflare → Workers & Pages → ishrah → Settings → Variables and
  Secrets, Production; never pasted in chat) and redeploys. Without it the panel says the guide is not switched on yet (501). Preview copy
  (no Supabase) says it works only on the published site.
- Tested: wrangler pages dev with fake Supabase/Anthropic servers (sign-in check, limit → 429, cache_control, token log, bad request) and
  Chromium at 393 / 1366 px (button above the bar, answer rendering, unsafe text shown as text, limit message, history kept, Features entry).

## Wide brand header on laptops (owner, 21 Nov 2026: "I am expecting this level of design", his picture)
From 1240 px the top bar shows `.mh-brand`: img/mr/logo-wide.webp (the seal + the SMRA wordmark cut from logo-smra.webp), a thin gold line,
the Arabic and English names (Cairo / Georgia) over a gold swoosh, and `.mh-wave` bands in the app colour with gold lines at both lower
corners (colours written as #06463b so palettes.py recolours them). Below 1240 px the single logo stays (the buttons need the room).
His picture said «المنصة السودانية للمراجعة الطبية الأكاديمية / Sudanese Medical Review Academic Platform»; the header keeps the app's
name «أكاديمية السودان للمراجعة الطبية / Sudan Master Review Academy» until he decides to rename.
- **The wide brand header on phones and tablets too** (owner, 21 Nov 2026: "make the bar for tablet and phone like in the laptop", his phone
  picture; the other account started it and stopped at its limit): below 1240 px the top bar has two rows — the brand (seal + SMRA, gold line,
  Arabic and English names over the gold swoosh) centred across the top, the buttons under it (Home · search · Features · Admin | theme ·
  bell · profile) over the colour waves at the two lower corners. Sizes: brand picture clamp(30px,9vw,50px) on phones, up to 74 px on
  tablets; names 11–16 px on phones. The older «الإدارة» rule (`.mh-top:has(.mh-area) .mh-logo img` max 150 px) is overridden for the brand
  picture. Checked at 360, 390, 412, 600, 820 and 1024 px: nothing past the bar's edge (scratchpad hdr.js / hdr2r.js).
- **Owner's six banners and one banner shape (owner, 21 Nov 2026: "A lot of those bars appear bad … use these"; "size mismatch"; "don't make
  me tell you each page or each device"):** `js/banners.js` (wraps `IS.pageFrame`). Settings, My Library, Courses, Lecturers, the Medicine →
  Basics home and Lecturer registration (`studio-apply`) show his pictures `img/mr/ban/<key>.webp` (7.4 : 1, tablets/laptops) and
  `<key>-m.webp` (4 : 1 text side, phones ≤ 699 px), made by scratchpad bancut.py from his zip (light frame trimmed; Courses' «Medicine -
  Clinical» and Lecturers' «Clinical» painted out and written by the app from the current speciality/section, `.ob-sub`, sized in container
  units to match his lettering). The page keeps a hidden h1. The pictures' words are Arabic in English mode too (his design). Every OTHER
  banner (drawn `.ban.bpic` and mr.js `pban`) now has the same shape (4 : 1 phones, 7.4 : 1 from 700 px), its text over the full text side
  (titles one line; long ones `tl2`/`tl3` smaller, at most 2 lines; subtitles 2 lines), and the buttons or figures it carried move into a
  row under it (`.ban-x`). Header buttons on phones/tablets sit on one dark band with a gold arched edge (`.mh-band`, waves only on laptops).
  Laptop bottom bar: each item a tile filling its share. Settings: each setting's buttons right after its name, two card columns on laptops,
  alert rows the same way. Studio bottom bar «أرباحي» pointed to a page that does not exist (studio-earnings → studio-money; it showed the old
  design). Checks: scratchpad shots.js (all student, studio and control pages at 390/1024/1440, contact sheets with sheet.py).
- **Banners in every app colour; header band on laptops; the guide on every screen (owner, 21 Nov 2026):** «match the bar for all color
  options»: `tools/ishrah/banners_pal.py` makes `img/mr/ban/<key>[-m]-<pal>.webp` (blue = SMRA green, ocean, teal, purple, graphite) by turning
  the wine/maroon pixels of his pictures to each colour's hue (gold, white text and other photo colours kept); maroon uses the originals;
  banners.js picks by `IS.LS.get('pal')`. Re-run it after changing a picture. «the buttons badly placed» (laptop, buttons on the corner
  waves): from 1240 px too the header is the brand row + the dark band with every button on it (no waves anywhere). «مساعد الـ AI يظهر في أماكن
  التطبيق حتى من البداية»: the «مساعدة» button (assist.js `fab`) shows on every screen, signed in or not, also the speciality/section choosers
  (lower when there is no bottom bar, `.nonav`), not over the book reader or the offline viewer; signed out, the guide opens with a welcome and
  «تسجيل الدخول / حساب جديد» (asking needs an account: the API counts messages per account).
- **Header buttons on white (owner, 21 Nov 2026: «put them above the coloured bar … better in the white area»):** brand row, then the buttons
  on the white part, then only a thin coloured strip with the gold edge (`--bandh` 14 px phones, 18 px from 700 px); white buttons have a thin
  border and shadow. Supersedes "every button on the dark band".
- **Clinical banner = the owner's picture (21 Nov 2026: «the clinical bar image is not like this»):** `img/mr/ban/clinical[-m].webp` from his
  blue stethoscope banner, shown on the Medicine → Clinical home (banners.js key `clinical`). It is blue (`NATIVE.clinical = 'ocean'`): the
  blue palette shows the original; banners_pal.py turns its blue (hue 172–255) to every other colour, maroon included.
- Header band kept full height (owner, 21 Nov 2026: «don't remove the colour of the bar, I said put the buttons up in the white area»): the
  band is 44 / 52 / 58 px (phone / tablet / laptop) under the buttons, which sit on the white part. Supersedes "only a thin strip".
- **Top bar like Facebook (owner, 21 Nov 2026: «with a lot of posts one must go back to the top for the buttons; the upper bar should act
  like in Facebook»):** `js/stickybar.js`. At the top the full header shows; once it has scrolled away it becomes a floating slim bar
  (`.mh-top.mhs`: seal + every button, white with the coloured edge) that hides while scrolling down and slides in on the first scroll up;
  near the top the full header returns. The page's top padding holds the header's height, so nothing jumps. Phones show only the round
  seal in the slim bar. Every .mrx page (student, studio, control). Test: scratchpad stk2.js (down / a little up / down / back to top).
- **Library upload and book covers (owner, 21 Nov 2026):** «text written bad … put better option because someone may have his own work but
  want to publish it for free»: the content origin is three tappable cards (`.rorg`, sell.js) — «عملي الخاص» (free or paid), «عمل شخص آخر
  بإذنه» and «مادة مجانية مرخّصة» (free only, source required); the rules read «your own work: free, or for sale if not free elsewhere». The
  values (original / permission / free_source) and the database checks are unchanged. The chosen file's name is `dir=auto` (it showed
  «jpg.1000361462»). «I published a book but didn't get any notification»: the app hid notices whose actor is the reader; the platform owner
  now sees those too (`IS.isOwner()` in core.js bell, alerts.js, notifications page). «قالب الكتاب ما مناسب مع صورة الكتاب»: book covers in
  the feed sit in a 3 : 4 frame filled by the cover (object-fit cover), and the card's buttons never wrap.
- **Top Home button decides on the press (owner, 21 Nov 2026: «لمن اضغط زر الرئيسية ما بتمش أي حتة»):** htop() wrote the link while the page
  was drawn, when body data-page was still the previous page, so on the section page it pointed to #home and did nothing. A click handler in
  mr.js (`a.mh-home`) now goes to the section chooser when on Home, otherwise to Home (studio/control keep their own target). Test hb2.js.
- **The owner and the team get the posts of every space (owner, 21 Nov 2026: «نعم أنا والفريق»):** `IS.noticeFor(x)` (core.js) decides for the
  bell, the sound/alerts and the Notifications page: personal notices; space notices of the student's own speciality and section; for team
  accounts every speciality and section (`IS.noticeAll()`, setting `ish-ntall` all | mine, switch «كل الأقسام / قسمي الحالي» on the
  Notifications page, all by default), each space notice labelled with its place («Medicine · House Officer»). Phones: migration
  `054_team_all_spaces.sql` (`ish_push_targets`): a team phone (push_subs.team) receives every space notice; the owner's phones also his own
  actions; students unchanged. Tested on the local Postgres and in the preview (nt2.js).
- **Pictures fill their frames (owner, 21 Nov 2026: «خلّي الصور والخلفيات تكون مناسبة مع حجم الإطارات»):** `IS.poster` pictures (posts,
  course requests, courses, events, news; feed, cards and pages) now cover their box (`.pstf` object-fit cover); the blurred copy behind
  (`.pstb`) is hidden. Book covers keep their 3 : 4 book-shaped frame.
- **Series/file edit button and direct edits for the team (owner, 21 Nov 2026: «زر التعديلات غير شغال، وخلّي الأدمن يقدر يعدّل من دون ما يرسل
  للإدارة»):** the edit forms did not pre-fill the content origin and the rights confirmation (both required), so the browser silently refused
  to send them; `sellFields(f)` now starts with the saved origin, source, confirmation and the Paid choice, and any empty required field shows
  a toast and scrolls into view (`invalid` listener, sell.js). A person who may approve library files (`library` approve) gets «حفظ التعديلات»:
  the change is submitted and approved at once through the same review step (`IS.applyOwnRevision`, control.js; `decide-library-edit` with
  `auto`), so every part of a series is updated; others still send for review. Test: scratchpad sed2.js.
- **Saving an edit is two server calls (owner, 21 Nov 2026: «taking long time»):** live, `IS.saveRevisionNow(fn, target, revised)` (control.js)
  sends the edit and, for library staff, approves it by the id the first call returns (`ish_review_library_revision`); no reading back in
  between. `IS.rpcIn(name, args, ms)` stops after 30 s with «الاتصال بطيء جدًا…» instead of a spinner that never ends. The preview keeps the
  local path (`IS.applyOwnRevision`). Test: scratchpad rv2.js (fake server, 1.5 s per call: 2 calls, 3 s; a hung call ends with the message).
- **Edit forms checked one by one (owner, 21 Nov 2026: «course edit brings the edit again after Save; changing the image is weird; look for any
  other edit problems»):** studio course details now go on to the course content after «حفظ والانتقال إلى المحتوى» (it reloaded the same
  form). Every single picture field (`input[type=file][accept=image]`, core.js `IS.fileUI`) shows the current picture large (16:9; profile
  photos round) above «تغيير الصورة», and the new picture at once («صورة جديدة: تُحفظ عند الضغط على حفظ»). Lecturer page («صفحتي»): a teaching
  speciality with no section saved could not be saved at all; it now starts with the current section (or all), and the message scrolls to
  the choices. Checked by scratchpad edits.js (profile, course details, lesson, lecturer page, event, post, library file, course request, the
  team's edits of post/course/event: each opens with its data, saves, closes or moves on, no empty required field).
- **People lists open the profile (owner, 21 Nov 2026):** the Community members/lecturers sheet rows (`a.pplink`) and the «التفاعلات» list open
  `#person/<id>` (lecturers `#lecturer/<id>`, yourself `#account`) and close the sheet; the followers list already did.
- **Activity log readable (owner, 22 Nov 2026: «هذا المكان غير مرتب»):** `IS.auditRow` / `IS.auditList` (org.js) draw every entry as a card:
  picture, name, «قبل 5 دقائق» (full date on hover), the action in words of the app language (map `AUD`, then verb + noun for English action
  names such as «approve library edit» → «اعتماد تعديل ملف»; role keys in brackets become role names: «(tech)» → «(المدير التقني)»), and the
  details without record ids (UUIDs hidden). Used by the control dashboards (`auditBox`), the Team page and Control → Activity log.
- **Course picture whole on its page (owner, 22 Nov 2026: «the picture I put appears like this», cut at the edges):** cards keep pictures
  filling their frame, but the course page (`.chero .chimg`) and the course request page (`.cr-detail .cr-cover`) show the whole picture at
  its own shape (object-fit contain, height auto, at most 80vh). Lecturers often put text on their covers, so a detail page must not crop.
- **The frame follows the picture (owner, 22 Nov 2026: «same here», the course picture cut in the feed):** supersedes «pictures fill their
  frames». `IS.poster` pictures keep their own shape everywhere (`.pst` aspect auto, `.pstf` static, height auto): feed cards, course cards
  (`.mc-pic`), learning cards, profile tiles, request cards; their boxes take the picture's height, so nothing is cut and there is no empty
  band. Book covers keep their 3 : 4 book frame.
- **One small «⋯» on every post (owner, 22 Nov 2026: «some posts have the team buttons and some not … one small button that gives the
  options … for everyone a small button to pin a post»):** manage.js `IS.cardMenu(kind, id)` replaces the «🛡️ إدارة» pill and the ✏️🗑️ pair
  (`IS.manageBtn` now returns the «⋯», `IS.ownBtns` returns nothing) on feed cards, library and series cards, request cards and detail pages
  (one small bar). It opens «خيارات»: everyone 📌 «تثبيت في الأعلى / إلغاء التثبيت»; the publisher ✏️ تعديل · 🗑️ حذف (paid: ask the team); the
  team the full tools (edit, suspend/publish again, «أرسل للمالك ليعدّل», delete). Pins are per account on the device (`ish-pins-<uid>`, key
  kind:id); pinned cards move to the top of their list with a gold edge and 📌 (`IS.applyPins`, MutationObserver; a card's own wrapper
  moves with it). Request and event cards got their own button («عرض الطلب», «عرض الفعالية») like courses, and the request's joined count is a
  tidy chip (`.rq-joined`). Test: scratchpad cm2.js (owner, student on own post, student on another's post, pin order).
- **Post cards like the library card, second design (owner, 22 Nov 2026: «I don't see the manage button as admin; why press first and only then
  pin; small nice buttons; post pictures unified; courses and requests not organised; the only organised post is the library one»):**
  supersedes the single «⋯». Header tools (`.cm-tools`): a small round 📌 for everyone (pins at once, grey when off, gold when on); the team's
  small «🛡️ إدارة» pill (team tools); the publisher's small round «⋯» (`cm-own`: edit, delete) only when the team pill is not there. Every
  post picture sits in the library card's frame (3 : 4, a quarter of the card): the whole picture (contain) over a blurred copy of itself
  (`.pstb`), so frames match and nothing is cut. Card buttons are small (34 px) side by side; a single button takes half the row.
- The publisher's «⋯» (edit, delete) shows on their own posts always, also when they are on the team (owner, 22 Nov 2026: «where is the edit
  button for the post's owner»); library cards (`fcard`) carry it too, inside their corner tools.
- **Post cards, third pass (owner, 22 Nov 2026: «the picture at the side is ok, but organise the buttons and text, and the picture with its
  frame»; «where is the manage button on all posts»):** picture on the right (28 % column, 30 % on laptops) in a frame of its own shape (no
  blur, at most 220 px high); the text column stacks title (2 lines), short text (2 lines), one detail line and small pill buttons from the
  same edge (all lines right-aligned in Arabic, English titles too). «إدارة» shows for every team member even before the two-step code is
  entered in this session (IS.can is false until then, so it had vanished); pressing it then asks for the code in a sheet (`mfacode`), and
  the page redraws with the tools. A full-width Facebook-style card was drafted and dropped at the owner's request (keep the side picture).
- **Post cards, fourth pass (owner, 22 Nov 2026: «space for the writing; joined and View request on one line; small text and buttons;
  whole picture in its frame»):** picture column 25 % (26 % laptops), picture whole (contain, ≤ 170 px, no blur); the text column is a
  wrapping row: title, text and long detail lines across, the request's joined chip and its button on one line; buttons 30 px, title
  15 px, text 13 px; footer buttons 34 px. The series card (`feed-series`) uses the same grid (cover a quarter on the right, small type,
  small button). The home page's saved copy of the posts (`mr-feed:` key) now includes the app version and the team flag, so after an
  update or a role change the old copy (old buttons, no «إدارة») is not shown.
- **Smaller cards, manage as an icon (owner, 22 Nov 2026: «just a button, no need to write Manage; keep the sizes small»):** the team's tool is a
  small round 🛡️ (`.cm-b.cm-mng1`, 26 px, no word) beside 📌 and the publisher's «⋯»; card type chip 22 px, title 14 px, text 12 px, card
  buttons 26 px, footer buttons 30 px, smaller stars. Keep these sizes.
- **The 🛡️ follows the account as it is now (owner, 22 Nov 2026: «the manage button still does not show for me»):** cards drawn before the
  account finished loading (quick first paint, saved copies) had no 🛡️ and were never redrawn. manage.js `syncTools` (`IS.syncCardTools`)
  adds or removes the 🛡️ on every `.cm-tools` from the current account: after `IS.loadMe`, after `IS.mfaCheck`, on page changes
  (MutationObserver) and every 4 s. Test: scratchpad synct2.js (shields removed, then back by themselves).
- **Two-step code sheet (owner, 22 Nov 2026: a thin field beside «تحقق» and the browser's «يُرجى مطابقة التنسيق المطلوب»):** the sheet from the
  🛡️ uses its own form (`.mfa-f`, `novalidate`): one large centred code field above a full-width button; `IS.SUB.mfacode` keeps only digits and
  says «اكتب الرمز المكوّن من 6 أرقام…» when the code is not 6 digits.
- **Opening a post is faster (owner, 22 Nov 2026: «there is delay when I press open post»):** core.js wraps `DB.q` so every list read keeps its
  rows in memory by table and id (`IS.seedRow(table, id)`); the post page uses the feed's copy of the post at once (the server read still
  runs), and asks for the comments (with their reactions) and the lecturers at the same time instead of after the post. With every read
  slowed to 0.5 s: 1.04 s → 0.54 s (scratchpad popen2.js). Next step if needed: draw the post first and fill the comments when they arrive.
- **Deals stay inside the platform** (owner, 22 Nov 2026: «ممكن محاضر او طالب يتحايل … ويتفقو في الخاص خارج المنصه»; he chose items 1 and 2):
  (1) A lecturer's WhatsApp, Telegram and email are never public: `056_contact_guard.sql` moves them from `lecturers.links` to
  `profiles.private_links` (person + team only; a trigger does it on every write); Studio → My page has «روابط عامة» (YouTube, X, LinkedIn)
  and «بيانات التواصل (للإدارة فقط)»; the lecturer page shows «راسل المحاضر داخل المنصة» (ticket kind `lecq` «رسالة إلى محاضر», reaches the
  lecturer's «طلبات الطلاب»), the team also sees «🛡️ بيانات التواصل (للإدارة فقط)»; approving a lecturer no longer copies the phone to the page.
  (2) Trigger `ish_contact_guard` (posts, replies, request comments/messages/offers/requests, library comments, lecturer ticket messages,
  courses, lessons, events, lecturer bio, files, reviews, profile bios) replaces phone numbers (Sudanese 09/01…, 249…, +…, 00…, also
  Arabic digits), WhatsApp/Telegram links and emails with «[رقم محجوب]» / «[رابط محجوب]» / «[بريد محجوب]»; words such as «على الخاص»,
  «واتساب» are kept but flagged. Each hit → activity log («🔒 حُجب رقم أو رابط تواصل», original text) + alert to the community team.
  Not checked: the team's own writing and messages to the team. Medical numbers (WBC 4000-11000, 150000, years, prices) pass.
  In the app, `js/guard.js` stops the form first (`IS.contactStop`, called by core.js's submit handler) with a note inside the form
  (text kept). Tests: local Postgres (scratchpad t56*.sql), browser scratchpad guardt.js (390/1440).
  Also fixed: `054_team_all_spaces.sql` was named in the workflow but missing from its apply list; now applied.
- **Opening before every lesson video** (owner, 22 Nov 2026: «Introduction بسيط … بال logo»; «أضف صوت جميل»; «الانذار فقط في الكورس المدفوع»; he rejected a
  watermark on the video as annoying): `js/intro.js` `IS.videoIntro(player, {course, lesson, paid})`, called by student.js `playLesson` after the
  video is placed: about 4 s over the player (SMRA emblem with a gold glow, academy name in Arabic and English, gold line, course and lesson),
  for paid lessons (course price > 0 and not a free preview) a 🔒 line «هذا المحتوى لحسابك فقط. نشره أو تصويره خارج المنصة ممنوع…» (5.6 s);
  «تخطّي» skips. Sound made with Web Audio (`IS.introSound`: soft pad + rising bell C–E–G–C + sparkle; `ish-intro-sound`='off' silences it).
  CSS at the end of css/mr.css; the animations carry `#main …!important` because touch screens switch off animations inside #main.
  On EVERY video (owner: «في كل فيديو»): lessons, course preview and «معاينة كورس» posts (`post-video`, course name from the card or page
  title), downloaded videos (offline.js, `info.paid` saved with new downloads) and the lecturer's preview in Studio.
- **Every page opens without internet** (owner, 22 Nov 2026: «Still the app doesn't work offline, some pages say no internet»; before, only
  pages opened online earlier, with every one of their reads saved, could open): (1) core.js `IS.warm()` — 9 s after opening (and when the
  internet returns), while the person is not touching the app, runs the reads of the main student pages once (WARM list; at most once an hour per
  speciality/section; not on data-saver) so db.js keeps them on the phone; (2) db.js `SAVE_RPC` now also keeps ish_profile_card, ish_followers,
  ish_presence, ish_team_seen, ish_space_people, ish_series_scores, ish_lesson; (3) db.js `offFallback`: offline with no saved answer, `DB.one`
  finds the row in any saved list of its table, a list read gives [] and a read-only rpc gives no data (`DB.offMiss` counts them); the router
  then prefers the page's last full saved copy, and shows the offline card only when nothing at all is there. Profile cards offline: own account
  from IS.ME, lecturers from a saved list (mr.js `pcard`). Test: scratchpad offt.js = the app in LIVE mode against a fake supabase (fakesb.js,
  data made in preview), online 30 s then offline, 21 pages: old version 2 of 21 open, new 21 of 21 with their content.
- **Offline notice and Google return (owner, 22 Nov 2026):** the offline bar is a small centred pill above the bottom bar (offline.js `bar`): «بدون
  إنترنت · المحفوظ في جهازك يعمل», «تنزيلاتي», ✕; it folds into a round sign after 6 s (tap = open), ✕ hides it until the connection changes; green
  «عاد الاتصال» for 3 s. After Google sends the student back, #main shows «جارٍ تسجيل الدخول…» at once; the 2-step check and the account re-read
  in route never wait more than 6 s. live.js: a failed live channel is removed once, outside its own callback (it looped until the stack
  overflowed). Test of the Google return with the real supabase-js and a fake server: scratchpad gret2.js / gret3.js (DLY = delay per call).
- **Help (AI) button docked at the edge (owner, 22 Nov 2026):** `#asfab` is a small tab stuck to the screen side (sign only); the first tap slides
  it out with «مساعدة» for 4 s (`.out`, assist.js `tap`), a tap while out opens the guide, otherwise it goes back. While the offline bar is open
  the tab rises above it.
- **Pictures offline (owner, 22 Nov 2026: "offline some pictures are not there"):** while online, 2 s after a page opens, offline.js loads the
  page's not-yet-loaded pictures one by one (≤ 40, not on data-saver) so the service worker keeps them; library cover addresses are kept 30 days
  and used offline even when old (the worker finds the picture by file path); a picture that fails is hidden (`img.img-x`) so the card's
  placeholder shows; the «يحتاج إنترنت» label sits on the feed cover (`.feed-image`), not over the card's buttons.
- **Profiles open faster (owner, 22 Nov 2026):** mr.js `profileReads` asks the card, posts and files together (they waited for each other), and
  touching a `#person/` link already starts them (`IS.prefetchPerson`, pointerdown); slow server test 3.4 s → 1.7 s (scratchpad tim5.js). Any page
  still opening after 120 ms shows a thin moving line at the top (`#main[aria-busy]::before`), so a tap always shows it was received.

## Speciality cards in the owner's picture (22 Nov 2026)
`#pick` (js/mr.js `specCards`, CSS `.sp2…` at the end of css/mr.css): the open speciality (Medicine) is a wide banner: its photo in a gold
ring overlapping a green pill with a gold frame, small laurels, and the name on a cream pill with its sign. The other specialities are cards
(2 × 2 on phones and upright tablets, 4 in a row on laptops): the photo in a gold ring between laurels, a gold «قريبًا» badge, a lock, the
name on a cream base. Photos `img/mr/spec-<id>.webp` (medicine, nursing, lab, pharmacy, dentistry) were cut from the owner's design picture.
Colours are written as the app's green hexes (#0d6b5c / #06463b) so palettes.py recolours them; checked green and maroon, no scroll at
390×844, 360×640, 820×1180, 1366×660, 1672×941. A locked card still says «هذا التخصص قريبًا»; the owner's own account opens all of them.

## Instant colour change (owner, 22 Nov 2026: "changes from settings are slow, like changing colours")
A colour used to swap the two stylesheets for whole coloured copies (pal-<c>.css + mr-pal-<c>.css, about 650 KB together): 3.6 s on a slow
connection the first time. Now `tools/ishrah/palvars.py` (run by palettes.py) writes `css/app.pv.css` and `css/mr.pv.css` (the styles once,
every colour that differs between the copies written as `var(--paN / --pmN, <green value>)`, a colour inside url(…) replaced as the whole
url) and `css/pv.css` (38 KB: `html[data-pal=<colour>]{…}` values). index.html loads those three and sets `html[data-pal]`; `IS.setPal` only
changes that attribute: nothing is downloaded (measured: 3,600 ms → under 1 ms, then the usual page redraw). palettes.py still writes the
old copies (the generator reads them; sw.js keeps its fallbacks). Checked by pixel comparison: 6 colours × 9 pages × phone and laptop are
identical to the old copies. After any change to css/app.css or css/mr.css run `python3 tools/ishrah/palettes.py` as before.

## A post opens at once (owner, 22 Nov 2026: "opening a post takes time")
`#post/<id>` waited for the comments, their likes and the lecturers list (two or three trips to the server) before showing anything. Now
the post (from the feed's copy, `IS.seedRow`) shows at once; if the comments are not there within 150 ms the comments box shows three dots
(`.pcm-wait`) and is filled when they arrive (`.cthreads[data-pcm]`, `threadHtml`). Measured with comments delayed 2.5 s: the post shows
after 0.18 s (was 2.5 s).

## No step-by-step waiting anywhere (owner, 22 Nov 2026: "look for any such delay in the app, I don't want to find them one by one")
- **Check for the whole app:** `node tools/ishrah/delays.js` (app served on :8820 with an empty config.js) opens about 70 pages with every
  database request delayed 400 ms and lists, slowest first, the time until each page shows and how many requests it made ONE AFTER ANOTHER
  (each adds a full trip on a slow network). `TWICE=1` measures second openings; `PF=0` without the fix below. Run it after adding a page.
- **Learned early reads** (`js/prefetch.js`, loaded last): remembers which reads (DB.q / DB.one) each kind of page made (lecturer/:0,
  post/:0, course/:0/…, control-students …; ids of the address written :0, :1, the account :me) and fires them all at once when a page of
  that kind opens again (any lecturer, any post); the page's own reads, one after another, then find the answer on its way (handed over once,
  copied; unused after 6 s dropped). Only reads; a read naming an id the address does not carry is not remembered. `ish-pf` in localStorage
  (150 kinds × 30 reads), removed at sign-out. Measured second openings: slowest page 4.0 s → 0.83 s, lecturer page 3.6 s → 0.8 s, account
  2.0 s → 0.8 s, lesson 1.6 s → 0.8 s, library / sales / event / file / control pages 1.2 s → 0.4–0.8 s.
- **First openings fixed in the code:** lecturer page (its reads and the newer design's reads start together: 3.6 s → 2.4 s in the preview copy,
  lower live where the profile card is one request), lesson page (lessons, enrolment, progress and the asked lesson start with the course:
  1.6 s → 0.8 s), post page (comments after the post, earlier today). New pages: start independent reads together (`Promise.all`, or start
  the promise before the first `await`), never one `await` after another when the second does not need the first.
- Pages that open once from the phone's saved copy (db.js, 20 Nov 2026) were already instant on a second visit of the SAME item; the early
  reads make OTHER items of the same kind fast too.

## Each book as its own app (owner, 22 Nov 2026) — details in PLAN-one-platform.md, stage 4
`/?app=<surgery|pediatrics|obstetrics>` makes index.html offer `apps/<book>.webmanifest` (own name and icon, start on `#book/<book>`);
install buttons on `#books` (`bk-install`, js/books.js); the SMRA side handle goes to the platform; main manifest `shortcuts`. Any change
to css/mr.css needs `python3 tools/ishrah/palettes.py` (the app loads the generated css/mr.pv.css).

## Reactions and downloads that "do nothing" (owner, 22 Nov 2026, a student in House Officer; urgent)
Checked in the preview: both work in every section (nothing in the database treats House Officer differently). Three causes removed:
- **Downloads needed an outside site:** before saving a book, offline.js fetched pdf.js from cdnjs.cloudflare.com and stopped with «تحقق
  من الاتصال» when that site did not answer (some networks). pdf.js 3.11.174 is now shipped in `ishrah/pdfjs/` (pdf.min.js,
  pdf.worker.min.js, from npm pdfjs-dist) and offline.js / library.js use `pdfjs/pdf.min.js` (the reader too).
- **A quietly expired sign-in:** pages keep showing from the saved copies while every save is refused. db.js `rpc0` now renews the session
  (`refreshSession`) and sends a refused request once more (`authErr`: 401, JWT, PGRST30x, request_sign_in); if it is still refused the
  reaction / download says «انتهت جلسة الدخول. سجّل الدخول مرة أخرى» and opens the sign-in.
- **Messages that hid the reason:** every download error said «تحقق من الاتصال». Now: sign-in ended, not available to your account, file
  not reachable on the server, reader could not load, no space, cancelled; a refused reaction shows the server's short reason in brackets.
If a student still reports it, ask for the exact message now shown.

## The database through our own address (owner, 22 Nov 2026: the student's message was «internet issue»)
Pages showed (from the phone's saved copies) but saves failed at the network level: the app reached the database directly at
`fglawgpusfbgkokpnoej.supabase.co`, served over HTTP/3 (QUIC), which some Sudanese networks break (the reason the app itself moved to
studentmasterreview.com with HTTP/3 off). Now:
- `functions/sb/[[path]].js` passes any request `/sb/<path>` on to the Pages secret SUPABASE_URL unchanged (method, headers, body, websocket)
  and marks its answers `x-sb-relay: 1`.
- js/db.js creates the Supabase client with `global.fetch = pfetch`: every request to the database address goes to `<site>/sb/…`; if the
  answer is not from the relay (missing function, relay failure, network error) it is sent to the direct address and the relay is left
  alone for 10 minutes. The client keeps the direct URL, so the saved sign-in key (`sb-fglawgpusfbgkokpnoej-auth-token`) is unchanged and
  nobody is signed out. Uploads (XHR), signed download addresses and covers (`window.ISH_RELAY`), and uploaded pictures shown through
  `IS.U` use the relay too; sw.js leaves `/sb/` to the network except storage pictures (cached by path under `https://media.smra…`).
  Live updates (Realtime websocket) still go direct; their 5 s check (`live_pulse` reads) goes through the relay.
- Tested: wrangler pages dev with a fake database (GET, POST body, headers, 404 passed through) and Chromium with the real supabase-js on an
  https address: all requests through `/sb/`; with the relay missing, the app switched to the direct address by itself.
- Cost note: each relayed request counts toward Cloudflare Functions requests (free plan 100,000 a day for the account); if the app grows past
  that, the Workers Paid plan ($5 a month, 10 million requests) removes the limit.
- **Library reader on phones (owner, 22 Nov 2026: "problem in opening and highlighting other books in the library"; screenshots: the whole
  page selected in pink, and «جارٍ فتح الكتاب…» with no sign of progress on a 5 KB/s line):** js/reader.js adds the PDF.js `endOfContent`
  block to each text layer (`.selecting` while the finger is down), so a selection stops near the finger instead of covering the page;
  canvas and page numbers are not selectable. Loading always shows what has arrived («35% · 2.1 MB», or «2.1 MB» when the size is unknown)
  and after 12 s a note that the line is slow and the book is kept on the phone after the first opening. Range pieces follow the
  connection (`chunk()`: 128 KB on 2G / data saver, 256 KB on 3G, 512 KB otherwise; was 1 MB, so the first page waited for megabytes).
- **Books up to 15 MB come in one request (owner, 23 Nov 2026: a 2 MB book stood at «25% · 0.5 MB», text hard to read):** reader.js
  `fetchWhole` downloads the whole file in one request with a progress line and bar («45% · 0.9 / 2.0 MB»), then opens it; pieces (range
  requests) are used only above 15 MB (`WHOLE`, or when the server says so). Each piece paid the slow trip to the server again. The whole
  file is kept on the phone at once from memory (library.js `onWhole` → offline.js `bookKeep(file, path, mime, blob)`), so the next opening
  needs no internet. Loading text is dark on the light reader background.
- Data Saver no longer stops a book that has just come down whole from being kept (owner, 23 Nov 2026: "it downloads every time I open"; offline.js bookKeep).
- **Reader pages never stay white; the page in view first (owner, 23 Nov 2026: blank page 7 at 150 %, slow opening):** reader.js draws one page at a time, the page nearest the middle of the screen first (`need`/`pump`), and after every drawing, scroll or zoom `sweep` draws any page on or near the screen that is blank or drawn at an older size (a page skipped while another drawing or a zoom ran was never asked again).
- **One Home, one Back (owner, 23 Nov 2026: "2 buttons for the home page, up and down … always a person should know how to go back"):** the bottom bar keeps the only Home («الرئيسية»). The top corner (mr.js htop) is a labelled pill «رجوع» / Back (`.mh-back`): it returns to the page the person came from inside the app (`STACK` of addresses this tab visited) or, when the page was opened directly, to the area's start (home, studio, control). On the section page itself it reads «الأقسام» / Sections and opens the section chooser. The old round home icon (`.mh-home`) is gone.
- Back with no earlier page on an area's first page (control or studio dashboard) goes to the platform home (owner, 23 Nov 2026: Back did nothing on the control panel).

## Study groups · 23 Nov 2026

- In Community, students and lecturers can create groups for the selected study section. Open groups appear in that section's directory. Private groups use revocable invitations. Joined groups show unread activity.
- Group chat supports text, replies, emoji reactions, polls, search, pinned messages, editing and deletion, image and PDF attachments, and voice notes on browsers with recording support. The active conversation checks for changes every five seconds. Group owners and admins can manage members and restrict posting to admins.
- Members can report a message. Group admins can review group reports, and authorized platform moderators see reported messages under Control → Community → Study group reports. Other private messages and files are restricted to members. Conversation data bypasses the app's offline caches.
- Migration `058_study_groups.sql` adds private tables, authenticated RPCs and membership-checked attachment storage. Cloudflare deployment applies the migration before releasing the interface. No calls or end-to-end encryption are included.

## Private groups and broadcast channels · 23 Nov 2026

- Space creation offers an interactive private group and a private broadcast channel. Subscribers read, react and vote, while channel owners and admins publish. Existing open groups became private, preserving members and conversation history.
- Space owners and admins manage their own space and its reports. Platform staff permissions do not grant access to the space, its reports, members or invitation notices. Reports about public Community posts still use the regular Control workflow.
- In Group info or Channel info, authorized admins can search by account name, add a member, send a recipient-bound invitation inside the app, or share the existing revocable link. Recipients see invitations in Notifications and the Groups & channels inbox. Admins can promote regular members. The owner can also demote admins and transfer ownership.
- Migration `059_private_groups_channels.sql` preserves the public RPC contract while putting the earlier implementation behind authenticated, private-space authorization.

## Conversation layout and Community Back · 24 Nov 2026

- Group conversations use compact bubbles, member profile photos with initials fallback, sender grouping and date dividers. Broadcast channels keep their own post layout and channel icon.
- The composer stays below the scrolling timeline with compact attachment, recording and send controls. Tap a quoted reply to jump to the original, swipe a message to reply or hold it to open actions on touch screens.
- Back from any group, channel, directory or invitation opens Community. Migration `060_study_chat_avatars.sql` returns sender photos only to members of the corresponding group.

## Group info and settings · 24 Nov 2026

- Group and channel info opens from the conversation header or its photo. It shows the profile and description, searchable members, member actions, and separate rows for settings, invitation links and reports.
- Owners and admins can upload, replace or remove a group photo. It appears in the directory, chat header and info sheet. Migration `061_study_group_settings.sql` uses a private bucket with membership-checked reads and admin-only changes. Group photos bypass the shared offline media cache.
- Discussion groups can restrict new messages to admins while members continue to read and react. The channel's existing publishing behavior is preserved.
- Verified repeatable SQL, member and outsider access, photo upload and removal, and the Arabic phone and English desktop group screens with a local database. The shared deployment applies migration 061 before publishing this interface.

- The Group info member list now shows each visible member's account photo with initials as the fallback. Migration `062_study_member_photos.sql` reuses the existing member-list permissions and keeps channel subscriber lists restricted. The member action button uses the ellipsis icon.

## Voice notes and Community Back · 24 Nov 2026

- Audio attachments now use the compact player in the conversation, with one-tap playback, a seek control and time. They use the existing private media links and load on playback. PDFs and images keep their existing attachment controls.
- Microphone recording shows a timer and separate stop and cancel actions. Stopping makes a preview available before sending. Players release media when removed from the conversation or draft.
- The header remembers real browser history entries. Back from study chats, invitations and group lists returns to Community. Back from Community skips the pages opened within it and returns to the previous page, or Home on a direct visit. The chat's own Back button follows the same behavior.
- Verified on an Arabic phone-sized Chromium preview with real MediaRecorder, a local database, a seekable audio fixture and the Community navigation paths. No database migration is needed.

## SMRA app icon · 24 Nov 2026

- The main PWA uses the gold SMRA crest from `img/mr/smra-mark.webp` on deep teal for Android, iOS, the browser favicon, and notification artwork. The Android manifest has separate standard and maskable icons so the crest fits launcher cutouts.
- The manifest and icon URLs are versioned. The app's install identity and the separately installable Master Review book icons stay the same.

## HO Assistant (owner, 26 Nov 2026: "an app for house officers: put the diagnosis and patient info, it gives drug options as lines, calculated doses, full prescription and additional management, by the local guidelines")
- Separate small app in `ishrah/ho/` (no build step, works offline with its own `ho/sw.js` scope /ho/, installable with `ho/manifest.webmanifest`,
  icons `ho/img/ho-192|512.png`). Inside SMRA: page `#ho` (js/hoapp.js: full screen like the books, host `#ho-host` with the SMRA handle, CSS shared with `#bk-host`; owner, 26 Nov 2026; «ثبّت … كتطبيق» on the HO home opens /ho/?install=1 in a new tab), a tile in Features and a card under
  the section title on the House Officer Home. The root sw.js leaves /ho/ alone.
- Data from the owner's guidelines only: `ho/src/notes/` = full transcription of the Kassala "Guideline of common pediatric cases 2024" (page
  numbers, doubtful print flagged) and the PCH drug table. `ho/js/drugs.js` (123 drugs: brands, class, forms with strengths, regimens: kg,
  kg/day, age/weight bands, fixed, mL/kg, IU, infusions; guideline bedside shortcut beside each, contraindications), `ho/js/dx.js` (78
  paediatric conditions: symptoms with weights for the symptom ranking, investigations, variants by setting/severity with treatment lines,
  fluid plan, admission, complications, differential, traps), `ho/js/engine.js` (`HO_E`: estimated weight (PCH), doses with rounding to
  0.5 mL / 0.1 mL + insulin-syringe units / ¼ tablet or "dissolve 1 tablet in N mL", allergy and condition warnings, Holliday–Segar and
  every guideline fluid plan, Arabic prescription lines), `ho/js/app.js` (screens: Home, Patient, Diagnosis from symptoms, Conditions,
  management sheet with tickable drug cards, Prescription (Arabic directions; copy/share/print), Order sheet, Drug book, 14 calculators,
  Emergency doses, Saved patients — all on the device only, keys `ho-*`).
- Where the guideline print and the usual dose differ the app says so (metronidazole syrup "200: wt/3 mL" = 13 mg/kg; the 7.5 mg/kg dose is
  used: owner confirmed 7.5 mg/kg on 26 Nov 2026; 200 mg/5 mL = wt/5 mL, 125 mg/5 mL = wt/3 mL). The owner will keep adding resources: record each
  source in `src`, prefer the local guideline and show a differing value beside it, and list every conflict for the owner to decide. Tube sizes are APLS formulas, marked as not from the local guideline.
- Tests: scratchpad val.js (every drug/regimen and symptom referenced by dx.js exists), eng.js (1,540 doses for 4 ages: no NaN/empty),
  hoshot.js (all screens at 390/1366, no errors, nothing wider than the screen). Medicine, surgery and obstetrics wait for their local guidelines.
- Look = SMRA (owner, 26 Nov 2026): green #0d6b5c → #06463b with gold edges, mint page, white floating header with the SMRA logo and an «HO Assistant»
  tag, patient strip, title pill between two lines, green-gold round buttons and tile icons, bottom bar with the current place in a green pill
  (block «SMRA look» at the end of ho/css/ho.css; fonts and logo come from /fonts and /img/mr and are cached by ho/sw.js).
- Redesign (owner, 27 Nov 2026: "extraordinary, organised, perfect"): main titles always English (`T`), everything else in the chosen
  language (`A`, Arabic by default, RTL). Top bar: back + HO home (SMRA home on the HO home), logo, look button (day / night / eye), Settings,
  profile (SMRA account from `ish-me`: name, picture, links to the platform). Settings page: language, look, app colour (`ho-pal`, six SMRA
  colours as CSS variables), text size (`ho-fs`), install as app, saved data, about. Patient page: patient name required, age picked in
  days / months / years (+ months), weight picked as kg + tenths, height in cm, duration value + unit, investigations by group (CBC,
  electrolytes and kidney, glucose and infection, liver, urine and stool, imaging, other) with abnormal values flagged and used in the
  calculators, the condition page («Patient results») and the order sheet. Conditions open on body-system tiles (`#conds/<sys>`), search
  across all. Any page that needs doses shows a small age-and-weight picker in place when the weight is missing (`quickPt`); with no
  age and no weight the dose cards show only the guideline rule. Drug cards: big dose, route / frequency / duration chips, the Arabic line
  for parents, calculation and notes folded.
- Simple plan (owner, 27 Nov 2026: "put age, weight, diagnosis and get the exact dose and drug and duration and frequency, not numbers and
  nonsense details"): the condition page shows only the chosen drugs as instructions (`planRow`: amount to give, route, how often, how long,
  the Arabic line for parents; mg only for injections); calculation, shortcut, preparation and notes sit behind ⓘ (`ACT.info`); other
  drugs and alternatives in one sheet (`ACT.alts`); fluids as one order line with the calculation folded; investigations, admission,
  traps, complications, differential and about folded at the end. Patient page = name, age, weight, diagnosis, setting, allergy (all but
  setting and allergy required); the rest under «More details (optional)».
- **The owner's design (27 Nov 2026, his picture; supersedes the SMRA green look above):** light blue-white page, white cards with soft
  shadows, navy blue `#0e3b72` as the main colour with teal accents (`data-pal=navy`, default; the other five SMRA colours stay in Settings),
  layout always left to right (Arabic details keep their own direction, aligned left). Top bar: ☰ side menu (`ACT.menu`, every place + back
  to SMRA) · SMRA logo with the «HO Assistant» pill between two teal lines · look button · profile picture. Home: greeting card with the
  stethoscope-and-clipboard art cut from his picture (`ho/img/hero-art.webp`; other colours show it in luminosity) · New patient / current
  patient card with a navy «Start →» · «Quick tools» 2 × 2 (Diagnose, Conditions, Drug book, Calculators) · red Emergency doses card · Recent
  chips · Saved / Dehydration / Settings. Inner pages: a title bar with a back button. Bottom bar: Home, Patient, Conditions, Drugs, Tools
  (current place in a navy pill). Sizes follow his picture (the Home fits one phone screen); two-tone icons (`ac` / `acf` parts in teal).
- **Order and no scrolling (owner, 27 Nov 2026: "misplaced buttons, cut text, no order"; "group drugs"; "I hate to scroll"):** Conditions =
  body systems as compact two-column cards; Drug book = 13 groups (`DGROUPS`: Antibiotics, Antimalarials & worms, Antivirals & antifungals,
  Pain & fever, Respiratory, Steroids & allergy, Heart, Seizures & CNS, Stomach & gut, Fluids & blood, Vitamins & minerals, Antivenoms,
  Eye & skin), each opening its drugs under class headings (`CLSN`); Calculators = three small tiles a row in four groups (`CGROUPS`).
  Patient form: age = one box (number + days/months/years), weight = one list (0.5–10 kg by 0.1, then 0.5, then 1), «Get the plan» right
  under the essentials (not floating). Top bar solid. Check after every layout change with scratchpad audit_ho.js (350, 360, 390, 412 px,
  text ×1–1.15, Arabic and English: off screen, cut text, misaligned fields, overlaps; screenshots in au/). The owner's phone is ≈ 350 px wide.
- **Home never scrolls (owner, 27 Nov 2026: "I prefer compact things rather than scrolling"):** app.js `fitHome` tightens the Home in steps
  (`body.fit1`–`fit4`: spacing; tool and emergency subtitles; greeting text and one-row bottom tiles; recent chips and patient actions)
  only while it would scroll, then shares the spare height between the sections (`--avail`, flex space-between). Checked with scratchpad
  fit.js at 350×640 … 412×900, tablet and laptop, with and without a patient, Arabic and English.
- **Compact pages (owner, 27 Nov 2026):** block «compact pages» at the end of ho/css/ho.css (14 px base, slim cards, fields, lists and
  buttons; page heights at 350 px fell 30–70 %); drug page doses are one line each (`.drow`: indication · amount · how · ⓘ); «More details»
  on the patient page starts folded. Diagnose = small pill buttons per body system (count of chosen findings) that open a sheet of
  symptoms to tick (`ACT.sxgrp`, `sxpick`); chosen findings and the likely diagnoses update under the buttons (`dxBody`, `dxRefresh`).
- **HO Guide as a book (owner, 27 Nov 2026):** the app is named «HO Guide» everywhere (manifest, top bar, menu); his cover picture is
  `img/books/ho.webp` (SMRA shelf) and `ho/img/cover.webp`; the app icon is the white coat with the HO badge from the cover. js/hoapp.js
  `IS.hoBook()` = a book card (`.bk-card.ho-book`) shown on the House Officer Home, first on the Master Review books shelf (My Library) and
  on `#books`. All book cards: cover beside the text, text next to the cover, a filled «Open» button (CSS at the end of css/mr.css).
- The app never names Kassala or PCH on screen (owner, 26 Nov 2026: say «local guidelines»); sources stay in the data (`src`) and ho/src/notes.
- Calculators (owner, 26 Nov 2026: "ugly"): list rows with what each gives; a header card with the formula, fields with the unit inside,
  one big green result, the rest in a table, notes as a tip card.
- ho/sw.js is network-first (3 s, then the saved copy), so a new version shows at once; bump `C` when the cached file list changes.
- **Library feed cards as in the owner's mockup (27 Nov 2026):** subject and type as pill chips with icons, the author, then the stars
  WITHOUT numbers (`.feed-stars`, tap to rate as before), «Open the book» and «Download» side by side, a line, and ONE bottom row:
  price chip | Like · Comment · Share · Report (`row._lay` → `IS.feedVoteBar` drops `.fv-rate` and puts the price first in `.fv-acts.fv-lay`).
  Series feed cards do the same (series.js `seriesStars`). The numeric score and count (`.gnum`, `.gcount`) are hidden in every star rating.
- **HO Guide card in the library-card style (27 Nov 2026, owner):** on the House Officer home the HO Guide is a feed card (hoapp.js
  `hoFeed`, class `feed-ho`): «تطبيق» chip, cover, title, summary, chips (Pediatrics · House Officer · Works offline), author SMRA,
  «افتح الدليل» + «ثبّت التطبيق» (/ho/?install=1#settings, new tab) side by side, then Free | Share. No likes, comments, stars or report:
  it is not a library file, so there is nothing to store them on. The `#books` page keeps the book-card style of the other books.
- **Library cards, second pass (owner's mockup, 27 Nov 2026: "no empty space, nice buttons, well-fitted cards"):** header = type chip …
  time | bookmark (`.fsave`, the favourite) · own ⋯ · pin · shield; body = big cover (31% of the card) beside title, summary, subject chips,
  author and stars; the two buttons (`.feed-wide-acts`: filled «Open the book ›» + outlined «Save offline», cloud icon) take the WHOLE card
  width under cover and text; a line; then Free (gift icon) | Like · Comment · Share · Report. The cards are containers: Share shows its
  label from 400 px of card, Comment drops its icon under 380, a paid card shows Comment as an icon under 350. Same shape for series cards
  and the HO Guide card. dlBtn compact label is now «حفظ دون إنترنت» / "Save offline". Stars still show without numbers.
- **HO Guide is a paid app (owner, 27 Nov 2026: "we will determine how the subscription later"):** its card shows «مدفوع» / "Paid"
  (ptag paid, no price). Nothing in the HO Guide is locked yet; add the subscription (price, plans, what stays free) when the owner decides.
- **No empty space beside the cover (owner, 27 Nov 2026: "how many times… not to leave empty space"):** in library and HO Guide cards the
  cover FLOATS and the text wraps around it, so chips, author and stars that are taller than the cover continue full width under it
  (`.feed-card-content{display:flow-root}`, buttons `clear:both`). Chips are smaller (26 px). The HO Guide's Share fills the rest of its
  bottom row. Series covers are narrower (88–128 px) to match their short text. Test at the owner's ~411 px with larger phone text (≈ 360 px).
- **Library and HO Guide cards, third pass (owner's picture, 27 Nov 2026):** a grid: the cover spans the text and the buttons and stretches
  to their height (`object-fit:cover`, top), so nothing beside it is empty; compact text (title 16.5 px, one-line subtitle, at most TWO chips,
  author, stars WITH score and count as in the picture: `.gnum`/`.gcount` shown in `.feed-stars`), «Open the book» + «Save offline» (Arabic
  «تنزيل» / «محفوظ») beside the cover; under 340 px of card the buttons go across the card under it. Header: Library | time … ⋯ pin shield
  (no bookmark, as in the picture). **HO Guide feedback:** it has a files row like the Master Review books (`IS.HO_FILE`,
  `supabase/066_ho_guide_feedback.sql`, applied by the Ishrah workflow), so its card has stars, Like, Comment, Share (link #ho) and Report
  after Paid; a link to #file/<HO_FILE> goes home. HO card: «طبيب الامتياز» chip, HO Guide, «House Officer Clinical Guide · SMRA», stars,
  the tools line, «Open the guide».
- **Cards, fourth pass (owner, 27 Nov 2026):** the author and the stars share one line (`.feed-author.fa-stars`, stars smaller, never
  wraps; a long author name is cut with …); header «Library | time» side by side. The HO card's stars and buttons are loaded again when the
  page comes from its saved copy (the copy already held the card, so `hoFeedback` was skipped and the live card had no buttons).
- **HO Guide on computers (owner, 28 Nov 2026: "the app in laptop is very bad, the screen is not filling the background"):** from 1024 px
  the bottom bar becomes a navy side menu (248 px: logo, the five sections, the rest of the ☰ menu as `.dk` items, «Back to SMRA» at the
  bottom; tighter under 760 px of height); the top bar loses its logo; pages use up to 1180 px; Home is a 12-column grid (greeting across,
  New patient beside Emergency doses, four tools, three shortcuts) and is not tightened by `fitHome` (phones only). Phones unchanged.
- **HO Guide record published; title and chip on one line; laptop always gets the new guide (owner, 28 Nov 2026):** the files row of 066 was
  put under review by the library triggers (status not 'published', so anon/students could not read it and the card had no buttons):
  `067_ho_guide_publish.sql` publishes it (same fix as 064). The HO card on the Library / books shelf (`.ho-book`) gets the same feedback
  bar as the other Master Review books (`hoFeedback` handles both). «HO Guide» and the «House Officer» chip share one line (`.ho-head`).
  The guide's frame opens `/ho/?v=<HOV>` and ho/index.html loads its files with `?v=19`; change HOV, the `?v=` numbers and ho/sw.js `C`
  together on every guide release, or a laptop that kept the old frame or files shows the old phone layout.
- Live checks from a session: the environment now allows studentmasterreview.com, the Supabase host and cdn.jsdelivr.net, so a Playwright
  run against the live site works (scratchpad live1.js: master book bars filled for a visitor).
- **No Arabic disease names in the HO Guide (owner, 28 Nov 2026):** condition lists show the English name only, and a condition page's
  subtitle is its body system (English); `c.ar` stays in dx.js only for searching in Arabic. Condition counts in Arabic use `nCase`
  (حالة واحدة · حالتان · 3–10 حالات · 11+ حالة). Guide version 20 (HOV, `?v=20`, ho/sw.js `ho-v20`).
- **Drug page answers for the patient (owner, 28 Nov 2026: "a 6-day-old with heart failure: can he take penicillin, which preparation, by
  mouth, 1 mL of which preparation, where is the local name"):** ho/js/app.js `drug()`: trade names as chips; a «For this patient» card
  (`forPatient`): ✓ part of the plan of his diagnosis / ! not part of it + the plan's drugs and «Open the plan»; for a newborn ✓ the newborn
  conditions that use it (`neoUses`) or a newborn rule, else ✕ «no newborn dose in the local guidelines, do not use the older-child dose» (+ link
  to Neonatal sepsis for antibiotics) and the dose rows say «No newborn dose»; routes and forms; allergy/age/condition stops (`E.checks`).
  Each dose row names its preparation («2 mL of Syrup 125 mg/5 mL (50 mg)») and the same dose in the other syrups; rows used for this patient
  come first in green («For this patient: Neonatal sepsis»), the rest dimmed under «Other uses» (`relRules`). Under 1 year the weakest syrup
  of the rule is chosen (`prefForm`, also in plans) so small volumes are accurate. Arabic days: يوم واحد · يومان · 3–10 أيام · يومًا. Guide v21.
- **Treatment plan page answers for the patient too (owner, 28 Nov 2026):** each drug row shows its other trade names (`.pr-tn`), the
  preparation the amount is measured from and the same dose in the other syrup (`fromForm`, `.pr-from`; under 1 year the weaker syrup,
  `prefForm`, also in the ⓘ sheet). A newborn on a children's plan (condition not in sys 'neo') gets a note at the top, and each drug with no
  newborn dose (`neoOK` false) is marked «child dose, no separate newborn dose: check with your senior». Guide v22.
- **Investigations are pick lists that drive diagnosis and plan (owner, 28 Nov 2026):** ho/js/app.js `FIND` = findings per test (urine
  general, stool general, chest X-ray, ultrasound, echocardiography): [id, English, Arabic, {condition: weight}, what to do, page]; chips on
  the Patient page (`ACT.fnd`, «Normal» clears the rest, stored `P.fnd[test]`; a text box keeps any other finding in `P.lab[test]`); chip
  labels are English in both languages. `labFacts` turns numbers (Hb, WBC, platelets, Na, K, RBG, CRP, urea/creatinine, malaria, bilirubin,
  ALT, albumin) into the same facts. Uses: «What the results suggest» under the results (`invSuggest`: ranked conditions + what to do);
  Diagnose adds the results to the symptom score (`INV`, 🧪 lines); the plan page «Your results» (`resCard`: chips, which support this
  diagnosis, «results point more to X» when another condition scores ≥ 3 and ≥ twice this one, what to do with links). Guide v23.
- Investigation findings open as a pop-up list (owner, 28 Nov 2026): each test is one button (`.fndb`, chosen findings as chips or «Choose
  the findings»); `ACT.fndopen` shows the tick list + «another finding» box, `ACT.fnddone` saves. Guide v24.
- **Every choice is a pop-up list (owner, 28 Nov 2026: "make every place to choose as a pop-up list"; "reduce writing"):** ho/js/app.js
  `pickify` (MutationObserver) turns every `<select>` into a `.pkb` button that opens its options in a pop-up (`#pk`, search box for lists
  over 14 items, numbers match from the start), sets the hidden select and fires `change`. Drug allergy and «Conditions that change
  treatment» are one button each with a tick list (`MULTI`, `ACT.mopen/mtgl/mdone`); the allergy list ends with «Other» that opens a box for
  the drug name (`P.allergyTxt`; the separate text box is gone). Diagnosis = a button with a searchable list by body system (`ACT.dxpick`,
  hidden `dxt` field). Segmented buttons (Setting, Sex, text size) stay as taps. Guide v25.
- Lab numbers are chosen too (owner, 28 Nov 2026: "CBC … as a pop-up list, and Other to write it"): each numeric lab is a button
  (`.pkb.labb`, value + unit + ↓/↑) opening a grid of values (`LRANGE` from/to/step; low blue, normal green, high red; normal range in the
  title), «Other value» box with Done, and «Clear the value»; `ACT.labpick/labset`, hidden `data-lab` input keeps readForm working. Guide v26.
- Conditions → Recent (owner, 28 Nov 2026: "looks unorganized"): the last 3 as list rows (system icon, name, system) in one card, not pills. Guide v27.
- Home «Recent» uses the same list rows as Conditions (2 rows; on short laptop screens no subtitle). Conditions page: the body systems are one
  button «Choose a body system, then the condition» → pop-up of systems (`ACT.syspick`) → the same pop-up shows that system's conditions with a
  back arrow (`ACT.sysopen`, `ACT.condgo`). The `conds/<sys>` page still works for links. Guide v28.
- Large phone text (owner, 28 Nov 2026: «Acute ton…» cut): names are never cut or broken mid-word; tool cards drop the arrow, then the icon, when narrow (container queries on .tool); recent rows wrap. Guide v29.

## SMRA Permanent Exam (owner, 28 Nov 2026): the team's "Permanent Easy" exam bank rebuilt as a new SMRA app
The old site (perminant-easy.vercel.app) is replaced by a new app `ishrah/exam/` in the SMRA design (opens inside the platform like the HO Guide;
own palette `ex-pal`, shared theme `ish-theme`, size `ex-fs`). **Source data:** 32 exam JSON files + resources (owner's zip), 4654 questions,
each {id, question, options ("A) .."), correctAnswer (0-based), explanation}. Images only referenced in resources.json by examId+qno.
- **Data pipeline** (scratchpad `build_exam.py`, `subj_dedup.py`): clean options (strip the "A) " prefix), **remove duplicates** (448 removed; a
  unique question keeps `exams:[...]` membership), **subject auto-tag** into MED/SURG/PAED/OBG/COMM/OTHER (owner: optional; ~688 still Other for
  the team to refine), flag broken questions (15: empty / one option / no answer). Output `exam-clean.json` → `ishrah/exam/js/data.js`
  (`window.EXAM`). **data.js is gitignored** (paid content; the public repo must not carry the questions in plaintext — production build will
  encrypt like the books' content.bin).
- **App** (`ishrah/exam/`, index.html + css/exam.css + js/app.js): Home (hero, mock-exam button, start tiles, progress), Exams (grouped Past
  papers / Pool / Sheets / Fageery), By subject, question runner (tutor reveal with the explanation, mark/flag, repeat badge for shared
  questions, images), Mock exam (random 200, timed), Progress (overall %, per-subject performance, weak areas, previous tests, streak),
  Settings (7 SMRA palettes, day/night/eye, text size, language). localStorage `ex-seen` (answers), `ex-mark`, `ex-tests`, `ex-streak`.
- **Pictures needed from the owner (7):** sheet8 Q102 (ECG), sheet7/8 Q45 (CT brain), fageery2016 Q8 (CSF table, optional). Received 4
  (perm27complete 93 tetanus, 94 pellagra, 98 koilonychia, 100 clubfoot) → `ishrah/exam/img/q/`.
- **To do next:** fix mistakes (medical fact-check of all questions, in batches, flagged for the team) and improve explanations; paid
  subscription via the shared system (new book id, encrypt data.js, lock); open inside the platform full-screen + installable; release.

## SMRA Permanent Exam in the House Officer place (owner, 28 Nov 2026)
Integrated exactly like the HO Guide (`ishrah/js/examapp.js`, mirrors hoapp.js): opens the `/exam/` app full-screen in a frame with the SMRA
handle (`#ex-host`, CSS shared with `#ho-host`/`#bk-host` in mr.css), from the House Officer home card, the books shelf and Features.
- **Cover:** the owner's poster → `ishrah/img/books/perm.webp` and `ishrah/exam/img/cover.webp`.
- **Card:** `examFeed()` (House Officer home, under the HO card) and `examBook()` (books/library grid) — same design as the HO Guide: cover, title
  «Permanent Exam» + «طبيب الامتياز» chip, subtitle, stars, tools line, «Open the bank», then Paid | Like · Comment · Share · Report.
- **Feedback:** its own files row `IS.EXAM_FILE` = 4c00d0f9-… (migration `supabase/068_exam_feedback.sql`, applied by the Ishrah workflow),
  like the books. Frame version `EXV` (`/exam/?v=`), bump with `exam/sw.js` C.
- **Data:** `exam/js/data.js` is gitignored (paid content), so on the live site the app shows a «being prepared» notice until the subscription
  + encryption are wired (next). Reviewed by screenshots meanwhile.

## SMRA Permanent Exam — paid subscription (owner, 28 Nov 2026)
The Permanent Exam bank (`exam/`, 4,206 questions) is sold through the platform's own paid-file flow (Bankak → receipt → Control → Payments),
reusing `ish_file_open` / `file_buys` — NOT the books' separate Supabase. One-time purchase (lifetime).
- The bank ships **encrypted**: `exam/js/data.enc` (AES-256-GCM, committed). The key is NOT in the repo — only in Supabase `exam_cfg.k`
  (migration `supabase/069_exam_access.sql`, RLS deny-all), read by `ish_exam_key()` when `ish_file_open(<exam file 4c00d0f9…>)` is true.
  `ish_exam_state()` gives price + pending (no key). 069 sets the exam file `price` (default 15,000) so `IS.ACT.buyfile` can sell it.
- Bridge: the exam frame posts `{exam:'key'}`; `js/examapp.js` answers `{exam:'state',key,price,pending,bankak}` (key only when allowed) and,
  on `{exam:'buy'}`, opens the platform buy sheet for the exam file. Locked devices get a **free 20-question preview** (`exam/js/data.sample.js`,
  committed) + a Subscribe button; after approval the frame fetches `data.enc` and decrypts in the browser (WebCrypto). Standalone stays locked.
- Build: `python3 exam/build/pipeline.py` (build/src private) → `node exam/build/encrypt.cjs` (needs `exam/build/exam.key`, gitignored) →
  commit `exam/js/data.enc` + `exam/js/data.sample.js`. `node exam/build/decrypt.cjs` recovers the plaintext from the key alone. The three build
  scripts + `patches.json` are force-tracked (root `build/` is gitignored). See `exam/BUILD.md`.
- **Owner turns it ON:** store the key once — `insert into exam_cfg (id,k) values (1,'<base64>') on conflict (id) do update set k=excluded.k;`
  (the key is sent privately, never committed). Until then every device shows the free preview. Owner/library accounts unlock without paying.
- **Permanent Exam subscription plans (owner, 28 Nov 2026: "as in the other books: 1 month 20,000 SDG, 3 months 50,000, 1 year 100,000, lifetime
  200,000"):** migration `070_exam_plans.sql`: `file_buys.plan` / `expires_at`; prices only in `ishrah_private.exam_plans()`; the purchase guard
  takes the price from the plan (exam file only; other library files stay one-time); approving sets the end date (a renewal starts where the running
  plan ends; lifetime and older exam purchases have none); `ish_file_open` needs an approved purchase that has not ended, so `ish_exam_key` stops
  after the end; `ish_exam_state` returns plans, plan, expires, ended, pending_plan. One waiting exam receipt per student. Exam file price shows 20,000.
  App: Subscribe opens `openPlans` in js/examapp.js (four plan cards, Bankak, name, phone, receipt → file_buys with plan; approved in Control →
  Library sales, which shows the plan and end date); closing that window in any way brings the exam screen back (`EXSHEET`, it used to leave an
  empty page). «التحقق من الاشتراك» always answers (signed out, under review, no subscription, ended, bank key not set up, offline) and shows the
  end date. Tested on a local Postgres (scratchpad pgt/t70.sql) and in the browser (scratchpad xp.js).
- **The exam key is not stored yet** (deploy log 28 Nov 2026: «permanent exam: key stored: false»): nobody, the owner included, can open the full
  bank until the owner runs the one `insert into exam_cfg …` line (Supabase SQL editor) that the other account's session holds (build/exam.key).
- CSS: the app loads generated `css/*.pv.css` — after editing `css/mr.css` or `css/app.css` run `python3 tools/ishrah/palettes.py`.
- **Permanent Exam header, profile and notifications (owner, 28 Nov 2026):** header = menu · SMRA logo (`exam/img/logo-smra.webp`, 480 px copy
  of img/mr/logo-smra.webp, in the exam's offline list) with «Permanent Exam» under it · look · bell (red count) · profile picture. Profile sheet:
  picture (tap to change), name, phone «تراه الإدارة فقط», email, subscription state with end date, Save, then rows: appearance/colour/language,
  notifications and sound, subscribe/renew, check subscription, progress. Saving posts `{exam:'profile', name, phone, photo}` to the platform
  (examapp.js `saveProfile`: profiles name/phone, photo to the media bucket). Notifications: the platform sends `{exam:'notes', list}` (House
  Officer section notices `cat='house'` + the student's own) on opening, from the bell and every 40 s while the exam is in front; the exam plays its
  own sound (the platform's cannot play behind the frame) unless switched off (`ex-snd-off`); seen up to `ex-nseen`; a tap opens the item in the
  platform (`{exam:'go'}`). Test page: scratchpad prev5/p.html + pf.js.
- **Question levels in the Permanent Exam (owner, 28 Nov 2026: easy / medium / hard — سهل، متوسط، صعب):** exam/js/app.js `level(q)` works out the
  level on the phone (the bank is encrypted, so it is not written into the data): 1 easy = short direct recall (definition, normal value, drug
  of choice), 2 medium = understanding / short case, 3 hard = a case of 28+ words asking diagnosis / next step / management, any case of 45+
  words, «EXCEPT / NOT» questions, calculations; picture questions are never easy. `q.d` in the data or `LV_FIX[g]` overrides it (hand
  corrections). Shown as a coloured pill on each question; the start sheet has All · Easy · Medium · Hard with counts (`LVSEL`, filters
  `buildSet`). Free sample: 3 easy, 10 medium, 7 hard.
- **New exam key (28 Nov 2026):** the first key stayed in the other account's session and never reached Supabase. The bank was rebuilt from the
  owner's source zip (perminant-easy-exams_2.zip → exam/build/src, gitignored; pipeline.py: 4,206 questions, 448 duplicates, as before) and
  locked with a NEW key (js/data.enc, data version DV '2'). The key reaches Supabase without anyone seeing it: tools/ishrah/exam_key_transport.py.
  The deploy derives an X25519 key from the ISHRAH_DB_URL secret and prints its public half («exam key transport public key: …»); the builder
  wraps the exam key for it (`wrap <pub> build/exam.key` → exam/build/key.wrap.json, force-added, safe in public); every deploy runs `store`
  (unwraps, writes exam_cfg 1, prints only a fingerprint). To change the key again: new build/exam.key, encrypt.cjs, wrap, commit data.enc + key.wrap.json.
  The old EXAM_KEY secret step is gone (an old key would no longer match data.enc).
- **Permanent Exam Home is full on tall phones (owner, 28 Nov 2026: «why down there is empty space»):** after Progress Assessment, «Practise by
  Level» (three tiles Easy · Medium · Hard with counts; a tap opens the start sheet for all questions with that level chosen, set kind `all`) and
  «Latest Papers» (the three newest `perm…` past papers). Full bank: 986 easy, 2,499 medium, 706 hard.
- **Permanent Exam Home on one screen (owner's picture, 28 Nov 2026: «this is how it is supposed to be, without scrolling»):** top band in the app
  colour (`--m-hero`) with a curved bottom: menu · divider · SMRA logo + white «Permanent Exam» · divider · bell · photo (the look button moved to
  Appearance: Day / Night / Eye comfort, `data-thm`). Home blocks are grouped (`.hmw > .hgp`), compact sizes in `--u` × `--hk`; `fitHome()` gives
  `.hmw` the free height (space-between spreads the groups on tall phones) and on short screens lowers `--hk` to ≥ 0.82 before scrolling. Level
  tiles = icon beside the text; papers have a document icon. Tested 360×640 … 430×932: no scroll, last row clear of the bottom bar.
- **Permanent Exam: Exams on one screen; weak areas (owner, 28 Nov 2026):** Exams = four group tabs (Past papers 14 · Pool 1 · Sheets 8 · Fageery 9,
  `ex-grp`) and compact tiles two to a row (short cleaned titles, thin progress line), fitted like Home (`.fitw`, fitHome counts #ph). Weak areas
  (Progress): a subject with 3+ answered questions and under 60 % right; each row starts practice of that subject; an empty state explains the rule.
- **Permanent Exam hero: two small circles (owner, 28 Nov 2026):** «Correct» = % of answers right; «Answered» = number answered, the circle filling
  over the whole bank (`miniRing`, `.hrings`); the single 50 % ring and the corner cross are gone.
- **Permanent Exam Progress on one screen (owner, 28 Nov 2026):** summary card (accuracy circle + Answered · Correct · Wrong · Day streak, questions
  not tried), six subject tiles two to a row (% · correct/answered, bar green ≥ 75 / amber ≥ 60 / red; tap = practise; the tiles take the spare
  height), one card switching Weak areas | Previous tests (top 3, `ex-prtab`). Fitted like Home (`.fitw.prw`).
- **Permanent Exam More on one screen (owner, 28 Nov 2026):** «Study» = six tiles two to a row (Mock exam highlighted, All exams, Subjects, Unused,
  Incorrect, Marked, with counts; they take the spare height) and «Account & App» = My profile · Notifications · Appearance & language · Subscription.
  Home, Exams, Progress and More all fit the phone without scrolling (`.fitw` + fitHome).
- **HO Guide made like the Permanent Exam (owner, 28 Nov 2026: «let us work on HO Guide and make it perfect like this»), step 1:** top band in the
  app colour (`--hero`) with a curved bottom: menu · divider · SMRA logo (own copy ho/img/logo-smra.webp, in the offline list) + white «HO Guide» ·
  divider · bell · photo (look stays in Settings). Notifications as in the exam: `{ho:'notes'}` ↔ js/hoapp.js `hoNotes` (House Officer notices
  + own, every 40 s while in front), own sound (`ho-snd-off`), seen `ho-nseen`. Next: Drug book, Calculators, Settings on one screen; fill the
  half-empty pages (Conditions, Emergency, Prescription, Order sheet, Saved).
- **HO Guide step 2 (28 Nov 2026):** Drug book (compact group tiles), Calculators (four tools a row) and Settings (two-column grid on phones:
  Language | Text size, Appearance, App colour as a row of circles, Install | Saved data, About) fit one screen; `fitPage()` (ho/js/app.js) scales
  the content of list pages (`FITP`, body[data-pg1]) down to ≥ 76 % on short phones, and the space under the page equals the bottom bar exactly.
  Tested 360×640, 390×740, 412×915: no page scrolls.
- **HO Guide step 3 (28 Nov 2026): the half-empty pages filled.** Conditions = body systems as a 4-a-row grid with counts on the page (`sysTiles`),
  Recent, Diagnose from symptoms; Prescription / Order sheet without a diagnosis = the same picker (recent, systems, diagnose) instead of an empty
  card (`noDx`); Emergency doses before age/weight = «On this page» chips of every emergency + Fatal mistakes (closed); Saved patients, empty = the
  current patient with Save, «How saving works» in 3 steps, privacy line. `fitPage()` now tries sizes 72–112 % and keeps the largest that does not
  scroll (tall phones get slightly larger text instead of an empty band). Tested 360×640, 390×740, 412×915: nothing scrolls.
- **HO Guide did not open (28 Nov 2026):** adding #ex-host to the full-screen frame rules (css/mr.css, commit e6309d3) dropped «[hidden]» / « .bk-fr» /
  « .bk-back» after #ho-host, so `#ho-host{display:none}` hid the guide always and its frame had no size. Fixed; when adding a host to those rules,
  write each selector in full.
- **Close button on pop-ups (owner, 28 Nov 2026):** every sheet in the HO Guide and the Permanent Exam has a small round ✕ (`.sh-x`, sticky, so it stays in view while a long list scrolls).
- **HO Guide condition page on one screen (owner, 28 Nov 2026):** sections are tabs (Treatment · Tests · Admit · Traps · More, with counts; `CTAB`,
  back to Treatment when another condition opens); one panel (`.cpanel`) takes exactly the room above the Prescription / Orders bar (`fitCond`) and
  scrolls inside itself when a section is long; the age & weight card is compact there. All 78 conditions checked at 390×740 and 360×640: the page
  never scrolls.
- **HO Guide drug page on one screen (owner, 28 Nov 2026):** group, trade names and «For this patient» on top; tabs Doses · Forms · Cautions (with
  the safety note) · Used in (`DTAB`, back to Doses for another drug); the same `.cpanel` + `fitCond`. All 123 drugs × every tab checked at
  360×640, 390×740, 412×915 and without a weight: the page never scrolls.
- **HO Guide: every page on one screen (owner, 28 Nov 2026: «work in all pages»):** long lists sit in a `.cpanel` that takes the room above the
  bottom bar / dock and scrolls inside itself: condition lists of a system, drug lists of a group, search results (Conditions, Drug book), Emergency
  doses with a weight (four figures stay on top), calculator pages, Prescription and Order sheet (paper in the panel, Copy / Print below). A page with
  a panel is not shrunk by fitPage; `fitCond` fits any panel; panels print in full. Scan of all 49 pages (+ 78 conditions, 123 drugs) at 360×640,
  390×740, 412×915: nothing scrolls (scratchpad hoall.js, cnd3.js, drg.js).
- **Permanent Exam question screen on one screen (28 Nov 2026):** the question card sits in `.qpanel` sized by `fitQ()` between the labels and the
  bottom buttons and scrolls inside itself (long stems, explanations); the top band is hidden while a test runs. Scan (scratchpad exall.js): Home,
  Exams, Subjects, Progress, More, 15 questions before and after answering, Result — nothing scrolls at 360×640, 390×740, 412×915.
- **Opening without waiting (owner, 29 Nov 2026: «why this delay in opening the SMRA app»):** core.js `quickStart()` opens at once from the
  saved account (`ish-me`, same user as the saved session) and lists (`ish-base`); the server's answer refreshes them in the background and the page
  redraws only if something changed (`quickSig`). Admin accounts waited a full round trip because the 2-step check (org.js MFA.state) called
  `listFactors` (server) inside the sign-in lock; it now reads the level and factors from the saved login, and asks the server only when a code
  is typed. Fake-server test, 3 s per reply: Home in 0.2 s for a student and an admin (was 3.2 s); Control still shows the 2-step screen.
- **Ratings (owner, 29 Nov 2026):** stars only everywhere (no score, no number of ratings, no grade word: .gnum/.gcount/.gtitle hidden, overriding
  the earlier «score beside the stars» rules), and a small «قيّم / Rate» pill (`data-rl`, «✓ قيّمت / ✓ Rated» once rated; «Your rating» beside the average stars confused the owner) on every star button.
- **My Library by section (owner, 29 Nov 2026):** the books shelf shows only the study space's own books (books.js `shelfForSection`): Medicine →
  Clinical = Surgery / Pediatric / Obstetrics Master Review; Medicine → House Officer = HO Guide + Permanent Exam (shelf titled «House Officer
  tools»); every other section and speciality has no shelf. Uploaded library files were already limited to the space (`IS.studyScope`).
- **Book cards shortened (owner, 29 Nov 2026: «the text is too much; Dr Arja, Dr Alabass; short and organised»):** authors «Dr. Arja · Dr. Alabass»;
  one row of small chips (`IS.bkChips`) instead of the access tags and the tools line (Master Review: Free preview · MCQs · Flashcards · Rapid
  Review; HO Guide: Doses · Plans · Fluids · Prescription, «Clinical guide · SMRA»; Permanent Exam: 4,206 MCQs · Explanations · Mock exam, «Medical
  Council bank · SMRA»); progress = thin bar + % + «46/727 pages · 3 MCQs», nothing before the first opening.
- **Book cards without empty rows (owner, 29 Nov 2026):** laid out by css/mr.css only («book cards laid out by the stylesheet only»): .bk-tx,
  .bk-feedback and .feed-votes are `display:contents`, so subject, title, authors, stars + Rate, chips, progress and «Open the book» sit beside the
  cover and Like · Comment · Share · Report are one icon row underneath. Do NOT move these elements with script: the live app redraws the feedback
  bar (a first try that moved them showed the stars twice and lost the open button). Older rules pin .library-rating to column 3 / row 1; overridden.
- **One card layout for the library (owner, 29 Nov 2026: «still bad empty spaces and distortion»; replaces the block above):** Master Review
  books (.bk-card), library files (.fcard.bcard) and series (.fcard.scard) share one grid, CSS only (css/mr.css «library cards, one layout»):
  columns cover | text | small tools; rows 1-5 = type/subject, title, author, tags or stars, chips or Free + stars; row 6 (`1fr`) takes the
  height the cover leaves and holds the counts at its foot; row 7 = progress + «Open the book» (books) or Open + Save offline + team tools
  (pin / manage, no longer on the cover); row 8 = Like · Comment · Share · Report as four equal buttons (icons on phones, labels from a
  430 px card); heart / collection buttons sit in column 3 of row 1. Wide cards (container ≥ 520 px) move row 7 up beside the cover. The
  wrappers (.bk-tx, .bk-feedback, .feed-votes, .fv-rate of books, .fb of files) are `display:contents`; never move these elements with
  script. Checked at 360 / 412 / 1366 px, Arabic and English, and after redrawing the feedback bars (heights unchanged).
- **Same tools on every book card (owner, 29 Nov 2026: «make the House Officer cards the same; all the books the same buttons: paid or free,
  pin, admin and edit»):** the three Master Review books, the HO Guide and the Permanent Exam (.bk-card) carry, like library files: a «Paid»
  tag before the stars (`IS.bkBar` = the feedback bar + `IS.bkPaid`), and at the top right 📌 pin (everyone, `IS.cardMenu`), ✏️ edit and 🛡️
  manage (team; `IS.bkTools`, ✏️ = `bk-edit` → the team edit form of the book's files row, two-step code first when needed; `IS.bkSyncTools`
  keeps ✏️ in step with the account and after a pin). The card shows its row's title, authors line and description (`IS.bkApply`), so an edit
  changes what students see; migration 071_book_cards.sql stored the short authors lines. The House Officer home shows the HO Guide and the
  Permanent Exam as these same book cards in one box `.ho-cards` (two columns from 900 px; a pinned card moves only inside it); the older
  feed-style cards (hoFeed / examFeed) are no longer drawn and are removed from saved copies of the page.

- **Book chips fill their line (owner, 29 Nov 2026: «smaller; on one line or ordered in two lines; no empty spaces»):** chips are 10 px;
  books.js `fitChips` measures each card's chips (ResizeObserver): all on one line when they fit (`.bk-chips.one`), otherwise two even rows
  (`.two`, an odd last chip takes the whole row); every chip stretches so no line ends with a gap. The like / comment / share / report row
  shares its width among the buttons present (a visitor has no Report button, so no empty slot).

## Medicine only (owner, 3 Dec 2026: «we are working only on medicine; the first page of the specialities I don't want for now, that will be in the future»)
- `IS.ONE_SPEC = 'medicine'` (js/core.js, top of the state): every device is in Medicine (`IS.SPEC`, `IS.setSpec` always give it), `#pick`,
  `#specialties` and `#specialties-old` open `#pick-section` (the address is rewritten), `#spec/<other>` shows Medicine. Nothing links to the
  speciality page: the top-bar chip is hidden on the section page, the More sheet has no «تخصصك» box, the SMRA brand goes to `#home`, the
  section page's back goes to `#home`, Settings shows «قسمك» with only the Section pill, the start guide says «اختر قسمك وكورسك».
  **To bring the specialities back:** set `IS.ONE_SPEC = ''`; the `#pick` page (js/mr.js) and its locks are unchanged.

## Install pop-up in every app (owner, 3 Dec 2026, from a shop site's «تثبيت التطبيق» card: «I want it in my app: the main app, the Master Review books, the House Officer guide and the Permanent Exam app»)
- One file `js/instpop.js`, loaded by index.html (stamped), `ho/index.html` and `exam/index.html` (`../js/instpop.js?v=N`: bump N by hand
  when the file changes; both service workers save it). It finds its app from the address: `/` = SMRA, `/?app=<book>` = that book,
  `/ho/` = HO Guide, `/exam/` = Permanent Exam (table `APPS`: name, icon, colour, install address).
- A card at the bottom (above a bottom bar; bottom corner on computers): icon, «تثبيت التطبيق», «ثبّت … على هاتفك للوصول السريع بملء
  الشاشة», «تثبيت الآن», «لاحقًا», ✕. «تثبيت الآن» = the browser's own install window (`beforeinstallprompt`: Android Chrome, Chrome/Edge on
  computers; the page keeps the event, so Chrome's own small bar no longer shows), Safari steps on an iPhone, «افتح في Chrome» (intent) in an
  Android in-app browser. Shown 5 s after opening in a browser tab only (never in the installed app or inside a frame), and only when no
  welcome, sheet or dialog is on the screen (it steps aside while one opens). «لاحقًا» / ✕ = not again for 3 days (`ipop-later-<id>`), once
  per visit (`ipop-seen-<id>`), installed = never again (`ipop-done-<id>`, also set when that app runs installed: the four apps share one
  localStorage because they share the address).
- Inside SMRA, staying 6 s on `#ho`, `#exam` or `#book/<book>` offers that one as its own app; «تثبيت الآن» opens its address with
  `?install=1` in a new tab, where its own card shows at once (books.js «ثبّت» buttons also go to `/?app=<book>&install=1`; HO no longer opens
  its own install sheet for ?install=1 when the pop-up is there). Without the browser's install event (already installed, or not possible) an
  Android/computer page shows no card, except with ?install=1 (then the ⋮ steps).
- Tested in Chromium with iPhone / Android / computer user agents (scratchpad ipop_test.js): welcome first, then the card; steps on iPhone;
  a simulated install event opens the window and records «installed»; HO / Exam / book pages show their own card; English in English.

## Posts like Facebook (owner, 3 Dec 2026: «I want also a feature in the app to be able to make a post like Facebook»)
- `js/fbpost.js` + `css/fbpost.css`. A «بماذا تفكر يا د. …؟» bar (`IS.fbBar`) under the Home feed toolbar and at the top of Community
  (with «🖼️ صورة · ❓ سؤال · ➕ المزيد»); `#community/new/post` also opens the composer.
- Composer `#fbc` (full screen on phones, a dialog on computers): picture + name + «🌐 <section>», large text (22 px while short), up to 10
  pictures (each ≤ 1600 px JPEG, uploaded one by one with «الصور 2/4»), 8 coloured backgrounds for a short text without pictures (g1–g8),
  a YouTube / Drive link. Saves `post_kind 'post'` with `images[]`, `bg`, `preview_image` = first picture (older screens, profile tiles).
- Card `IS.fbCard` (the feed uses it for every plain post): picture · name · time · 🌐 section · own/team buttons, text (big when short,
  «عرض المزيد» after 6 lines, links clickable) or the coloured box, Facebook picture grid (1 / 2 / 3 / 4 / 5+ with «+N»), then the usual
  reactions · comments · share (no stars on a person's post). The post page uses `IS.fbBody`. Pictures open full screen (`#fbv`, swipe).
- Database `supabase/072_fb_posts.sql` (listed in .github/workflows/ishrah.yml as `fb_posts`, applied before the deploy on the live branch):
  `posts.images text[]` (≤ 10, https only), `posts.bg` (g1–g8), trigger `ish_guard_post_media` clears both on other kinds of post and drops
  a background when there are pictures or more than 200 characters. Tested on a local Postgres (twice-run, bad colour, bad address, 11 pictures).

## Whole-app check (owner, 3 Dec 2026: «scan for SMRA app and see any bugs or error or text issue or organize issue»)
117 screens opened in a Chromium preview as a visitor and as the owner (phone Arabic, phone English, computer Arabic): every screen was
checked for script errors, failed files, sideways scrolling, text past the edge, broken pictures, raw code shown as text and Arabic left in
English mode. Fixed:
- Lessons, course descriptions and lecturer bios: each paragraph and list takes the direction of its own words (`IS.clean` adds
  `dir="auto"` to p / ul / ol / li / h2 / h3 / blockquote / div; `.rich` boxes are `dir="auto"`), so an English lesson no longer puts the full
  stop at the start of the line.
- Certificate page of an unfinished course showed «<bdi>0</bdi> / <bdi>2</bdi>»: `IS.empty` escapes its text, so it now says «الدروس المكتملة: 0 من 2» / "Lessons completed: 0 of 2".
- One digit style: dates and times now use the same digits as the counts (`ar-SD-u-nu-latn`, `ar-u-nu-latn`, Exam / HO `ar-EG-u-nu-latn`);
  month and day names stay Arabic («السبت، 5 ديسمبر»).
- English mode: the owner's picture banners have their Arabic title painted in, so English shows the drawn banner with the English title
  (js/banners.js; «Clinical» keeps its picture).
- Permanent Exam on computers: the newer phone-bar rules had turned the side menu into a squeezed row; a rule at the end of exam.css makes
  it a column again. The exam no longer asks for `js/data.js` on the live site (only on localhost).
- HO Guide / Permanent Exam tab titles no longer read «HO Guide · HO Guide» on Home. The welcome screen also closes with Escape.
- The old name «اشرح لي / Ishrah Li» was still in the English lecturer card, the phone-notification fallback title (sw.js, functions/api/push.js),
  the authenticator label, the page description and the install description: now SMRA / أكاديمية السودان للمراجعة الطبية.
- Stray screenshots and two Python installer files were removed from ishrah/; the deploy step no longer publishes CLAUDE.md, the plans,
  supabase/ and the exam build tools (they stay in the repository).

## Second whole-app check (owner, 4 Dec 2026: «Look if there is any other bugs»)
Every button was tapped once on each screen (visitor and owner, Arabic and English; HO Guide and Permanent Exam on their own: 715 and 194
taps), links to things that do not exist (deleted course, old post, unknown page) were opened, night mode was read for low contrast, and
every screen was opened at 320 px (small phone) and 820×1180 (tablet). Fixed:
- Copy buttons (share link, copy text, copy a study-group message) failed silently and threw an error when the browser refused the clipboard
  (an app inside another app, an old browser, no permission): `IS.copyText(t)` tries the clipboard, then the old copy command, and
  `IS.copyOrShow(t, done, label)` shows the text in a box to copy by hand when both fail. A cancelled share no longer copies.
- A not-found page (deleted course, old link) no longer shows the team's edit buttons for the missing item (the page gets class `nf`;
  `IS.onRoute` in manage.js stops there).
- Night mode: text that was dark on dark (course "what you get" list, small lines under questions and lessons, community space counts,
  contact lines, the empty state of the reports, numbers on the banners, the selected tab and step, tags) now uses the night text colours
  (#cfe3dd main, #a9c4bd muted; block at the end of css/mr.css, then `python3 tools/ishrah/palettes.py`).
- Small phones (320 px): the lecturer guide's step cards and lists asked for at least 280–300 px and ran 5–10 px past the screen edge. Every
  `repeat(auto-fill|auto-fit, minmax(Npx, …))` of 230 px or more in css/app.css is now `minmax(min(Npx,100%), …)`, so a card never asks for
  more than its box. Write new grids that way.

## Medicine Master Review on the shelf (owner, 9 Dec 2026: «put it with the other books in the living and also in SMRA»)
- Fourth Master Review book: `IS.BOOKS` id `medicine` (js/books.js, prefix `mrr`, files row `1392693e-4143-425b-a659-ad1de0eeb63b` from
  supabase/073_medicine_book.sql), cover `img/books/medicine.webp`, install file `apps/medicine.webmanifest` + `img/apps/medicine-*.png`,
  manifest shortcut, instpop entry. Its card lists only what the book has (`chips`: free preview, Rapid Review, OSCE) until flashcards and
  questions are written.
- Medicine has no deployment of its own: SMRA serves its build from `bk/medicine/` (functions/books `LOCAL`), at /books/medicine/ like the
  other books. Update it from the Medicine project: build, then `tools/to_smra.sh <this checkout>` and release SMRA as usual.
- Subscription: the shared book system (book 'med', codes MMR-, migration 028 in tools/supabase/migrations on main); first topic of each chapter free.

## Permanent Exam redesign and the books' subscription system (owner, 12 Dec 2026)
Owner: «where do these subscriptions go, I didn't see them in the Master Review control app; no option to adjust the request; the receipt is
forced; the plans are not like the other books; by subject says no questions; making an exam and the questions area look bad; scan and make it
perfect; a Sudan exam look», then his picture (navy and gold: Sudan flag and Khartoum on the Nile, the Meroe pyramids, SMRA logo with
«Permanent Exam», side menu with the Sudan map; Home on one screen), «the free app must have 50 questions for free», «some free exams too».
- **Design** (`exam/css/exam.css` rewritten, `exam/js/app.js` rewritten): header art cut from his picture (`exam/img/sd/h3-l.webp` flag +
  skyline, `h3-r.webp` pyramids, bell/avatar painted out), side menu ≥ 900 px (cream pill for the current place, `map3.webp` at its foot,
  always on the LEFT, also in Arabic), phones: bottom bar Home · Exams · Subjects · Progress · More. Home = free-version card (subscribed: the
  mock exam card) · results card (accuracy ring, answered, right, wrong, day streak, not tried) · six subject cards with their pictures
  (`s-<subject>.webp`, alpha fade baked on one side) · overall progress bar. Sizes inside Home are em-based and `fit()` scales them (`--hk`
  0.75–1.16) so Home never scrolls (360×640 may scroll a few px). Arabic is right-to-left now (`html[dir]`); questions, options and
  explanations stay left-to-right (English). Class `.fl` = arrow icons mirrored in Arabic: never use it for anything else.
- **Pages:** Exams (mock card, group tabs, paper tiles with «مجاني» / «للمشتركين»), Subjects, **exam builder** `#build/<kind>/<id>` (mode,
  questions all/unused/mistakes/favourites, level, number, order; sticky Start bar; settings in `ex-bset`, mock `ex-bsetm`; an empty set shows
  a clear message, never «لا توجد أسئلة»), **question screen** (top bar, progress line, question map sheet, favourite, highlighter, keyboard
  A–E / Enter / arrows), result with **review answers / mistakes only** (`ex-last`), Progress (by subject · weak areas · my tests), Favourites,
  More, Subscription `#sub`, Payment `#pay`. Settings sheet: look, text size, language (the colour choice is gone).
- **Free version:** `tools/ishrah/exam_key_transport.py sample` (deploy) writes `exam/js/data.sample.js` = 50 questions spread over the
  subjects + whole free papers (first paper ≤ 120 questions of each group, at most 2) with `exams` and `free`; locked papers open `#sub`.
- **Subscription = the books' shared system, book `pex`** (Supabase kgdmjeffeq…, public key in app.js): `obs_request_submit` (plan month = 3
  months / year / life, receipt optional), `obs_request_update` / `obs_request_cancel` while it waits, `obs_request_status` + `obs_check` on
  opening, on return, every 45 s while waiting and every 10 min; approval in the Master Review admin (book filter «Permanent Exam») opens the
  bank by itself; the key is kept in `ex-k` (offline) and dropped when `obs_check` says none / off / expired. «أضف جهازًا آخر» (`obs_pair_new`)
  and «مشترك على جهاز آخر؟» (`obs_pair_use`, or a name + phone device request). Device id `ex-sdev` (32 hex). Bankak 4674587 سعاد عبدالكريم.
  Plans (owner, 12 Dec 2026, the same in every app): 1 month 15,000 (`m1`) · 3 months 30,000 (`month`) · annual 50,000 · lifetime
  100,000 SDG (PLANS in app.js, `exam_plans` in obstetrics site_static/licence-config.js; obstetrics migration 031 adds `m1`; the Medicine book
  bk/medicine/index.html carries the same four). A key given by the SMRA
  platform to an SMRA buyer (`{exam:'state'}`) still opens the bank. The database side is obstetrics-master-review migration 030 (adds 'pex'
  to the book lists, prefix PEX-) and `exam_key_transport.py store-books` (puts the exam key in `obs_book_keys` at every deploy).
- Tests (scratchpad style): serve `ishrah/` on a port, route `exam/js/data.sample.js` to a fake sample and the Supabase host to a mock; scan
  every page at 390×844, 360×640, 820×1180, 1180×820, 1366×768, 1440×900 for text cut off or past the screen edge; run the subscription
  journey (request → pending → edit → cancel → approval opens → expired locks → link number) with a test data.enc made with a random key.

## 17 Dec 2026 (owner)
- **Upload form:** the cover hint no longer overlaps «مصدر المحتوى» (app.css `.fimg` collided with the field label class: `.fl.fimg` override in mr.css);
  the source field label is «رابط المصدر أو تفاصيل الإذن» (the creator's name is already asked above).
- **Files over 50 MB for the team:** regular users keep 50 MB; team members with `ish_do('library','add')` upload up to 2 GB. `DB.upload('library', f)`
  sends a file over 50 MB to `DB.bigUpload`: `functions/api/lib.js` `?big=start|part|done|abort` (R2 multipart, 16 MB pieces, signed with the
  existing HMAC), then a few-byte stand-in is written at the same path in Supabase `library` (service key), so `files.path`, the storage read rule
  and signing work as before and GET serves the real bytes from R2. Not yet tried against the live R2 (try one large file first).
- **Admin pages:** every control/studio page uses the new frame (`IS.pageFrame`), also `control-ticket` (restyled: subject card, bubbles, reply card)
  and the two-step code page (`IS.mfaGate`, framed as 'mfa' with no bottom bar: centred card, emblem, six code boxes `.otp6`, sign out). The old
  glass shell and side bar no longer show in the admin. Header button «لوحة التحكم» (`.mh-dash`; «لوحة الاستوديو» in the studio) beside Back and options.
- **Clinical library in parts** (js/library.js `PARTS`): tiles All · Internal Medicine · Pediatrics · Obstetrics & Gynaecology · Surgery · Series ·
  Other clinical subjects (only when it has files); «All» shows each part under its own heading (three cards, «عرض الكل»). A series shows only under Series.
- Local tests: the local copy talks to the REAL Supabase (fglawgpusfbgkokpnoej is allowed); block it in Playwright (`p.route(/supabase/, r => r.abort())`)
  to use the practice store.
- **Library shelves (owner, 19 Dec 2026, his picture; replaces the group tabs of 7cbd8ec9):** the Clinical library (js/library.js
  `shelfView`) = a wide «Series» panel (the four Master Review books on one wooden shelf with «4 books», each other series as one cover with
  «N parts») and a 2 × 2 grid of subject panels Medicine · Pediatrics · Obstetrics & Gynaecology · Surgery (Other only when it has books):
  navy title band with an English name, «Show all» (the part's full cards, with «Whole library» to come back), covers on a shelf
  (css/mr.css "Library shelves"). Group names are English only; it is «Series», never «Series and groups». Master Review books show in the
  Series panel AND in their subject's panel. Dr. Maiada's Medicine cases default to Medicine (`DEF_LAYOUT`). **Arrange library** (team with
  settings edit): each book gets a part chooser and ↑ / ↓; saved in `settings.lib_layout` ({key: {p, o}}, key = file id, 's:' + series id or
  'mr:' + book id). Searches hide empty panels.
- **A series is one book on the shelf (owner, 19 Dec 2026):** in the Series panel every series (Master Review, Case Files, any uploaded
  series) stands as ONE cover with its count; tapping it opens that series' books on a shelf under the row (`T.ser`, `serBook`, `.lsh-open`;
  tapping again or × closes; a file series also links to its series page). Master Review uses the owner's cover `img/books/master-review.webp`.
- **No source link in library uploads (owner, 19 Dec 2026: «رابط المصدر، remove this part»):** the upload and edit forms no longer have
  «رابط المصدر أو تفاصيل الإذن» (js/sell.js; `rights_source` is sent as null). Content origin, the rights tick and «paid = own work only» stay.
  `075_no_source_field.sql` takes the "source required" check out of the upload guard and the two revision functions by rewriting their
  current definitions in place (tested on a local Postgres: 3 functions changed, running it again changes nothing).
- **Faster library uploads (owner, 19 Dec 2026: «a 20 MB file takes a long time»):** every library file over 1 MB now goes through the nearest
  Cloudflare server into R2 (`DB.bigUpload`, functions/api/lib.js `?big=`): 5 MB pieces (16 MB over 200 MB), three at a time, each piece retried
  up to 5 times on its own, progress per piece. Anyone signed in may upload up to 50 MB this way, the team up to 2 GB (403 for others over 50 MB).
  If the function is not there (501/404) the old single upload to Supabase is used. A PDF is read for pages and cover while it uploads.
  Tested with a stand-in server (21 MB → 5 pieces, a failing piece retried).
- **Choose the place while uploading (owner, 19 Dec 2026):** Clinical upload forms (one file and a group) have «مكانه في المكتبة» with English
  pills Medicine · Pediatrics · Obstetrics & Gynaecology · Surgery · (Series for a group, the default) · Other (`IS.libShelfField`). A subject
  choice puts that subject first (`IS.applyShelf`; `partOf` now takes the file's FIRST subject among the four), so it lands there for everyone;
  for the team the choice is also saved in `settings.lib_layout` (`IS.placeShelf`).
