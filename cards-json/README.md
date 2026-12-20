# cards-json

A package of Deno scripts that prepare `cards.json` file, a modified database of all cards in the game that https://arkham-starter.com uses.

This `cards.json` is in the same format as stored in https://github.com/Kamalisk/arkhamdb-json-data. (e.g. The `duplicate_of` remains unresolved, no `duplicated_by`, etc.) The input is a `pack` folder from that repository placed on the root of this package.

## List of modifications

- All `text` and `back_text` removed except some keywords (Fast, Reward, Advanced, Researched, Starting, Dreaming X, Uses (charges)), since site always show card images and will not render the card text. kohaku reads those keywords back into fields. What a card does is in the `tags` package's JSON instead.
- The Scarlet Keys Upgrade Sheets are added after the last card of this expansion with card type "upgrade".

## `preview/`: cards before the community has them

When a preview article shows cards with their text, they can go on the site before the community types them into arkhamdb-json-data. Each file in `preview/` is a pack file in the same format as upstream's (`preview/potd.json`), with the cards typed in from the article, and their images go in `patch/en/<code>.png`.

- Codes follow upstream's formula, cycle prefix + 3-digit set number (Core 2026 is 12xxx, Children of Blood 13xxx, so Power of the Dreamlands is guessed as 14xxx). The set number is printed bottom right of the card. `quantity` and `deck_limit` aren't on the card, so they're guesses too.
- `merge-pack` adds them after the `pack` folder's cards, and `card-text` reads them too. `merge-pack` stops when the `pack` folder has any of them by now, by code or by name, level and type.
- Then run `yarn reconcile-preview`. It lists each card the community has now, under which code, and every field that differs from what was typed in, since cards sometimes change before print. With `--write` it removes those cards from `preview/` and their images from `patch/`. A card whose code turned out different is recorded in `preview/aliases.json` (old to new, kept for good) and its code is replaced in `starter-content`, `md`, `tags` and `life`, folders named after it included. Nothing reads `aliases.json` yet: if a guessed code ever turns out wrong, links saved with it need it wired in.
- A card renamed before print won't match. Give it the community's name in `preview/` and run it again.

## `partial.json`

A JSON array of card codes (strings) that scopes the heavy commands to a subset of cards instead of the full set. When the array is non-empty, `download`, `process`, and `sync` only operate on cards whose `code` matches one of the entries; when it is empty (`[]`), they fall back to processing every card.

This is useful when iterating on a single new pack: you avoid re-downloading and re-processing the entire library and you avoid uploading unchanged images back to R2. Codes are stored as strings so any code is representable, including those with leading zeros (e.g. `"01000"`) or non-numeric suffixes (e.g. `"12179b"`).

The `process` command also accepts card codes directly as positional arguments, which take precedence over `partial.json`.

### `set-partial`

Replaces the contents of `partial.json` with the union of all card codes contained in one or more pack JSON files under `preview/` or `pack/`. Run with `yarn set-partial core_2026.json` or `deno run --allow-read --allow-write ./scripts/set-partial.ts core_2026.json`. Multiple files can be passed separated by spaces, e.g. `yarn set-partial core_2026.json core_2026_encounter.json`, and their codes will be merged and de-duplicated. The `.json` suffix is optional and the lookup is case-insensitive; the script searches the `pack/` subdirectories for a matching file.

## Commands

### `merge-pack`

Merges all JSON files from the `pack` folder into `pulls/json/cards.json`. This is the first step that should be run before other scripts. Run with `yarn merge-pack` or `deno run --allow-read --allow-write pack.ts`.

This script handles the `duplicate_of` field specially:
- First pass: collects all cards and tracks which ones have `duplicate_of`
- Second pass: resolves `duplicate_of` by copying all fields from the target card, then overriding with the current card's fields
- The `duplicate_of` field is kept in the resolved card

### `reconcile-preview`

Hands `preview/` cards over to the community's data. See `preview/` above.

### `download`

Blatantly steals images of all those cards from arkham.build as much as possible, as needed by `cards.json`. If something aren't available, the next command can handle it. Every cards are considered English.

This empties the target folder on each run. As this use someone else's bandwidth, you shouldn't run this often.

### `patch-cards`

Add additional card graphics to the `download` result, whether it's English or other languages. These came from `patch` folder. 

Then it modifies `cards.json` for our purpose. Currently, we read some specific string and remember them as new fields. After that, text are removed to minimize size, since both arkham-starter.com and arkham.life will not ever need to render card's text.

### `card-text`

Writes the full text of the cards Card Reviews covers to `starter/src/lib/server/data/card-text.json`, read from the `pack` folder before anything is stripped. Run with `yarn card-text` whenever `pack` is refreshed. A test in `starter` fails if a reviewable card has no entry, so add a new product's pack code to `reviewPacks` in the script.

### `process`

Make variations of card graphics from `true` folder.

## Then?

- `cards.json` placed on `src/lib/data` on the site. This file is imported by client code on any pages that need to use all cards in the game, ensuring client only load this module once.
- All graphic folders except `true` are then synchroized to Cloudflare R2 with `rclone-sync` command, site's `<img>` then use those images. Before synchronizing, make sure to remove the `true` folder first.
- `cards.json` is also then uploaded to Cloudflare R2. The server side worker will download this JSON and cache it, so it could work with things such as URL parameters while knowing all cards in the game. We cannot let this JSON contribute to worker's code since it will exceed 3 MB limit of the free tier.