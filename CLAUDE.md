# Portfolio site — Marco Giuseppe Caruso

Personal portfolio for Marco Caruso (GitHub: MarkNuar), Game Developer & Software Engineer
at Milestone SRL (Milan). Replaces the old Google Sites portfolio:
https://sites.google.com/view/marcogiuseppecaruso/home

## Decisions (already agreed)

- **Generator:** Astro, static output only (no server code).
- **Hosting:** GitHub Pages from the repo `MarkNuar/MarkNuar.github.io` → served at
  `https://marknuar.github.io/` (root path, no base path).
- **Deploy:** GitHub Actions workflow on push to `main` (official `withastro/action` +
  `actions/deploy-pages`). Pages source must be set to "GitHub Actions" in repo settings.
- **Custom domain:** later. When added: DNS record + Pages settings + update `site` in
  `astro.config.mjs` (+ `public/CNAME` if needed). Keep everything root-relative so the move is trivial.
- **Analytics:** GoatCounter (hosted, free, cookieless, no GDPR banner needed).
  Only aggregate traffic is wanted (visits over time, pages, referrers) — no per-person tracking,
  no cookies, no Google Analytics. Snippet goes in the base layout `<head>`:
  `<script data-goatcounter="https://marknuar.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>`
  GoatCounter site code: `marknuar` (dashboard: https://marknuar.goatcounter.com).
- **Video:** embed/link YouTube; never commit large video files.

## Design

- Minimalistic, Material Design look, similar in spirit to the old Google Sites page.
- Single home page, top to bottom:
  1. **Hero:** name "Marco Caruso" + "Game Developer", centered on a plain black banner
     (temporary, until Marco picks a new image). Height `clamp(240px, 46.5vh, 465px)`.
     The previous sunrise image (`src/assets/hero.jpg`) was removed in PR #7 and can be restored from
     git history. To bring an image back: put it in `src/assets/`, re-add the `<Image class="hero__bg">`
     in `index.astro` (plus `ogImage` for the social preview), and restore the name's `text-shadow`.
     The `.hero::after` gradient overlay is still in `global.css`.
     **Collapsing header:** on scroll the hero shrinks into a 56px sticky bar with just the name.
     `position: sticky` with a negative `top`; the name/subtitle/shadow use CSS scroll-driven
     animations (`animation-timeline: scroll(root)`, range 0 → hero height − bar height), which run on
     the compositor and stay in sync with scrolling. `--hero-dy` (how far the name travels) is pure
     CSS from `--hero-h`, so viewport-height changes need no JS (Telegram's in-app browser grows its
     panel after load). The inline script at the bottom of `index.astro` only measures the
     width-dependent `--hero-name-k` / `--hero-scale` (load, font load, width changes); for browsers
     without scroll-driven animations it also sets `--p` (0→1) on scroll as a fallback.
     **Black cap:** the header box extends `--cap-h` (100vh) ABOVE its visible part (`padding-top`
     + negative `margin-top`, sticky `top` and `height` include it; `::after` overlay and toggle are
     offset by it). Normally above the page and never seen; fills the area behind see-through in-app
     browser toolbars (Telegram). It must be part of the header's own box — a separate absolutely
     positioned element above it (tried in PR #13) was not drawn by iOS WebKit.
     **iOS only (PR #15, "ios-pin" block in `global.css`):** WebKit also doesn't draw the part of a
     *stuck sticky* element above the visible area, so on iOS/iPadOS (`@supports
     (-webkit-touch-callout: none)`) the header is NOT sticky: it stays in normal flow and a
     scroll-driven `translate` (`hero-pin`, range `hero-h − bar-h` → `--pin-end`) cancels the scroll
     once collapsed. `--pin-end` = max scroll, measured in `index.astro` (resize/load/ResizeObserver);
     the mapping stays exact even if it's off. Other browsers keep native `position: sticky`.
     **Safari top area / canvas colour (PR #18):** Safari fills its status-bar area and overscroll
     with the page canvas colour (the `html` background). `:root` background = `--hero-bg` (black) in
     the top half of the page, `--md-surface` when `html.canvas-bottom` (toggled in `BaseLayout.astro`
     once scrolled past half the page); `<body>` paints the visible page background, so the page
     itself is unaffected. `theme-color` is `#000000`.
     That alone did NOT fix Safari: iOS 26 Safari fills its status-bar area with the colour of a solid
     bar fixed to the top edge, else shows a frosted blur (white in light mode). Since the header
     isn't sticky on iOS, PR #19 adds `.top-edge` (iOS only): a 6px `position: fixed` strip at the top,
     above the header. Don't remove it or make it non-fixed. Its colour is a PLAIN
     `background-color: var(--hero-cap)` (PR #26) — not animated: iOS WebKit keeps colours an
     animation resolved from var() at load, so the earlier scroll-driven colour animation kept the
     old theme's colour after toggling. On toggle the strip element is also replaced (fresh fixed
     bar for Safari to sample) and the page scrolls 1px and back instantly.
     **Dark mode header (PR #20):** one solid colour `#0b0f0f` for the whole header (`--hero-bg` =
     `--hero-cap`, overlays transparent) — the collapsed-bar colour — so Safari's status-bar area,
     extended from `.top-edge`, always matches the bar. `theme-color` follows the active theme via
     `window.__setThemeColor` in `BaseLayout.astro` (#000000 light, #0b0f0f dark).
     iOS Safari: with a fixed bar at the top edge (`.top-edge`), it colours its top area with
     `theme-color` if present — read ONLY at page load, later changes/replacements ignored (#20–#23)
     — otherwise with the fixed bar's own colour. PR #25 (replaces the reload-on-toggle of #24): on
     iOS/iPadOS NO `theme-color` meta is set at all, so Safari follows `.top-edge`, whose colour
     changes with the theme instantly; after a theme change the page scrolls 1px and back so Safari
     re-samples.
     **Desktop Safari (macOS 26+):** ignores `theme-color` and left its toolbar see-through over the
     scrolling page; it tints from a fixed bar at the top edge, so `.top-edge` is shown there too
     (`html.safari-desktop`, set by the head script from the UA). After the page is clicked or
     scrolled, it LOCKS the sampled colour until reload: a changed strip colour was ignored, and a
     replaced (clone) or hidden strip made the toolbar see-through again (body background-color as
     fallback didn't help). There is no direct way to set the toolbar colour. Marco's choice: the
     strip follows the theme like the header (a fixed `#0b0f0f` strip showed as a grey line in light
     mode), nothing else happens on theme change, so the toolbar keeps the load-time theme's colour
     until the next load. (Rejected: reload on toggle; no strip.)
     Other browsers: the head script inserts ONE `theme-color` for the active site theme
     and `__setThemeColor` replaces it on toggle. `<noscript>` keeps a media-based pair.
     Animate only transform/opacity here — no box-shadow, height or font-size changes.
     **Exception, the subtitle fade:** it animates the text `color` alpha, not opacity.
     Desktop Safari runs scroll-driven transform/opacity animations on its scrolling thread; if the
     mouse moves while scrolling, the main thread overwrites them with stale values (reproduced in
     Safari 27 with real input: any mouse movement, even with `pointer-events: none` on the page).
     An opacity left stale kept "GAME DEVELOPER" faintly visible under the collapsed bar; a colour
     animation is main-thread only and always ends right. The same Safari behaviour makes the name
     jitter slightly while the mouse moves — not fixable from the page (tried: no `will-change`,
     constant keyframes, JS-driven `--p`, removing scroll/gesture listeners, system cursor; and in
     the toggle PR, desktop-Safari-only: a scroll-animated registered `@property --p` driving the
     static transforms — still jittered; `animation-composition: add` on the name — jittered more).
     Also tried and rejected by Marco: making the name `position: sticky` (scrolls up with the
     page and pins in the bar halfway through the collapse) — it removes the jitter but changes
     the motion. Keep the gliding name; don't reintroduce the sticky name unless he asks.
     The theme toggle (`src/components/ThemeToggle.astro`, 40px, top-right) is sized to fit inside the
     bar and lives INSIDE the sticky header, not `position: fixed`: mobile Safari's top-bar color
     extension painted over a fixed button during overscroll at the top. It is itself
     `position: sticky; top: 8px` inside the header (header children share one grid cell; the toggle
     sits top-right), so it stays 8px from the viewport top. Native sticky is moved by Safari's
     scrolling thread and doesn't jitter; the earlier scroll-driven `translate` did when the mouse
     moved (same Safari behaviour as above). iOS (ios-pin block) keeps the absolute position + scroll-driven
     `translate` (`hero-toggle-follow`), since a sticky toggle in the translated header would get the
     scroll twice; there it needs `grid-area: auto` (PR #35), else `.hero > *`'s grid area becomes its
     containing block and the offset starts below the cap, pushing it 100vh down. `transform` is
     left for hover.
  2. **Short description:** "Hi, I am Marco, Game Developer & Computer Science Engineer."
     followed by section heading "A collection of my works".
  3. **Projects:** stacked vertically, one card per project (image, title, description, link buttons).
     Side-by-side card layout (> 720px): the picture is scaled to its column's width (`height: auto`)
     and centered vertically on a dark background — never give `.card__media` a fixed aspect ratio
     there, or it overflows into the text on narrow/landscape screens. ≤ 720px: stacked, 16:9 cover.
  4. **Contact:** email, GitHub, LinkedIn, plus a "Launch" easter-egg button
     (`src/components/LaunchButton.astro`): turns into a small pixel spaceship (original sprite,
     11×7 grid in the component) that flies across the screen (fixed position, rotates to its
     heading, 520 px/s), bounces off the viewport edges and bursts into pixels after 5 bounces; then
     the button comes back. Reduced-motion users get only the pixel burst.
     PR #22: the ship can be shot down early — a mouse click / finger tap within 45px (mouse) or 72px
     (touch/pen) of its centre destroys it with a bigger burst. Handled by a capture-phase
     `pointerdown` listener (the following click is swallowed so nothing under the ship is clicked;
     presses elsewhere pass through). `.ship` has a padded hover area with the green hand cursor.
     (Tried and reverted, PR #27/#28: a hit splitting the ship into two. Marco prefers the single
     ship that explodes when hit — don't reintroduce splitting unless he asks.)
- Responsive, accessible (alt text, contrast), light page weight. Self-host fonts or use system fonts.
- **Zoom disabled on mobile (Marco's request):** viewport meta `maximum-scale=1, user-scalable=no`,
  `touch-action: pan-x pan-y` on `html` (no pinch/double-tap zoom, scrolling still works), and a
  `gesturestart/change/end` preventDefault in `BaseLayout.astro` for iOS Safari, which ignores the
  meta tag. Apple may still allow zoom in some cases (accessibility); that can't be fully blocked.
- Projects should be data-driven (e.g. a content collection or a `projects.ts` array) so adding one
  is a single entry.

## Content

### Projects (in this order)

1. **Hot Wheels™ Infinite Rush, Milestone** — Marco's professional work at Milestone (added at his
   request, Dec 2026). Description: "Worked as Gameplay and Graphics programmer for Hot Wheels™
   Infinite Rush game at Milestone." Tags: Gameplay, GFX, Unreal, Perforce.
   - No source code. Links: game page https://milestone.it/games/hot-wheels-infinite-rush/ and
     Milestone https://milestone.it
2. **G-Ravity** — Software based on procedural content generation for teaching the theory of
   universal gravitation.
   - Source: https://github.com/MarkNuar/Unity_G-ravity
   - Gameplays (YouTube playlist): https://youtube.com/playlist?list=PL1bT7e4oorYMuQiCv6lTGJrjyUJdeYIom
3. **Greedy Goblins** — An online multiplayer game made with Unreal Engine, using client-server
   prediction and reconciliation.
   - Source: https://github.com/MarkNuar/UE4_GreedyGoblins
   - Trailer: https://youtu.be/t3vYdjqVHCY
4. **Hell's Chicken** — A 2.5D platform game made with Unity, set in a hellish world.
   - Source: https://github.com/MarkNuar/Unity_HellsChicken
   - Trailer: https://youtu.be/7PXGnfp35ew
5. **Arkanoid** — A recreation of the classic retro game, made with JavaScript and the GLSL
   shading language.
   - Source: https://github.com/MarkNuar/WebGL_Arkanoid
   - No image on the old site → use a screenshot if provided, else a styled placeholder.

### Contact

- Email: marco.caruso98@gmail.com
- GitHub: https://github.com/MarkNuar
- LinkedIn: https://www.linkedin.com/in/marknuar
- (Twitter @marknuar exists on the old site — NOT included unless Marco asks.)

## Project structure

- `src/data/projects.ts` — projects + contact data (add a project = add one entry + its image)
- `src/pages/index.astro` — the single page
- `src/layouts/BaseLayout.astro` — `<head>`, meta/OG tags, GoatCounter script
- `src/components/Icon.astro` — inline SVG icons
- `src/components/ThemeToggle.astro` — theme toggle button (behavior script in `BaseLayout.astro`)
- `src/components/LaunchButton.astro` — spaceship easter egg in the Contact section
- `src/styles/global.css` — Material-inspired theme (accent teal `#1f6f6a`); light + dark via CSS
  variables on `:root[data-theme]`. Theme toggle lives in `BaseLayout.astro` (OS preference by default,
  choice saved in `localStorage`, inline head script prevents a flash of the wrong theme)
- `public/cursors/` — green custom cursors (`arrow.svg` default, `pointer.svg` on links/buttons),
  applied in `global.css` with system cursors as fallback
- `.github/workflows/deploy.yml` — build + deploy to Pages on push to `main`
- Local dev: Node >= 22.23.4, `npm install`, `npm run dev` → http://localhost:4321

## Git workflow

- Linear history on `main`: every change goes through a PR on its own branch (e.g. `site/<topic>`),
  merged with **squash merge** (one commit per PR, titled with the PR number). No merge commits.
- Keep `main` linear when pulling: `git config pull.rebase true`.
- If `main` moves while a branch is open: `git rebase main`, then `git push --force-with-lease`.
- Rewrite only your own feature branches. Never force-push `main`.
- GitHub repo settings to match: only "Allow squash merging" enabled (message = PR title and
  description), "Automatically delete head branches" on.

## Exclusions (important)

- Hot Wheels™ Infinite Rush is included only as the project card above; nothing else about Milestone work.
- Do NOT include work experience or education — that lives in the CV.

## Assets

Images go in `src/assets/` (optimized by Astro's `<Image>`). Use lowercase extensions (`.jpg`, `.png`):
- (no hero image at the moment — the banner is plain black; there is no social preview image either)
- `hot-wheels-infinite-rush.*`, `g-ravity.*`, `greedy-goblins.*`, `hells-chicken.*` — project thumbnails
- `arkanoid.*` — optional
The images are supplied by Marco (they could not be downloaded automatically from Google Sites).

## Open items

- [x] Marco creates the empty public repo `MarkNuar.github.io`
- [x] Marco provides the GoatCounter site code
- [x] Marco provides the images
- [x] Initial site built (Astro 7, data in `src/data/projects.ts`, styles in `src/styles/global.css`)
- [x] Set Pages source to "GitHub Actions" after the first push
- [x] Dark mode with toggle
- [ ] Later: custom domain
