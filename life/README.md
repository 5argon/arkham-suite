# arkham.life (`@5argon/arkham-life`)

A local, browser-based tool for recording your _Arkham Horror: The Card Game_ history — campaigns, decks, achievements, and card/investigator usage — and turning it into a customizable **profile**.

There are no accounts and no backend for your data: everything lives in your own browser. The app itself is a static client served from Cloudflare.

---

## Core terminology

These are the words used consistently across the UI and the code.

### Database

The **Database** is your entire local data file. It is stored in the browser's **IndexedDB** and holds everything:

- the **Campaign Archive** (all recorded campaigns),
- your **players** and **play groups**,
- your **profile widget settings** (layout + scope).

The Database is _not_ just your campaigns — it is the whole document. In code it is the `DatabaseDocument` (`src/lib/database/document.ts`), held in memory by the reactive `databaseStore` (`src/lib/database/database.svelte.ts`).

IndexedDB is only the working copy: the browser can evict it without warning (clearing site data, private browsing, disk pressure). The user's durable copy is the **`.ahlifedb`** file they **save** (never called a "backup" in the UI) with the File menu or on Manage Database; the header counts changes since the last save (`save-status.svelte.ts`).

### Campaign Archive

The **Campaign Archive** is the set of recorded campaigns inside the Database (route `/archive`; `CampaignRecord[]`). Each campaign holds its metadata, participants, decks, and recorded log entries.

### Players, You, Other Players, Play Group, Guest

Every person is identified by a stable **UID** (`XXX-XXX-XXX`).

- **You** — the Database owner (`doc.owner`).
- **Other Players** — additional players you manage and record on behalf of (`doc.players`). You and your Other Players make up your **roster**.
- **Play Group** — a named bundle of players with its own combined profile (`doc.playGroups`).
- **Guest** — someone who isn't in your roster, frozen into a campaign as a baked snapshot (name + portrait + UID). Guests are derived, not stored as a flag: the same shared campaign yields a different guest set in each person's Database. A roster member always shows live (renaming writes through to every snapshot); a guest stays frozen. Removing a player freezes them as a guest in their past campaigns.

A **single campaign** can be handed to another player with "Export this campaign" — a self-contained file with every participant baked in (`src/lib/database/campaign-share.ts`).

### Profile

A **Profile** is the rendered, computed view of a _subject_ — the whole account, one player, or one play group — at `/p/private/[uid]`. It is built from the Database, never edited directly.

- **Pane** — a page within a profile. The hierarchy is `home → { campaigns → campaign detail, cards → card-class detail, investigators → investigator-class detail }` (`PaneId`).
- **Widget** — one customizable unit placed on a pane (e.g. Campaign Clear Grid, Calendar, Achievements, Player Cards Usage, Most Used Investigators, **Win/Loss Record**). The full catalogue is in `src/lib/campaign/profile/profile-widgets.ts`; each user's per-pane layout is the `ProfileSettings` document in `src/lib/campaign/profile/profile-settings.ts`. Widgets are reordered/hidden per pane; the global `trackedProducts` + `trackedDifficulties` scope decides what counts (unearned slots are "blanks"), and a widget may override that scope.
- **Win/Loss Record** — the widget showing a lifetime win / loss / special / in-progress tally per campaign family.

### Compiled Profile

The **Compiled Profile** is a precomputed, render-ready JSON snapshot of a profile — everything the profile pages draw from, already aggregated. You can export it from the profile list as an `.ahlifepro` file, and load one back as an external profile.

A per-subject precompute **cache** (`src/lib/database/profile-cache.ts`) keeps profiles fast; it is derived data and is stripped from exported `.ahlifedb` files (rebuilt on import).

---

## Routes

| Route                                                          | Purpose                                                                                      |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `/`                                                            | Home, with what the Database holds and the file it is saved in                               |
| `/new`                                                         | Create a Database                                                                            |
| `/archive`, `/archive/new`, `/archive/edit`, `/archive/import` | The Campaign Archive                                                                         |
| `/players`                                                     | Manage You, Other Players, and Play Groups                                                   |
| `/p`, `/p/compile`                                             | Your profiles, to view or to compile                                                         |
| `/p/view`                                                      | View someone's profile: open an `.ahlifepro` or a Google Drive / Dropbox link, no database   |
| `/p?gd=[id]`, `/p?dr=[id].[rlkey]`                             | Short link to a profile hosted on Google Drive / Dropbox                                     |
| `/p/private/[uid]`                                             | A profile — `home` / `campaigns` / `cards` / `investigators`, each with a `customize` editor |
| `/p/external/[uid]`                                            | An opened `.ahlifepro`, kept in this browser until unloaded                                  |
| `/p/gd/[id]`, `/p/dr/[id].[rlkey]`                             | A hosted profile, downloaded on every visit                                                  |
| `/database`                                                    | Save, load, or delete the Database                                                           |
| `/settings`                                                    | Account-wide profile settings (tracked products, tracked tiers, defaults)                    |
| `/guides`                                                      | How arkham.life works                                                                        |
| `/guides/[...path]`                                            | A guide page, one per folder in `src/lib/docs/guide/` (title and order in its frontmatter)   |
| `/about`                                                       | What arkham.life is                                                                          |

