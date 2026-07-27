# Grande Burrito Sign & Sheet System

- **Status:** emerging
- **Contract:** Design System Contract 1.0.0
- **Canonical contract:** <https://raw.githubusercontent.com/petebot/portfolio26/main/DESIGN_SYSTEM_CONTRACT.md>
- **Adopted:** 2026-07-22 from the owner-supplied `codex/design-system-contract` branch
- **Specimen:** `/system` in development and automated browser-test builds; intentionally unavailable in production

This system translates Grande Burrito's photographed storefront sign and compact printed menus into
a useful digital experience. The sign-derived mark and colors are provisional until the business
provides original artwork or approves the reconstruction.

## Principles

1. **The sign is the anchor, not wallpaper.** Use the sign's bold ink, warm field, and condensed
   lettering to establish identity, then let food, hours, and actions remain easy to read.
2. **Operational facts come first.** Open/closed status, menu, phone, and directions must stay clear
   when imagery, CMS content, or the live content service is unavailable.
3. **Borrow the menu's rhythm, improve its scan.** Strong serif headings and paper-like sections
   preserve the handmade menu character while spacing, hierarchy, and labels improve accessibility.
4. **Build resilience into the default.** Keyboard focus, reduced motion, long content, narrow
   screens, stale content, and missing optional content are system states rather than cleanup work.

## Foundations and tokens

The source of truth is `apps/web/src/lib/design/tokens.css`. It uses three layers:

- **Primitive:** sampled sign ink and tan plus a small paper-and-ink extension palette. Raw color
  values live only here.
- **Semantic:** purpose-based roles for text, surfaces, borders, notices, focus, typography, spacing,
  widths, target size, shape, elevation, motion, and layers. Product UI consumes this layer.
- **Component:** `--brand-mark-*` roles isolate the sign reconstruction's exact treatment.

### Color

The observed sign pair is violet-black `#17141c` on warm tan `#a6855f`, measured at approximately
5.33:1 contrast. Paper surfaces extend the palette without introducing a competing brand color. The
Google Maps attribution gray is isolated as a provider-mandated semantic text role rather than
treated as a brand color. There is one light theme; forced-colors behavior is supported for focus,
but dark mode is not part of the current business need.

### Typography

- **Brand:** supplied outlined `GRANDE` letter geometry is used by `BrandMark`; self-hosted Anton is
  retained for supporting identity specimens. See `apps/web/static/brand/README.md`.
- **Display:** Georgia with Times New Roman fallback for food-led headings.
- **Body:** system sans-serif stack for operational copy and controls.
- Semantic size and line-height tokens cover small text, body, lead, headings, and display type.

### Spacing and layout

The eight-step spacing scale runs from `0.25rem` to `4rem`, with a fluid section interval. The public
sheet is capped at `76rem`; reading text is capped at `60–68ch`. Content determines layout changes,
with the primary two-column composition introduced at `48rem`. Narrow layouts remain the default.

### Shape, elevation, focus, motion, and layers

Borders are either a quiet hairline or a two-pixel sign-ink rule. Small and medium radii soften
operational panels; pill radii are reserved for actions and compact labels. The sheet uses one quiet
shadow, while isolated food imagery uses a stronger object shadow. Focus is a three-pixel ink ring
with a paper gap. Interface motion uses 120ms and 180ms
durations with a standard easing curve. The public hero uses direct, scrubbed scroll progress to
morph the provisional wordmark from compact to tall while CSS sticky positioning controls its
release. Reduced motion removes the sticky scene and keeps the compact mark. Layer tokens reserve
base, sticky, and overlay levels. Interactive targets use a minimum `2.75rem` (44 CSS px).

## Inventory

### Primitives

Native headings, text, links, lists, surfaces, rules, and focus treatment are styled by global and
route-level compositions. A generalized component is not created until it has more than one credible
use and a stable API.

### Components

- `BrandMark`: responsive SVG reconstruction using matching compact and tall outlined paths; optional
  scroll-linked morph; accessible image label; static reduced-motion state; provisional artwork
  status.
- `Announcement`: bottom-toast information or urgent notice, optional action, scheduled visibility,
  accessible dismissal, and a responsive stacked state on narrow containers. Dismissal lasts for
  the current page visit; scheduled content remains eligible to appear again after a reload.
- `ContentFreshness`: live-service fallback status; absent when content is live.
- `HoursStatus`: open/closed, opening-soon and closing-soon states, next transition, today's hours,
  and exception note; announces updates. “Opening soon” begins 60 minutes before opening and
  “Closing soon” begins 30 minutes before closing.
- `GoogleRating`: optional, no-store Google Maps rating enrichment with loading, live, and
  unavailable states; retains a direct Maps link when live data fails; includes provider-required
  attribution in the same visually separated container.
