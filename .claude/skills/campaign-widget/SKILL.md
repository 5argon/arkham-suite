---
name: campaign-widget
description: >-
  Use when creating or editing a campaign profile widget in arkham.life (files under
  life/src/lib/components/profile/campaigns/campaign/**, or their precompute in
  life/src/lib/campaign/**). Covers the precompute → registry → render flow, the shared widget
  primitives, and the conventions that keep widgets consistent. The golden rule: do not hand-roll
  tables, tooltips, tile walls, stat blocks, labels, thumbnails or empty states — there is a shared
  component for almost everything.
---

# Building a campaign profile widget

A widget renders one slice of a player's record on a profile page. It reads a **precomputed
aggregate** (never raw logs) and draws it with **shared primitives**.

1. **Compute in the precompute, render in the UI.** Meaningful numbers belong in the campaign's
   aggregate (serialized into the `.ahlifepro` compiled profile, a public contract), not computed in
   the component. A component mostly reads fields and picks a primitive.
2. **Don't hand-roll.** Before writing a `<table>`, a hover tooltip, a grid of card images, a muted
   label, a big-number block or an empty-state line, check the catalogue below.

## Where things live

| Piece | File |
|---|---|
| The campaign's aggregate (the "blob") | `life/src/lib/campaign/campaigns/<campaign>.ts`, built with `defineCampaignBuilder` |
| Builder registry (blob key = campaign-data family code, e.g. `tskc`, `eoe`) | `life/src/lib/campaign/campaigns/registry.ts` |
| Widget definitions + the campaign page's default layout | `life/src/lib/campaign/profile/widgets/<slug>.ts` (`campaignWidgets(slug, [...], () => [...rows])`), listed in `profile-widgets.ts` |
| Widget components | `life/src/lib/components/profile/campaigns/campaign/<slug>/*.svelte` |
| Widget id → component | `life/src/lib/components/profile/campaigns/campaign/<slug>/index.ts` (`campaignRenderers(family, {...})`), spread into `_framework/widget-renderers.ts` |
| Strings | `life/messages/profile/campaigns/campaign/<slug>/en.json`, keys `campaign_<slug>_…` (the folder must be in `life/project.inlang/settings.json`) |
| A widget's title (its catalogue `label`) | `life/messages/profile/widgets/en.json`, keys `widget_<id>` |

`slug` is the kohaku `Campaign` value used in URLs (`tsk`, `eote`); `family` is the campaign-data
code (`tskc`, `eoe`). They differ only for those two.

## The precompute

```ts
export const buildDwl = defineCampaignBuilder<CampaignDwl>('dwl', (plays) => ({
	silas: countNotes(plays, { killed: 'killed_silas_bishop', restored: 'restored_silas_bishop' }),
	sacrificed: tallyPlays(plays, (p) => p.items('sacrificed').has('02217')),
	approach: plays.filter((p) => p.choice('the_miskatonic_museum', 'approach') === 'broke_in').length
}));
```

- Group records by family with `recordsByFamily(records, merge)` (`records/campaign-family.ts`)
  in cross-campaign aggregates; a per-campaign builder gets its plays from `defineCampaignBuilder`.
- `defineCampaignBuilder(family, build)` filters the records to the family (folding its Return-to
  box in when the setting asks), hands `build` one `Play` per record, adds `family` + `plays`, and
  returns null when there are none. Declare the blob's interface (`CampaignDwl`) — it is the
  public contract — and register the builder in `registry.ts`.
- `Play` (`records/play.ts`): `has(key)` (a bare id means `campaign_notes.<id>`), `count(key)`,
  `items(section)`, `resolution(scenario)`, `choice(scenario, id)` (both fall back to the
  `return_to_` scenario id), `tier`, and `rec` for anything else.
- `countNotes` / `tallyNotes` (a spec of `field → note id`), `tallyPlays` (a predicate), and from
  `utils/tally.ts`: `Tally`, `emptyTally`, `bumpTally`, `ensureTally`, `mergeTally`, `bumpCount`,
  `extentOf` (min/max), `recentFirst`.
- Emit what the widget displays: ordered arrays instead of maps the widget must sort, derived
  totals as named fields, `Tally` (not a bare count) wherever a per-difficulty hover makes sense.
- Scope per-investigator data to the viewed subject with `rec.subjectInvestigators`.
- Reward wording is per scenario: `utils/scenario-reward.ts` (`isVictoryDisplay`, `rewardUnit`, …).
- Names come from campaign-data, not Paraglide: `scenarioName(code, id)`, `logText(code, key)`,
  `itemLabel`, `sectionTitle` in `records/campaign-log-source.ts`; card names from `cardByCode`.
- Bump `COMPILED_PROFILE_VERSION` (with a line in `compiled-profile-versions.md`) and
  `CACHE_VERSION` when a blob's shape changes. Solo developer: bump freely.

## The widget

```svelte
<!-- @component The Miskatonic Museum: the Necronomicon's fate and how the museum was entered. -->
<script lang="ts">
	import type { CampaignDwl } from '$lib/campaign/campaigns/dwl';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { StatNumbers } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import ScenarioInfo from '../ScenarioInfo.svelte';

	let { blob: dwl, ctx }: CampaignWidgetProps<CampaignDwl> = $props();
</script>

<ScenarioInfo {ctx}>
	{#snippet stats()}
		<StatNumbers
			logOnly={ctx.logOnly}
			empty={m.campaign_dwl_miskatonic_empty()}
			rows={[
				{ heading: m.campaign_dwl_nec_heading(), stats: [{ value: dwl?.necronomicon.took, label: m.campaign_dwl_took() }] },
				{ heading: m.campaign_dwl_approach_heading(), nonLog: true, stats: [...] }
			]}
		/>
	{/snippet}
</ScenarioInfo>
```

- Every campaign widget takes `{ blob, ctx }` (`CampaignWidgetProps<Blob>`). `ctx` holds the page's
  `family`, the catalogue's `scenario`, the family's `scenarios` and `achievements`, `logOnly`, and
  the slot's `config`. A widget that needs a fixed extra prop (which villager, which metric) is
  registered with `withProps(Component, { villager: 'rachel' })`; one that reads other payload data
  (e.g. `cardUsage`) is a plain `widget(Component, (c) => ({ … }))` entry merged into the map.
- Per-slot options shown in the layout editor are declared on the definition (`config: [{ kind:
  'toggle', key, label }]` or `{ kind: 'count', … }`) and arrive in `ctx.config`. A definition with a
  `scenario` and no `label` is titled with the campaign-data scenario name.
- A passport widget passes `{ctx}` to `ScenarioInfo`; the scenario comes from the catalogue entry's
  `scenario`, so the same component can serve several scenarios.
- The `@component` comment is one line saying what the widget shows. No "built on …", no caller
  lists, no restating props. The profile is for its viewers, and the guides are written for whoever
  keeps the database: nothing on a profile links to a guide (no info buttons, no notes pointing
  there). A rule the database keeper needs goes in the guide; the widget says only what it shows.

## Primitive catalogue

Import primitives from `$lib/components/profile/_primitives` (a barrel). Shared tones live in
`_primitives/tones.ts`: `COUNT_ACCENT` / `COUNT_MUTED` / `COUNT_ZERO` for counts, `ACCENT.{good,caution,bad,sky,violet}`
for meaning, `UNREACHED` for something not reached yet, `ROW_DIVIDER`, `PANEL`, `COUNT_BADGE` (a tile's
count badge), and `BIG_NUMBER.{lg,md,sm}`.
Use them instead of writing the colour classes again.

| You need… | Use | Notes |
|---|---|---|
| A per-scenario passport | `ScenarioInfo` (campaigns/campaign/) | `ctx`, `empty` (replaces `stats`), `headerCards` (card or portrait thumbs), `showPlays`, snippets `stats` / `children` / `headerMeta` / `cornerExtra`. Plays, Succeed/Failed, resolutions, reward highscore and the scenario's achievements come for free. |
| A per-version table | `ScenarioVersionTable` (campaigns/campaign/) | Register the version axis in `stats/version-stats.ts` `VERSION_AXES`; pass `label(version)`. Log-only safety and VP/XP wording are derived. `VersionBreakdown` is the raw table under it. |
| Big numbers with captions | `StatNumbers` | A stat's `of` adds a muted `/ max`. Rows of `Stat[]` or `{ heading, stats, nonLog?, keepEmpty? }`. A stat takes `value` or `tally` (hovers to its per-difficulty breakdown). All-zero groups hide themselves; `empty` shows when nothing is left; `logOnly` hides `nonLog` groups; `fadeZero` fades zeros that are only there to list every option. |
| One number in a table cell with a difficulty hover | `CountWithBreakdown` | `tally` or `value` + `byTier`. |
| A highscore (VP, a score) set by one play | `Highscore` | Wraps the value; with `campaignId` (the play that set it, stored in the blob, tie: harder difficulty then earlier, `highscoreTieOrder`) it opens that campaign's log sheet. |
| A play on a line: campaign icon (opens its log sheet), name with `named`, difficulty, date | `PlayedIn` | Store plays as `PlayRef` (`records/play-ref.ts`, `playRef(play)`); look the title up from `payload.campaigns` so stripped names stay stripped. |
| A table | `WidgetTable` | `columns` + a `row` snippet. Never a raw `<table>`. |
| A first cell with a scenario icon and name | `ScenarioNameCell` (campaigns/campaign/) | |
| Card rows with a trailing value | `CardLineList` | Trailing snippet: a count, a date, or a `CardStrip`. |
| A wall of square tiles lit by count | `LitTileGrid` (`wideRows` for a second row layout when wide) | A tile takes a card `code` (art + default label) or an `image`; hover `detail` via `tallyDetail` from `utils/difficulty.ts`. A tile with no image shows its name inside instead of below. It is a size container, so in a shrink-wrapped flex parent give its wrapper a width. |
| A single card or portrait thumbnail | `CardThumb` | `code` or `src`; alt/title default to the card name; `dim` greys an unreached one. |
| A thumb beside or above its numbers | `ThumbStats` | `position` beside \| above, snippets `thumb` and `children`. |
| A bordered box whose border shows the award of its coverage line | `CoverageBox` | A `PANEL` with a coverage frame; the `UsedShare` inside that is its whole coverage takes `frames`. `class` adds to it. |
| A `×n` count, dash at zero | `TimesCount` | `value` or `tally` (difficulty hover); tone `COUNT_ACCENT` by default. |
| An achievement's trophy and `×count` | `AchievementMark` | `earned`, `count`; the title is its children, the count follows it. |
| A campaign as a square of its art with its icon on a coloured bar | `CampaignSquare` (`$lib/components/campaign`) | `campaignCode`, `dimmed`, `compact`; the parent sets size, corners and border. Never the `campaign-background` images: they are pale reference-card art for white paper. |
| A difficulty's symbol (Easy circle, Standard 4-pointed, Hard 5-pointed, Expert 8-pointed star) | `DifficultyMark` | `tier`; drawn in the current text colour. |
| A small label pill | `Chip` | Neutral by default; `class` recolours it. |
| Decks one per row | `DeckRows` | Name over the investigator, and where it was played; the rows of `DecksModal`. |
| Full card scans with a count pill | `CardScanWall` | `items {card, count}[]`, `cols`, `dimUnused`, `badge` snippet. |
| One card's full scan with its name under it | `CardScan` | `card`, `width`, `dim`; children go under the name. Beside numbers in a `ThumbStats`. |
| A link tile to a sub-page | `NavTile` | |
| An equal-width icon sequence with sublabels | `IconTrack` | Powers `RoutingTrack`, `PtcTokenChain`, the two-sided chains. |
| A scenario's encounter icon | `ScenarioSetIcon` | |
| A muted sub-heading / caption | `SectionLabel` | `variant` heading \| label, `align`, `sub` (a muted suffix such as `3/11`). |
| A footnote under the content | `WidgetNote` | |
| "Nothing recorded yet" | `WidgetEmpty` (or the `empty` props above) | |
| Resolution chips | `ResolutionChips` (campaigns/campaign/) | |
| A scenario's endings: face, name, resolution chip, ×count | `EndingsGrid` (campaigns/campaign/) | `endings {kind, label, resolution, tally}[]`, `heading`. One line per ending in one column, labels quoting the log and wrapping, unreached ones dimmed. |
| A score against thresholds (tasks, memories, bands) | `ScoreTrack` | `max`, `scores` (value → Tally, from `tallyValues`), `marks` with cards, `cellLabel`. |
| A campaign reward card in a passport | `RewardLine` | `code` + `tally`. The reward rules live in `campaign/rewards/reward-defs.ts` (`REWARDS`, `rewardFor`; `tallyReward` in `rewards.ts`); never re-derive one in a builder. |
| ●/○ story-fork outcomes | `OutcomeList` | For a story read in order (a villager's trail). Counts of logged forks go in `StatNumbers` instead. |
| A win/loss face | `OutcomeFace` | |
| Chaos tokens | `ColoredChaosToken`, `TokenCoinRow` | |
| Two-sided spines (PtC Doubt/Conviction, TCU Lodge/Coven) | `SignatureRunsTable`, `TwoSidedChain`, `TwoSidedSourceTable` (campaigns/campaign/) | |
| Labelled horizontal bars on one scale | `BarList` | Rows `{id, label, value, max?, text?, tone?, detail?, href?}`; `tone` is a card class, `icon` snippet before the label. Usage out of a total, shares, averages. |
| Vertical columns (a curve, a spread by level) | `ColumnChart` | `columns {id, label, value, text?, detail?}`. |
| One bar split into shares with a legend | `ShareBar` | `segments {id, label, value, tone? \| fill?, href?}`. |
| A radar of shares, with a dashed reference shape | `RadarChart` | `axes {id, label, value 0–1, reference?, detail?}`. |
| An investigator's square portrait in their class colour | `InvestigatorPortrait` | `code`, `href`, `size`, `dim`, `badge`, `marked` (a corner dot). |
| A card class's colours | `classTone(cls)` | `{fill, text, border, tint, stripe}` class strings; never build a class name from a string. |
| A tooltip no primitive covers | `HoverTipState` + `HoverTip` | `tip.show(title, detail \| detail[], e)`, `onmouseleave={tip.hide}`, then `<HoverTip {tip} />` once. |
| The log-only placeholder | `NonLogPlaceholder` | Rendered by the framework for `nonLog: 'full'` widgets. |
| A passport's corner figure | `CornerStat` (campaigns/campaign/) | Used by `ScenarioInfo` and `TskScenarioInfo`. |
| A plain count's tile hover | `countDetail` (campaigns/campaign/tile-detail.ts) | Wraps `tallyDetail` for bare numbers. |
| Version rows for `ScenarioVersionTable` | `hasVersionTable`, `versionRows` (campaigns/campaign/version-table.ts) | |
| Text with Arkham markup in `{@html}` | `safeMarkup` (`$lib/profile/markup`) | Escapes first; never pass loaded-profile text to `parseArkhamMarkup` directly. |

From `@5argon/arkham-life-ui`: `CardLine`, `CardStrip`, `EncounterSetIcon`, `FaIcon`,
`parseArkhamMarkup`. Prefer a profile primitive when one fits.

## Standalone pages

A standalone scenario's page (`/standalones/pack/<scenario>` or `/standalones/campaign/<campaign>/<scenario>`)
is a widget page too, keyed by `standaloneKey(catalogue, scenario)` (`side.ttn`).

- Every standalone gets the shared `standaloneOverview`, `standaloneSources`, `standalonePlays`,
  `standaloneDeckXp` and, when its scenario grants a reward, `standaloneReward`. They read
  `ctx.standalone` (the scenario's `StandaloneArchiveStat`).
- A page's plays are its Standalone Archives plus the side stories played inside campaigns. A side
  story has only its resolution and its own Extra choices (no log notes), so a builder reads each
  ending from the note or the resolution.
- Every side story (Traces to Nowhere included) declares its rules in `campaign/standalones/side/<family>.ts` and build with
  `defineStandalonePage(rules, own?)`: `endings` (each with its resolutions, Campaign Notes, an
  optional `when`, a face card) and `cards` (each earnable card with its `earned(play)` rule) feed the
  shared `standaloneEndings` and `standaloneCards` widgets; labels are
  `standalone_<prefix>_ending_<id>` in `messages/profile/standalones/standalone/side/`. Register the
  rules in `rules-registry.ts` and the builder in `registry.ts`. The parallel-investigator challenges
  are one `CHALLENGES` table feeding `challengeAdvanced` and `challengeScore`; their win and loss
  come from campaign-data `resolutionOutcomes`. Default rows come from
  `standaloneLayout(key, { lead, halves })`, which pairs the widgets that fit so no row is half empty.
  `side-pages.test.ts` checks every rule's resolutions, labels and card codes.
- A side story's Extra questions live in campaign-data curation (`side.json`), with
  `scenarioResolutionOutcomes` wherever a numbered resolution is not a win. An ArkhamCards import fills
  a choose-one by matching ids; anything else needs a hook in `arkhamcards-convert/extras/side.mjs`.
- Bespoke numbers: a builder made with `defineStandaloneBuilder(catalogue, scenario, (plays) => …)` in
  `life/src/lib/campaign/standalones/<id>.ts`, registered in `standalones/registry.ts`; widgets in
  `campaign/profile/widgets/standalone/<id>.ts` (`standaloneWidgets(key, [...], layout)`), listed in
  `profile-widgets.ts` `STANDALONE_MODULES`; renderers via `standaloneRenderers(key, {...})` in
  `components/profile/standalones/standalone/<id>/index.ts`; strings in
  `messages/profile/standalones/standalone/<id>/`. Components take the same `{ blob, ctx }`.

## Player Cards and Investigators pages

These pages read decks, not logs. Their data is the deck career:

- `campaign/decks/deck-career.ts` scans every deck chain in the cards segment: one `DeckEntry` per
  deck, `cardStats` per canonical card (`decks`, `bought`, `cut`, `eligible`), and what each
  investigator's decks ran. `deck-history.ts` joins it at assembly with each campaign's date, listing,
  outcome and fate, into `deckHistory`, `investigatorCareers` and `deckCareer`.
- Count a card under `canonCardCode` and an investigator under `canonInvestigator`
  (`card-identity.ts`), so reprints and parallels never split a count. `canonCardCode` follows the
  data's `duplicate_of` links (Revised Core first); cards that only share a name stay apart.
- Ownership universes come from `ownedCanonCards` read against `cardStats`: what the player owns
  plus what they played. Sums and averages over a set of decks come from `deck-totals.ts` and
  `commitIcons()` (`deck-views.ts`); a record of plays from `play-record.ts`; a renderer reaches the
  investigator career it shows through `careerOf(c)`.
- The bundled card data has no card text, and the profile has no text classifier. The owner removed
  every widget built on one (play roles, deck archetypes, specialties, bless/curse/… theme cards) as
  opinionated and unofficial; work from the card data's own fields (type, class, traits, slots,
  level, keywords like `permanent` or `exceptional`) instead.
- A widget narrows to its page through `scopeOf(c)` in `shared-renderers.ts`: every deck, a class
  (`classFilter`) or one investigator (`c.investigator`, on `/investigators/<name-slug>`). Slices come
  from `deck-views.ts` (`scopedSums`, `decksOf`) and `card-views.ts`
  (`rankedCards`, `topBy`, `topBySlot`).
- Some investigators have widgets of their own, below the ones every investigator's page has: defs in
  `widgets/investigators.ts`, renderers in `investigator-renderers.ts`. Their titles don't name
  the investigator; only a parallel side is named ("… in Parallel Back Decks"). On an investigator's page `cardStatsOf(c)` counts that
  investigator's decks, and `deck-access.ts` says which cards they can use, splash or take as a
  secondary class.
- The `bonded` theme tags the card a deck takes (the one a bonded card's `bonded_to` names), not
  the bonded card. Campaign dates reach deck-side numbers at assembly through `meta.playDates`, so a
  date edit never changes the cards segment.
- A "×N" of decks is a `CardDeckCount`, which opens the widget's one `DecksModal` (a shared
  `DecksModalState`, the renderer passes `decksRunning(c)`). Any other count of decks is a `DecksButton`
  with its own title and `countedDecks(deckSource(c), count, pred)`; `InsightTable` rows carry theirs in
  `decks`. Card squares open theirs too: `cardAction` on the usage grids
  (through `cardDecksContent`). A profile can keep them all closed (`settings.hideCountedDecks`):
  `DecksButton` is then plain text, and anything that calls `modal.open` itself asks `modal.available`
  first and is no button without it; a test looks for both. An investigator with a
  count is an `InvestigatorSquare`, the same square with the count under it; `InvestigatorPortrait` is for
  one without. `deckHistory[].cards` says what each
  deck ran, empty for a deck the profile doesn't list, so those are only counted. Where a deck was
  played is a `PlayedIn` line (investigator strip, campaign icon, difficulty coin, date). Anything that
  names a deck also shows whose it is in a play group's profile: a `MemberAvatar` of the deck's `member`,
  which draws nothing on one person's profile.
- How much of a set was used is a `UsedShare` (one wording, gauge, stars from 75%, 90% and every one;
  `small` with a `label` for a part of the set; `brief` shows only "23/44", `under` puts a thin gauge
  under the line, `lead` puts a heading on it). Shares round down, so 100% means every one. A
  `share` on a `BarList` row or a `StatNumbers` stat earns the same stars (`CoverageStars`). Which of the
  three awards are given is a setting (`coverageAwards`), read through `profileAwards()`. How they show
  is another (`coverageIndicators`: `stars`, `bar`, `border`, `text`), read through
  `profileCoverageIndicators()`. A full share turns yellow only with the 100% award and `text` on.
  `frames` marks the `UsedShare` that is the whole coverage of its box or widget, so the border can show
  its award. A box that should is a `CoverageBox` in place of a `{PANEL}` div.
- A decklist is optional: a deck recorded with only its investigator still counts as a deck. Widgets
  that read lists say how many lists they read and show `decks_no_lists` when there are none.

### Sub-profiles

A player's profile can be switched to its sub-profiles' without leaving the page, so a widget lives on
while its payload changes to another profile's. That keeps what the viewer picked (grouping, filters).
Never start a `$state` from the payload: it would go on showing the profile before. Derive it.

## The player's own names and dates

A campaign's title and a deck's name can be stripped from a profile (`stripPayload`, always in the file
maker, in private profiles when asked), so they are `string | null`. Show a title through
`playTitle(title, code)`, and leave out a line that would repeat the campaign's name; a deck whose name
is null goes by its investigator's card line (an unnamed deck's name is `''`). A new field holding such a
name goes into `stripPayload`; a test searches the file for leaks.

Dates can be stripped too. Every date field then holds its place in the order of them all (1 for the
earliest), so sorting by it still works and showing it is wrong. Show a date through `FinishDate` or
`profileDates()` (`dates.shown`, `dates.text(ms)`), and leave out a date column, or the separator before
a date, when nothing is shown; a test keeps other date formatting out of `components/profile`. A widget
that is nothing without dates skips on `payload.datesStripped`. A new date field uses one of the names
in `DATE_FIELDS` (`strip-payload.ts`); a test searches the stripped profile for timestamps.

## Widget slugs

Every definition has a `slug`, written out by hand: the widget's anchor, so `…/cards/asset#ally-asset-usage`
opens the page at it and clicking its header puts that in the address bar. People's links depend on it,
so it stays when the label changes. A test holds it to lowercase words joined by hyphens, unique among
the widgets a page can hold (`profile-widgets.test.ts`). The frame and the jump are the framework's
(`WidgetFrame`, `widget-anchor.ts`); a widget does nothing for it.

## Log-only mode

Every widget definition declares `nonLog` when it needs data beyond the campaign log (Extra-tab
inputs or decks): `'full'` makes the framework render a placeholder in log-only mode; `'partial'`
means the widget hides its non-log parts when `ctx.logOnly` (e.g. `nonLog` stat groups). Audited
campaigns are listed in `profile-widgets.test.ts`.

## Solo play view

A player's solo play view (`separateSolo`, URL handle `…-solo`, cache key `soloSubjectKey`) is the
same payload built over their solo plays only (`playMode` in `profile-local.ts`), so a widget needs
nothing to work there. With `separateTrueSolo` a third payload, over true solo plays alone
(`soloSubjectKey(code, 'trueSolo')`, the file's `trueSolo` body), backs the True Solo Only switch that
every widget of the five top pages carries (`ProfileWidgets` `soloSwitch`): the framework swaps the
whole payload, so a widget needs nothing for that either. Never add true-solo fields to a payload.

## Campaigns and player cards settings

A profile can hide its campaigns, its player cards (Player Cards and Investigators), or both
(`hideCampaigns`, `hidePlayerCards`). Every widget definition declares what it is read from in its
required `needs`: `'campaigns'`, `'playerCards'` or `'both'` (hidden when either is). A shared
widget passes it as `def()`'s third argument; a campaign's or standalone's own widgets get
`'campaigns'` from `campaignWidgets` / `standaloneWidgets`. Every page passes `needs` to
`ProfilePane` (the home page needs `'either'`), and `shows(needs, settings)` decides. A test holds
each widget's `needs` to its page: campaigns off the deck pages, player cards on them.

A deck-page widget that also shows a few things from campaign records (wins, record, endings,
campaign names) still needs `'playerCards'`, and its view takes a required `campaigns` prop that
drops those parts; its renderer passes `campaignsShown(c)`.

## Conventions

- Never label a number with a raw campaign-log sentence. Give each logged fork a short label and a
  heading in a per-campaign table (`tdc/tdc-views.ts`, `fhv/fhv-views.ts`) and render `StatNumbers`;
  `scenario-views.test.ts` checks the table only reads keys the precompute counts.
- A finale's endings are an `EndingsGrid`: the builder emits `FinaleEnding[]` through
  `tallyFinaleEndings(plays, log, rules)` (`campaigns/define.ts`), each rule naming the `ending` (a
  Campaign Note id or synthetic key) and its `resolutions`, and the widget only labels them
  (`labelledEndings`, `campaigns/campaign/endings.ts`). Never hand-set a kind or test notes
  yourself: a play counts under the one ending `playEnding` (`outcomes/clear-status.ts`) gives it,
  the same one its result and the endings lists read, with the kind from the campaign data. When a
  path records two tagged endings, order them in `ENDING_PRECEDENCE` there; a note that always
  leads into another ending is not tagged in curation at all. A run's outcome (`SideRun`) is
  `endingOf(play)`. `finale-endings.test.ts` checks every ending the log places in the finale is
  counted once, as the endings list counts it, and that `resolutions` only names ids in that
  scenario's resolutions, a combined Return-to version's extra ones included.
- A Return-to play counted in its original campaign is read with the original's scenario ids
  (`foldIntoOriginal`, `records/campaign-family.ts`): `Play.resolution('shattered_aeons')` answers
  for `return_to_shattered_aeons`. Never look up `return_to_` ids yourself. A resolution chip list
  comes from the scenario record (`ctx.scenarios`), which carries the Return-to version's extra
  resolutions; `scenarioMeta` alone has only the original's.
- A count that can be zero is an empty Tally in the blob, never a missing key: `StatNumbers` shows
  a dash for a missing value.
- Give a passport a header card (`headerCards`): the scenario's enemy, ally or artifact. Encounter
  cards missing from `cards.json` (CoB) still have CDN art; pass `label` for their name.
- A profile page is a `ProfilePane`. Links to the pages one step away go in its `nav` (drawn in the
  navigation band with the breadcrumb, from `_framework/profile-nav.ts`), never as tiles in the body.
  Tools that act on the page (customize, read-only notes, status) go to the title bar through
  `usePageToolbar`, so the page itself looks the same to anyone who views it.
- `{#each}` blocks are keyed.
- No `$effect` watchers for derived state; seed `$state` and do work in handlers.
- Comments describe the code as it is and only say what the code cannot: a game rule, a data quirk,
  why a value is scoped a certain way. No history ("now", "previously", "no longer"), no restating
  names, no lists of callers.
- Extra-tab choice labels mirror the ArkhamCards wording verbatim.
- Leave work uncommitted for review.

## Campaign Quirks guide

`life/src/lib/docs/guide/campaign-quirks/en.md` (the "Campaign Quirks" tab at `/guides`) tells
players what the log can't settle for each campaign and what an Extra answer adds. It grows with the
campaign pages: whenever you build or change a campaign page and handle a quirk, append it to that
campaign's `## <campaign-data name>` section in the same change (create the section if missing).
A quirk is anything a player would need to know to get a correct profile:

- a log entry that means two things, or a decision that leaves no entry (CoB's Blood Money R2);
- an ending rule: two endings recorded together (`ENDING_PRECEDENCE`), a note that isn't an ending,
  a kind that differs from what the text suggests;
- an Extra question, and which widget it feeds;
- something a widget reconstructs or infers (PtC's Doubt/Conviction chain, TSK's route from log
  order), and what it can't know (a TSK Key stolen without a log entry);
- something that needs a resolution entered to count.

Write for players, in short plain sentences, and say what to enter. Return-to notes go in the
original campaign's section. `src/lib/docs/campaign-quirks.test.ts` fails when a campaign with Extra
questions, an ending order or an Extra-only ending has no section, so a new one forces a section;
everything else relies on you adding it.

## Before finishing

- `cd life && yarn paraglide-compile` if messages changed, then `yarn check` is at 0 errors.
- `node ../node_modules/.bin/vitest run` passes.
- Any quirk the change handles is in the Campaign Quirks guide.
- The widget reads precomputed fields; no raw `<table>`, hand-rolled tooltip, ad-hoc card `<img>`,
  hand-rolled label or empty state.
- Look at the widget at phone width (393px), not only for sideways scrolling: header rows that
  wrap, tile labels under count badges, lone tiles on a row of their own.