The File menu of the title bar saves and loads the Database in dialogs over any page (`src/lib/components/database/DatabaseDialogs.svelte`).

---

## Source layout

```
src/
├── lib/
│   ├── database/      # The Database: document model (document.ts), reactive store,
│   │                  # IndexedDB persistence (idb.ts), file formats + saving,
│   │                  # UIDs, single-campaign share, and the profile builder +
│   │                  # precompute cache.
│   ├── campaign/      # Campaign analysis: recorded-state codec, clear status,
│   │                  # achievements, collections, investigators, ownership, and the
│   │                  # profile widget catalogue + settings.
│   ├── profile/       # Shared, framework-free profile type shapes + helpers.
│   ├── preload/       # Route-code preloader (see Preloading).
│   ├── docs/          # In-app documentation (mdsvex), folder-per-doc.
│   ├── data/          # Bundled card / taboo JSON.
│   ├── paraglide/     # GENERATED Paraglide output (gitignored; see Localization).
│   └── components/
│       ├── archive/   # Campaign Archive listing + editor.
│       └── profile/   # Profile rendering, foldered to mirror the nav hierarchy
│                      # (see "Profile components & localization" below).
└── routes/            # SvelteKit routes (see table above).
```

---

## Profile components & localization

### Component folders mirror the navigation tree

Everything under `src/lib/components/profile/` is organized by the **navigation level** a
component belongs to, so a widget's folder tells you where it appears — and matches the message
namespace it pulls strings from:

```
components/profile/
  _framework/     # the ProfileWidgets renderer, widget-registry glue, layout/scope editors (infra)
  _primitives/    # generic, prop-driven UI with no domain: WidgetFrame, WidgetTable,
                  #   StatNumbers, LitTileGrid, TokenCoinRow
  home/           # Home pane: HomeSection + its aggregate widgets (clear grid, calendar, …)
  campaigns/      # Campaigns (overall): index, win/loss, all-achievements, deaths & insanities
    campaign/     # one Campaign (shared): overview, resolution coverage, achievements,
                  #   scenario XP, special interactions, ResolutionChips, …
      tsk/  eote/  ptc/  tcu/  tdc/     # campaign-specific widgets, by family
  cards/    class/         # Player Cards (overall, then per class)
  investigators/  class/   # Investigators (overall, then per class)
```

Rules of thumb when adding a component:

- A widget is locked to one nav level → it lives in that level's folder.
- Generic, domain-free UI → `_primitives/` (prop-driven, no own copy).
- Campaign-domain but cross-family (e.g. `ResolutionChips` — resolutions only exist for
  campaigns) → `campaigns/campaign/`. Family-specific → `campaigns/campaign/<family>/`.
- A profile page renders a `ProfilePayload` (`src/lib/profile/profile-types.ts`) built by
  `database/profile-local.ts`. Each campaign's aggregate is one blob in `payload.bespoke`, built by
  the builder registered in `src/lib/campaign/campaigns/registry.ts`.
