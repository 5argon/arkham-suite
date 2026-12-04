# @5argon/arkham-tags

Tag each Arkham Horror : The Card Game's corresponding to what are contained in its game effect text box. This makes them searchable without having to perform unreliable text processing of what you are interested in.

This is similar to "heal damage" and "heal horror" already in use in arkhamdb card database, because they are needed for Carolyn and Vincent's deckbuilding. This time we are adding tags even through they are not needed for any investigators, but needed for the deckbuilders.

## Compound Tags

A plain tag reads like the card's words, split up and lightly made consistent: "When Rookie Cop is defeated" is `timing-when-defeated`. Grouping what the rules relate (a defeated card leaves play too) is a compound's job (`c-leaves-play`), or the consumer ORs the plain tags.

One compound tag is a predetermined collection of tags. One tag can participate in multiple compound tags. This system allows tagging only the most specific case available and don't have to think about any broader ones, they joins the broader group automatically. A member can ask for arguments (`where`) or leave some out (`unless`): "Fail forward" takes `skill-test-condition-fail` unless it is a penalty.

For example, a card that trigger things on a certain symbols, and a card that seal symbol tokens, are both considered related to a compound tag of cards "playing" with symbols.

## Example Usages

Cards were overlapping between decks to play with one collection. Each overlapping cards contains a number of tags. Weaknesses (signature, bonded and basic) are left untagged: nobody picks one for what it does, so they carry `subtype` and an empty `tags` list. For each tag, we can search for all other cards in the game with the same tag but possibly different arguments, as potentially good enough replacement of that card. We can then further filter by investigator access but it is not the task of this package.

Additionally for each tag, search all compound tags that use it. For each compound tag found, all its tags could also be used to search for more cards that are broadly matching.

## Format

The **TypeScript objects are the source of truth** — the design lives in the type definitions so it is hard to make mistakes (a wrong `type` or a missing argument fails to compile).

### The JSON consumers ship

A consumer uses the tags the way it uses the card database: as plain JSON it ships with itself, with none of this package's code. `yarn release` builds, lints, checks the acceptance lists and compiles `json/release/`, which is committed:

- `card-tags.json` — `{ cards, upgrades }`. `cards` is card code → its tag ids, for every printing: `{"01031":["c-deck-search","cost-action-exhaust-self",…],…}`. The list has the tags written by hand, the ones read off the text (`ability-action`, `action-bold-fight`, `keyword-fast`, … see `src/derived.ts`) and the compounds they add up to (`c-*`). A consumer asks whether a card has an id and needs neither the card's text nor the tag definitions. A customizable card has the ids of all its upgrades as well: Grizzled is a difficulty reduction card, through Nemesis. `upgrades` says which upgrade brings what, for asking who may take the card for it: `{"09101":[{"option":3,"name":"Nemesis","boxes":3,"level":2,"tags":["c-difficulty-reduction",…]},…]}`. `option` is the index in ArkhamDB's `customization_options`, `level` is the one those boxes make the card, and `tags` are the ids the printed card lacks. Zoey Samaras takes survivor cards at level 0 only, so Nemesis is out of her reach and Grizzled reduces no difficulty for her.
- `card-tag-details.json` — card code → its tags with their details, for every printing: `{"02105":[{"type":"heal-damage-ally","value":1},…],…}`. The written tags and the ones read off the text, not the compounds; a tag an upgrade gives says so in `upgrade`. For when how much matters (heals 1 or 3), where `card-tags.json` only says that it heals.
- `tags.json` — what the ids mean, for showing or searching them: every group, tag and compound with its English name and description, a tag's group, and a compound's members.

It also copies `card-tags.json` into arkham.life's `src/lib/data`, beside its `cards.json`, and then runs arkham.life's `yarn widget-cards` (`script/check-widget-cards.ts`, skipped where arkham.life has none): every widget's card list against the lists reviewed on the site (`__snapshots__/widget-cards.txt`). A tag change that moves a card in or out of a widget shows there as a diff, and `life/widget-cards-review.md` lists each card that moved with its text and tags under the widget's `why`, so a reviewer can judge it without opening the site; keep it with `yarn widget-cards:accept` in `life` once it reads right. After tagging new cards, `yarn release` is all it takes for a consumer's lists to include them. `yarn check-release` fails when a committed file is out of date.