- `MenuItem`: optional decorative emoji, fixed/market pricing, availability, dietary, heat,
  seasonality, and sold-out states. Emoji precede the visible name but remain hidden from assistive
  technology so the item name supplies the accessible text without repetition.
- `MenuSection`: category composition and empty-category tolerance.
- `VisitActions`: menu, call, directions, and optional ordering actions with keyboard-visible states.
- `WeeklyHours`: seven-day definition list with closed and overnight interval states; marks the
  restaurant-local current day, uses exception-aware hours for that row, and adds a textual live
  status when the current day has service hours.

### Patterns

- **Decision panel:** current hours + visit actions + freshness makes “can I go now?” answerable in
  one region.
- **Menu sheet:** centered menu heading, category blocks, item rules, prices, and compact labels echo
  the printed sheet without copying its crowded line lengths.
- **Continuity state:** a saved content snapshot preserves menu and hours when Sanity is unavailable,
  while `ContentFreshness` explains the condition.
- **External enrichment:** Google Maps social proof loads independently from the cacheable public
  page; its failure never replaces or blocks restaurant-controlled operational facts.
- **Brand reveal:** the landing composition holds the burrito and compact wordmark in a sticky scene,
  stretches the letters behind the food as the page advances, then releases the completed tall mark
  into document flow. The burrito remains foreground content throughout.

### Feature UI

The public hero, story, visit block, footer, privacy and terms documents, error screen, and `/system`
catalog are feature-level compositions. They use system tokens and components but are not
generalized prematurely.

## Accessibility and resilience

The target is WCAG 2.2 AA. Global rules provide visible focus, text-size adjustment, reduced motion,
and forced-colors focus behavior. Information does not rely on color alone, actions meet the 44px
target, and native semantic elements preserve keyboard and assistive-technology behavior.

Known gaps to close in T043:

- Complete the recorded axe, keyboard-only, 200% text zoom, and reduced-motion audit.
- Confirm the sign reconstruction and sampled colors against original brand files or written business
  approval. Until then the mark remains provisional and is not presented as official artwork.
- Dark mode is intentionally omitted; the restaurant's paper-and-sign identity is a light system.

## Specimen and validation

Run the web app with `pnpm --filter @grande/web dev`, then open `/system`. The route contains tokens,
type, controls, component states, the decision pattern, menu content, notices, and failure/fallback
states. It returns 404 in production unless the explicit browser-test environment is active.

```sh
pnpm check:design-system
pnpm test:a11y
pnpm test:visual
pnpm check
pnpm test
pnpm build
```

The weekly contract-version workflow compares this adopted version with the canonical source and
fails visibly when review is required; it never replaces the local contract.

## Decisions and change history

### 2026-07-26 — Deterministic WebKit hydration

- Replaced runtime-dependent combined date/time punctuation in `ContentFreshness` with an explicit
  phrase assembled from locale parts, preserving the same readable Eastern timestamp in Node,
  Chromium, and WebKit.
- Removed the Svelte hydration recovery that could race the sticky GSAP hero and intermittently leave
  Orion’s WebKit compositor showing only the body background.
- Kept the full animated hero in supported motion environments; no user-agent detection or reduced
  browser experience was introduced.
- Added a dedicated WebKit browser project that verifies the stale-content state, repeated hydration,
  visible hero and menu, and absence of hydration-mismatch warnings.
- No tokens, component APIs, content hierarchy, or `/system` states changed.

### 2026-07-26 — Dismissible bottom announcement toast

- Moved public announcements from the document flow into a bottom-safe-area toast stack so notices
  remain available without interrupting the menu’s reading sequence.
- Added a clearly named native dismiss button with the shared focus treatment and 44px minimum target.
- Kept dismissal scoped to the current page visit; reloads intentionally restore active operational
  notices, and future scheduled announcements can still appear at their configured time.
- Reused the overlay layer, paper surfaces, spacing, border, radius, shadow, focus, and motion tokens;
  no new foundation tokens were introduced.
- Retained the inline `/system` specimen and added automated positioning, target-size, dismissal,
  scheduling, mobile, desktop, and visual coverage.

### 2026-07-26 — Current-day weekly hours state

- Highlighted the restaurant-local current day with both a structural marker and visible “Today”
  text, so the emphasis does not depend on color.
- Reused the timezone- and exception-aware hours resolver for the weekly row and the main status
  card, including automatic browser refreshes at operational transitions.
- Added “Opening soon” for the 60 minutes before opening and “Closing soon” for the 30 minutes before
  close; exact opening and closing instants continue to use inclusive-open, exclusive-close rules.
- Used existing semantic color, spacing, border, radius, and typography tokens; no new foundation
  tokens were introduced.
- Added the live current-day state to `/system` and automated unit, transition, and visual coverage.