- Widget definitions (and each pane's default layout) live in
  `src/lib/campaign/profile/widgets/<slug>.ts`, listed in `profile-widgets.ts`; each campaign
  folder's `index.ts` maps widget ids to components for the renderer in `_framework/`. The
  `campaign-widget` skill (`.claude/skills/campaign-widget/SKILL.md`) is the full guide.

### Localization (Paraglide / inlang)

User-facing English in the profile layer is authored as **Paraglide messages**, not hardcoded.
Setup: `@inlang/paraglide-js` v2, `project.inlang/`, the Vite plugin compiles
`messages/**` → `src/lib/paraglide/` (gitignored, regenerated on dev/build; `yarn paraglide-compile`
to force). Locale: `en`.

**Message files follow where the words appear**, each declared in `project.inlang/settings.json`
`pathPattern`, one key prefix per file:

- App pages: `front` (the front page, `front_`), `archive`, `decks`, `players`, `database`,
  `settings` (also the Compile Settings options), `profiles` (View and Compile Profile), `viewer`,
  `guides`, `about`, `menu`, and `common` (`common_`: words any page uses, such as the list filter
  and sort controls and the error page).
- `shared` (`shared_`): game words the whole site uses — difficulty, plurals, resolutions, class
  names — exactly the output of the cross-cutting helper _functions_: `difficulty.ts`
  (`difficultyLabel`/`difficultyAbbr`), `plural.ts` (`times`), `resolutions.ts`
  (`resolutionLabel`/`resolutionShort`). Call those helpers rather than re-authoring these strings.
- The profile mirrors its nav tree: `messages/profile/{framework, home, campaigns,
campaigns/campaign, campaigns/campaign/<family>, cards, cards/<page>, investigators,
investigators/class, standalones, standalones/standalone/<id>}` — each page's own text beside it.
- `profile/widgets` (`widget_`): every widget's title, the `label` of its catalogue entry.

- **Key naming:** the file's prefix + component + thing, e.g. `home_calendar_undated`,
  `campaign_tsk_routes_recent`, `campaign_eote_member_killed`, `widget_tsk_routes`.
  Keys are globally unique: two files must never define the same key, or one silently wins.
  Repeating English across components is fine and preferred over sharing.
- **Usage:** `import * as m from '$lib/paraglide/messages.js'` then `m.key()` / `m.key({ count, tier })`.
- **Plurals / enums** use inlang **variants** (one phrase = one message), e.g.
  `m.campaign_eote_member_killed({ count })` with a `countPlural` selector, or `shared_difficulty`
  selecting on `tier`. See `messages/shared/en.json` for the canonical patterns.
- **Package-sourced strings are NOT localized here** (marked `// i18n: package-sourced` at call
  sites): anything resolved at render time from `@5argon/arkham-campaign-data`
  (`getCampaignLog(...).en.*`: scenario/resolution/ending/achievement/choice/collection names &
  text) or `@5argon/arkham-tsk-solver` (scenario reference title/location/key/version labels). Those
  packages own their own translations.

**Adding a new campaign widget** → follow the `campaign-widget` skill.

---

## Persistence & saving

- **IndexedDB** holds the working copy (`IndexedDbAdapter` behind the `PersistenceAdapter` seam). Edits write through a debounced save; the derived profile cache stays in memory and is rebuilt after load.
- **Save** writes the whole Database to a gzipped `.ahlifedb` (`database/export.ts`, `file-format.ts`). **Load** replaces the Database in this browser. Only the current `DATABASE_FORMAT_VERSION` opens; a stored document that fails to load blocks the app behind a screen that saves it out first.
- **Share** exports one campaign as `.ahlifecam` for another player to import as a new copy (`campaign-share.ts`).
- **Compiled profile** exports one subject as `.ahlifepro` (`compiled-profile.ts`).

---

## Preloading (instant in-session navigation)

Because the whole `DatabaseDocument` is read into memory **once** on startup, page-to-page
navigation never re-fetches data — the only thing not yet downloaded when you land somewhere is
the **route code** for pages you haven't visited. The **preloader**
(`src/lib/preload/preloader.svelte.ts`) proactively imports those chunks (`preloadCode` from
`$app/navigation`) for the section you just entered, so wandering around it stays instant **for
the current session**. The unit of work is the route _code chunk_, not per-entity data — e.g.
`/archive/edit` is one shared chunk for every campaign, and a profile's panes all share one
compiled payload built once via `getProfilePayload(uid)`.

It is triggered from `onMount` at three entry points (never a reactive `$effect`):

- **Home** (`routes/+page.svelte`) → warms the home-grid destinations.
- **Archive** (`routes/archive/+page.svelte`) → warms the editor + new/import.
- **Any profile pane** (`routes/p/[[scope=profileScope]]/[handle]/+layout.svelte`) → warms the whole subject
  subtree and builds its payload once.

> **Adding a new page? Check the predicted href sets in `preloader.svelte.ts`.** If a new route
> belongs to a section users reach next, add its concrete path to that section's list so it gets
> warmed: the `'home'` / `'archive'` lists in `warmSection`, or the profile subtree in
> `warmProfile` (including `CARD_SUBPAGES`). For a **dynamic** route (`[class]`, `[campaign]`),
> warm **one** representative concrete href — it loads the shared chunk for all of them; don't
> enumerate every instance. Forgetting this isn't a bug (the page still loads on demand), you just
> miss the instant-nav optimization.

The root layout feeds the **count of resolved `preloadCode` calls** (SvelteKit exposes no byte
progress) to the header's loading bar.

This is an **in-session** optimization only: it does **not** survive a hard reload / revisit with
no network (that would need a service worker), and card **images** still come
from the CDN, so they only appear if previously loaded.

---

## Development

```bash
yarn dev          # start the dev server
yarn build        # production build
yarn check        # type-check (svelte-check)
yarn test         # unit tests (vitest)
```