`yarn build` also writes `json/export/` (not committed): `cards.json` has every card with its tags **and their arguments**, plus `compound-tags.json` and a `tags.json` vocabulary. `hydrate()` and `createRepository()` from the package turn that `cards.json` into typed, queryable cards, which is what the Tag Browser does.

### Acceptance lists

`reference/acceptance.json` holds lists of cards judged by hand, or by the card text, before tags replaced them in arkham.life (doom play, what cancels a chaos token, what searches a deck…). `yarn acceptance` checks that a tag or compound brings up exactly those among the cards judged then; newer cards are free to join. It is the test that the tags say what a consumer takes them to say: when it fails, fix the tag first, and change a list only when its judgement was wrong. The lists are edited by hand, never rebuilt from the tags, and each one was checked against the card text; its `note` says what that check left in or out.

> Note: `json/input/<pack>.json` holds the raw card rows (code, name, text, stats) each pack was scaffolded from, and `json/untagged/<pack>.json` is the tagging worklist — regenerated from the typed pack files by `yarn sync-worklists`, so it mirrors `src/tagged-cards/<pack>.ts` rather than the other way round. The authoritative card text is the card database's (`starter/src/lib/server/data/card-text.json`, made by cards-json's `card-text`): lint `text-drift` flags a card worded differently since it was tagged, and `yarn sync-text --write` takes the new wording once its tags are re-read.

What's inside `src/tags` folder follows very rigid pattern.

- Always one folder inside to act as broad category of the tags. This name is appended to all tags inside as a prefix. Even if there is only one kind of tag inside, you must make a folder for it.
- Inside each folder has `index.ts` that exports everything from all files. Each other file contains multiple tags that's to have both folder name's prefix and file name's prefix. If a descriptive file name is hard to come up with, you can use `main.ts` as the file name.
- In each file :
  - `TagType[FolderName][FileName]` : `enum` of discriminating string for the tag used within the file. If using `main.ts`, the `[FileName]` part can be omitted.
  - `Tag[FolderName][FileName]Base` : Base type for all tags in this folder to extend from. If using `main.ts`, the `[FileName]` part can be omitted.
  - `Tag[FolderName][FileName][Something]` : Each tag with the appropriate `type` using `TagType[FolderName][FileName]`. If using `main.ts`, the `[FileName]` part can be omitted.

If there is only to be one kind of tag inside the file, the `[Something]` can be empty, and the enum can consist of only one choice named like the enum itself.

## Adding New Tags

After adding or modifying tags in the `src/tags/` folder structure, you MUST regenerate the union files to ensure TypeScript can properly type-check your tags. Run:

```bash
yarn sync-unions
```

This will automatically:
1. Scan all `.ts` files in `src/tags/` subdirectories
2. Extract all `export enum TagType*` declarations
3. Extract all `export interface Tag*` declarations (base interfaces are not exported)
4. Regenerate `src/tag-type-union.ts` with all enum types
5. Regenerate `src/tag-interface-union.ts` with all tag interfaces
6. Regenerate `src/tag-category-map.ts` (maps each tag `type` value to its category folder)
7. Regenerate the top-level `src/tags/index.ts` barrel

The script follows the established conventions:
- Only scans first-level subdirectories in `src/tags/`
- Ignores `index.ts` files
- Automatically groups imports by category folder
- Sorts all types and interfaces alphabetically

**Important**: Do NOT manually edit `tag-type-union.ts` or `tag-interface-union.ts` - they are auto-generated. If the generated files are out of sync, the `Tag` type will show as `any` and TypeScript will not catch errors.

## Maintenance Tools