### 2026-07-24 — Sign-derived G favicon

- Replaced the framework placeholder favicon with a standalone browser icon derived from the exact
  compact `G` path used by `BrandMark`.
- Centered the ink-colored letter on the warm sign field so the small icon retains the storefront
  mark's established contrast and character.
- Repeated the two provisional sampled color values inside the standalone SVG because browser icons
  cannot consume application CSS tokens; no new palette values or system components were added.
- Kept the favicon provisional pending original artwork or written business approval. The `/system`
  specimen is unchanged because the favicon appears in browser chrome rather than the page UI.

### 2026-07-24 — Optional Google Maps rating enrichment

- Added a clearly attributed `GoogleRating` card for the public rating, review count, and direct
  reviews link while keeping Sanity as the authority for hours, phone, address, and menu content.
- Loaded Google Maps content through a server-only, no-store endpoint so the API key is not exposed
  and the cacheable primary page remains independent from third-party availability.
- Added a provider-mandated attribution text token, loading/live/unavailable states, and the
  component's representative live state to `/system`.
- Added public privacy and terms pages linked from the footer to document the optional provider and
  its policies.
- Kept the integration disabled unless both Google Places environment values are present; partial
  configuration and provider failures degrade to the existing restaurant experience.

### 2026-07-23 — Scroll-linked Grande reveal

- Replaced the live-text sign reconstruction with the supplied compact and tall outlined SVG paths.
- Refreshed both endpoint path sets from the revised user-supplied SVGs so matching path points drive
  the scroll morph.
- Added an optional `BrandMark` morph driven by scroll progress and kept sticky/release behavior in
  page layout CSS.
- Layered the burrito over the wordmark so `GRANDE` becomes more grande behind the food, then releases
  with the page at the scene boundary.
- Lifted the hero composition and made the burrito scale against available viewport height so its
  full silhouette and bottom shadow remain visible instead of being deliberately cropped.
- On tall desktop viewports, positioned the wordmark in the upper field and enlarged the burrito
  upward from its fixed shadow edge to strengthen the layered overlap without reintroducing a crop.
- Replaced bottom-anchored wordmark offsets with a top anchor and viewport-height cap, preventing
  tall-phone drift and short-laptop clipping; narrow screens now lift the burrito fluidly with their
  available height.
- Kept the supplied artwork provisional pending written business approval.
- Added a reduced-motion composition with no sticky behavior or morphing.
- Verified desktop start, intermediate morph, final path geometry, release behavior, and reduced
  motion. Mobile visual behavior remains unverified in the integrated browser.

### 2026-07-23 — Structured menu emoji

- Added one optional, picker-managed emoji to menu items and placed it before the centered item name.
- Kept the item name as the semantic heading and marked emoji decorative to avoid repetitive screen
  reader announcements.
- Reused existing spacing and typography tokens; no new system foundations or primitives were needed.
- Added the emoji state to the `/system` menu specimen.

### 2026-07-22 — Contract 1.0.0 adopted

- Added the portable contract, agent guidance, this project record, and the development-only specimen.
- Promoted photographed colors into primitives and moved product CSS to semantic roles.
- Kept the sign reconstruction provisional under the project's brand-provenance rules.
- Chose a guarded in-app route over Storybook because one SvelteKit consumer does not justify another
  runtime or component packaging layer.

## Portfolio evidence

Preserve the following for the case study:

- `docs/brand-inventory.md` and the supplied sign/menu references for source-to-system reasoning.
- `apps/web/src/lib/design/tokens.css` and `/system` screenshots for foundation evidence.
- `BrandMark`, `MenuItem`, and `HoursStatus` states for representative components.
- The decision panel and stale-content state for product-specific composition and resilience.
- Visual baselines at mobile and desktop sizes for responsive-system evidence.
- This history entry as an example of a design decision propagating through tokens, components,
  feature screens, documentation, and tests.

Portfolio handoff summary:

```json
{
  "name": "Grande Burrito Sign & Sheet System",
  "status": "emerging",
  "contractVersion": "1.0.0",
  "summary": "A sign-led, menu-sheet-inspired system that keeps restaurant decisions clear and resilient.",
  "principles": [
    {
      "name": "The sign is the anchor, not wallpaper",
      "description": "Brand cues establish identity without competing with operational information."
    },
    {
      "name": "Operational facts come first",
      "description": "Hours, menu, phone, and directions remain useful through degraded states."
    },
    {
      "name": "Borrow the menu's rhythm, improve its scan",
      "description": "Printed-menu character is translated into accessible digital hierarchy."
    },
    {
      "name": "Build resilience into the default",
      "description": "Accessibility, responsive content, and service failure are first-class states."
    }
  ],
  "specimenUrl": null
}
```
