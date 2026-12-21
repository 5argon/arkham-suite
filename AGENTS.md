# arkham-suite

A monorepo for two fan sites of Arkham Horror: The Card Game, both SvelteKit with Svelte 5:

- https://arkham-starter.com (`starter`): a static site that makes the game's information easier to find, for beginners.
- https://arkham.life (`life`): players archive their finished campaigns and decks, and get a profile with their lifetime stats. Everything stays in the player's browser and in files they save.

## Workflow

- Commit on `main`. There are no long-lived branches. A feature that isn't ready is on `main` too, switched off by a build flag (`life/src/env.ts`) or reachable by its URL only.
- Use Yarn for everything. `cards-json` and the scripts in `starter/deno` are the exception, they run on Deno.
- `yarn lint`, `yarn check` and `yarn test` pass in `life` and `starter`, and the first two in `ui`. Keep it so. `yarn format` fixes the formatting.
- Run the tests of one package at a time: Vitest keeps one cache for all of them.

## Packages

- `life` : The arkham.life site. Its `README.md` has the setup, the commands and where things are. Follow `.claude/skills/campaign-widget/SKILL.md` when changing a campaign widget.
- `starter` : The arkham-starter.com site.
- `ui` : UI pieces of both sites. See "Working on `ui`" below.
- `kohaku` : TypeScript types and utilities of the game that every package uses. When Fantasy Flight Games introduces something, change it here, and compiling shows what it breaks elsewhere.
- `string` : The game's terms, translated.
- `icon` : The game's icons as Svelte components.
- `campaign-data` : Each official campaign's log entries, achievements and scenarios.
- `mla` : Seasons of Major League Arkham, a fan-run league.
- `tsk-solver` : Simulates a campaign plan for The Scarlet Keys.
- `cards-json` : Deno scripts that prepare `cards.json`, the card database of the sites.
- `tags` : What each player card does, tagged in TypeScript (`src/tagged-cards`) and compiled to JSON that sites ship (`json/release`).
  - After tagging or changing a tag or compound, run `yarn changes` in `tags`. It writes `tags/changes.md`: every card that joined or left a tag, a compound or a player card widget of arkham.life since the last release, with its text and what that list is for. Judge each one (a card that joined and belongs, or left and never belonged, is a fix) and tick it, or fix the tag. Then `yarn release` builds, lints, refuses while a move isn't ticked, and writes the JSON with a copy into `life/src/lib/data`.
  - The widgets' lists are in `tags/reference/widgets.json`, so `life` isn't needed for this. `life` writes that file: after changing a card widget or a filter there, read the diff `yarn widget-cards` gives in `life`, then keep it with `yarn widget-cards:accept`. A new card-list widget gets a `why` saying what its investigator wants from those cards and what is left out on purpose.
  - `life` never reads the card text or keeps a list of cards by hand for what a card does. It asks tags and compounds (`hasTag` in `life/src/lib/campaign/utils/card-tags.ts`). A new widget about an effect needs a tag or compound first.
  - What each tag means is in `tags/text/en/<category>.md`, shown on arkham-starter.com. The owner writes these texts: don't reword them unless asked. A tag has no display name, players learn and type the real one (`cost-action-exhaust-self`).
  - Follow `tags/.claude/skills/tag-cards/SKILL.md` when tagging new cards.

## Building

`life` and `starter` read `ui` from its source, so a change there shows up without a build. They read every other package from its `dist` folder: after changing one, build it and restart the dev server.

| Package | Build |
| --- | --- |
| `kohaku`, `campaign-data`, `mla`, `tags` | `yarn build` |
| `string`, `tsk-solver` | `yarn build`, after `yarn paraglide` if a message changed |
| `icon` | `yarn package` |

## Translations

`life`, `starter` and `ui` use Paraglide, with messages in `messages/<part>/<locale>.json`, named after the part and what they say (`campaign_title`, `card_deck_size`). After changing one, run `yarn paraglide-compile` in that package. The dev server does it by itself.

## Working on `ui`

- **Every text a user reads is a message**, never English in the component: `label={m.button_square_grid()}`, not `label="Square Grid"`. The sites need different languages. Import them with `import * as m from '../paraglide/messages.js';`. Terms of the game are in `string`, labels and buttons are here.
- **No `$lib` imports.** The sites read the source, where `$lib` would be their own. Use relative paths: `'../overlay/Modal.svelte'`, `'./card-item.js'`.
- Each site has its own "primary" and "secondary" colors through Tailwind: green and yellow for `life`, purple and brown for `starter`. Use those, never a fixed color, and check light and dark mode. The mode is the `theme` of `Body.svelte`, switched from `HeaderBar.svelte`.
- Both sites need the same `static` folder content that `ui` expects.

## Svelte Rules

- **`svelte/require-each-key`**: Every `{#each}` block MUST have a key expression: `{#each items as item (item.id)}`. Never write `{#each items as item}` without a key. Use a stable unique property (`id`, `code`, `href`, etc.) or the item itself if it is a primitive.

## Going Back in `starter`

This site is for beginners, so it is built as if the browser's back button doesn't exist.

- Pages never add their own back button. The root layout renders `PageBackButton` on every page except home. It follows where the visitor came from and otherwise walks up through parents.
- Adding a page: give it a hand-written label and a parent in `src/lib/navigation/back-routes.ts`. A test fails until you do. Write the label for a beginner, it is not derived from the page's title.
- Pages with several levels, like the Tag Explorer's, also show where they are: their load gives `place` (`src/lib/tag-explorer.ts`), the layout draws it as a `Breadcrumb`, and going up by it counts as going up for the back button.
- Adding a listing page with choices (filters, tabs, randomized results): make it remember them with `snapshot` from `$app/navigation`, so coming back restores them. A test cannot judge which state is worth keeping, so this one takes diligence.