All read the built package (`yarn build` first). `yarn lint-tags` (convention checks, dead compound
members, missing descriptions, compound ratchet), `yarn digest` (full taxonomy digest + compact
`_tag-glossary.md` for agents), `yarn precedent <code>` (most similar tagged cards), `yarn roster
<tag>` (every member of a tag or compound), `yarn corpus` (one-card-per-line TSV), `yarn suggest`
(tags a card's look-alikes carry but it lacks), `yarn apply-ops <ops.json>` (bulk card edits from
plain tag objects), `yarn wording [--pack <pack>]` (cards worded like others but tagged apart, to read after tagging a pack), `yarn sync-text` (the card database's new wording), `yarn import-cards` (what has no tags yet, and the input for a new pack), `yarn acceptance` (the lists consumers rely on), `yarn release` (all the checks, then
the JSON consumers ship). Details in `.claude/skills/tag-cards/SKILL.md`.

## Tagging Mechanism

Currently the best "UI" to tag cards is VSCode + TypeScript. I've wired up the types such that the editor autocompletes and warns you of missing / wrong arguments.

The core mechanism is the `type` required field of all tags where if you could figure out this one field, it will discriminate all the unions to exactly 1 type and will begs you for all other required fields automatically. The intellisense can help you find the right one if you type roughly but not exactly.

You can use go to reference on any of the `TagType___` type to jump to the file that defines it. There, a good editor can also show how many times that tag was used, and maybe we can find dead tags or some that should be merged.

It is recommended to tag in the order that appears in the text, so we can see easier what's missing.

Each pack/cycle is one file under `src/tagged-cards/<pack>.ts` (mirroring `rcore.ts`: explicit `TagType*` imports, `const taggedCards: TaggedCard[] = [...]`, `export default taggedCards`). Register every pack in `src/tagged-cards/index.ts` (one import + one spread) so it joins the aggregated `allTaggedCards`. Consumers hydrate the exported `json/export/cards.json` and query it through `createRepository()` (`src/repository.ts`: `listUsedTagTypes`, `cardsByTagType`, `cardsByCompoundTag`, `tagsOfCard`, …); `src/query.ts` holds the pure compound-definition helpers.

### Families, not one-offs

Many tags are used by a single card name (`uses-starting-key`, `trait-support-armor`, `timing-phase-enemy-ends`). They are members of families, one tag per token type, trait or timing window, so a consumer asking a plain id gets exactly what it means: the released `card-tags.json` carries ids, not details. Merging a family into one tag with an argument would lose that, so a new card that needs a new member gets one. A few members are defined before any card uses them, to keep a family whole (the phase windows, `stats-mod-boost-lasting-willpower`); `tags.json` lists only the tags in use.

## Tagging Fundamentals

It is unavoidable that the tagger needs to know all the available tags, and also what intentionally aren't available because they wouldn't be that useful and adds too much to the tagging time. For example, a tag that tell the existence of [action] in the card doesn't exist because that would be easy with string processing.

Tags are hierarchical in their name to help tagger recall tags after reading the text on the card and try to find the right one for it. Here are all the big ones that are used often.

The most important helper to figure out the tags to add is that all tag type enum starts with `TagType`, this significantly narrows down what intellisense is showing.

- There are tags in category "cost" for each trigger type : "action", "reaction", "free". But there is no cost tags of the uses type of that asset because it is kind of obvious and useless. Exhaust cost and resource cost might have applications.
- "timing" category is a big one that you can tag the timing on free / reaction and Fast cards. Subcategory includes "phase sequence" when they refer to any point of the 4 phases outside of skill test timings, "skill" when inside any ST1~8 of the skill test timings, and "when" or "after" for all other cases. "forced" is separated because the timing for those are weirder.
- Skill card effects do not use timing tags. Their effect that occurs when skill is successful, etc. should use "skill-test-condition" tags.

But there are some unexpected ones : 

- It might sounds like there should be a "deal" category for deal damage and deal horror, however I've made "testless" category instead to also include testless evade and that's not a "deal".
- You might expect "draw" and "search" to be top level category, but they are under "deck".
- Explicit "Testless" category exists. We need this because for example, the "discover clues" sometimes follows a test and also check for test's result and doesn't really feel like they are testless even though that part is testless.