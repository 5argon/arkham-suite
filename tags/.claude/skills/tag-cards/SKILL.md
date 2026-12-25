---
name: tag-cards
description: >-
  Tag Arkham Horror LCG player cards in this package (@5argon/arkham-tags) with the game-effect
  taxonomy, and judge what a change to a tag or compound moves. Use when new cards need tags, from a
  handful to a whole cycle, or when a tag, its parameters or a compound changes.
---

# Tag Arkham Horror LCG player cards

Tag each card by the **game effects in its text box**, never by its printed stats (skill icons, health,
sanity, level, cost), which a search asks as fields. Use only tags that exist. An effect no tag fits goes
on the **noFit list** for the user.

## What the tags are for

A player goes from a card they know to **cards that do the same job**, or browses by function. arkham.life
builds its widgets on them. So ask of every card: *would a player holding it reach its peers through its
tags and compounds?* Ward of Protection has `cancel-revelation` and `cost-self-horror`, which put it in
`c-treachery-handling` and `c-self-horror`, the two families a player replacing it would browse. A card
whose main job leads nowhere is under-tagged. A card listed where a player would be surprised to see it is
mis-tagged.

## Steps

Commands run in `tags/`.

1. **Bring the cards in.** `yarn import-cards` lists the player cards without tags.
   `yarn import-cards <pack> <pack code or card codes…>` adds them to `src/tagged-cards/<pack>.ts`,
   beside the cards it has. Cards missing from the list aren't in the site's card database yet: see
   `cards-json`, whose `preview/` takes cards typed in from an article.
2. **Learn the tags.** `yarn glossary`, then read `reference/_tag-glossary.md` whole: the rulings that
   apply everywhere, and a line per tag and compound. Read this file's rules too. Don't read
   `_taxonomy-digest.md`: it is seven times as long, for a pass over the whole game.
3. **Tag twice.** Give the cards to two fresh agents that don't see each other's work, 15 to 20 cards
   each at most, with "One card at a time" below. Each returns ops as JSON, and its noFit list. For one or
   two cards, do both readings yourself, the second from the text alone.
4. **Settle.** Save the two answers outside the repository and run `yarn agree a.json b.json --out
   agreed.json`. It keeps what both gave and prints what only one did. Decide each of those by the
   definition and the rulings, and add the right ones to `agreed.json`. Where both readings were sure and
   the definition doesn't settle it, ask the user.
5. **Apply.** `yarn apply-ops agreed.json --check`, then without `--check`.
6. **Check.** `yarn lint-tags`: fix every ERROR and WARN. A WARN that is right as it is takes a `note` on
   the tag it is about, saying why (`{ type: "action-bold-evade", note: "…" }`), or on the card when it is
   about the whole card. `yarn wording --pack <pack>` lists cards worded like others but tagged apart: read
   each pair.
7. **Judge what moved.** `yarn changes`, then "Judging what moved" below.
8. **Report** the cards with their tags, what only one reading gave and how it was settled, and the noFit
   list. `yarn release` once the user agrees.

## One card at a time

1. Read the whole text and say what the card does in your own words, before thinking of tags.
2. `yarn precedent <code>` shows other levels of it, the cards worded most like it with their tags, and
   the rulings on those tags.
3. Pick candidates for each effect, cost, condition, restriction and timing. Look them all up at once:
   `yarn roster <id> <id> … --head 5` gives each one's description, parameters, rulings and first members.
4. Keep a tag only when its **definition** fits, and you can name a card that has it for the same reason.
   Without such a card, either the definition plainly fits (say "first member") or it goes on noFit.
5. Write the card as an op, in plain objects:
   `{ "code": "60556", "name": "Hunting Dog", "note": "why, for tags that aren't plain", "add": [{ "type": "cost-reaction-exhaust-self" }, { "type": "location-move-investigator-self" }] }`

### Judge by the definition, not by a word

Almost every mistake here came from matching a word on the card to a word in a tag's name.

| Card text | Wrong | Right |
|---|---|---|
| "place the looked-at card on the **bottom**" (it looked at the top) | looking at the bottom | `deck-look-place-bottom`, moving a looked-at card there |
| gun: "spend 1 ammo: Fight" | `cost-action-spend-charge` | `cost-action-spend-ammo` |
| "Cancel all of that card's **effects**" | `cancel-encounter-draw` | `cancel-encounter-effect`: the draw isn't canceled |
| On the Hunt: "**Instead**, search the top 9…" | `cancel-encounter-draw` | a search: the draw is replaced |
| "discard all cards in your threat area" | a cancel | `discard-treachery-in-play` is for a treachery named as one: not this either |
| "place 1 of **your** clues on your location:" | `clue-place-your-location`, a benefit | `cost-reaction-spend-clue`, a cost |
| "Move that investigator **to** a connecting location" | `target-investigator-connecting-location`, one who is there | a `location-move-investigator-*` |
| "an enemy engaged with **another** investigator" | `enemy-engage-with-you` | `target-enemy-engaged-with-another` |
| a boost that ends with the round | `stats-mod-boost-constant-*` | `stats-mod-boost-lasting-*` with a `duration-*` |

## Rules of the tags

**A plain tag reads like the card's words**, split up and made a little consistent. When the words name a
different thing it is its own tag, even where the rules nest one in the other: "When Rookie Cop is defeated"
is `timing-defeated`, though a defeated card leaves play. Grouping them is a compound's job
(`c-leaves-play`). A parameter narrows the same words (an amount, a token), it never renames them.

**A tag is** an effect, a cost (before the colon), a condition or restriction, or a timing window that the
card states. It is not a word that appears, nor something you infer.

**Never written by hand**: compounds (`c-*`). **Written, but never chosen**: what `src/derived.ts` reads
off the text, `ability-*`, `action-bold-*`, `keyword-*`, `timing-play-when`, `timing-draw-self`.
`yarn import-cards` writes them for a new card and lint `text-tags` keeps them matching the text. Add an
`action-bold-*` yourself only for an ability that performs the action without the bold word (Doppelgänger),
with a `note` on it saying so. A card that has you TAKE an action is `action-take-immediate`.

**Weaknesses are never tagged**, signature, bonded or basic. Cards that deal with weaknesses are.
**Investigators** get few tags, for what a player would look for.

**Words that mean something in the rules** (`rules.html` has the full reference; check it whenever a tag
hinges on one):
- Forced is mandatory. A triggered ability has an icon: [action], [free], [reaction]. The card data
  writes [fast] for [free], and the texts in the pack files have both: the game has no fast icon. Fast is a
  keyword. A timing window says nothing of these, so its tag doesn't either.
- Weakness and Elite are not traits. A trait is what is printed in the trait line.
- "Search" is only for text that searches.

**Families that get confused**
- `cancel`: keeps something from happening. Removing what is in play is `discard`. Ignoring, in that word,
  is `ignore`.
- `buff`: a status on YOU ("Enemies cannot attack you"). On an enemy it is `enemy`.
- `cost`: the icon picks the family, then the kind of use: ammo, charge, supply, secret, resource and clue
  are different tags.
- `uses`: `uses-x-*` printed, `uses-replenish` refilled up to a limit, `uses-support-*` on OTHER
  cards, `uses-self-place` on itself: putting one back, building up a printed "Uses (0 charges)", or
  resources placed on it "as evidence", which are uses of that type with or without a Uses keyword.
- `target-*-connecting-location`: something AT a connecting location, never a move there.
- `trait-support-*`: the card helps that trait. Having the trait is not enough. A card naming several traits
  ("a [[Spell]] or [[Ritual]] asset") has a tag for each one.

**Parameters**
- Write every parameter the definition requires: one ending in `?` can be left out. A variable amount is `"dynamic"`.
- Never two identical tags. Two abilities doing the same thing: one tag. A base and a bonus of equal size
  (+1, then +1 more): one tag with the total, and the condition's tag. "N or M **instead**": two tags, one
  for each value.
- Never work out a total that depends on how many times the player does something. "+2 for each token added" is
  `"dynamic"`, even when the card caps the tokens at 3: nothing on it says 6. An upgrade that only allows more
  of the same gets no tag for that (Runic Axe's Ancient Power). The one exception is `totalDamage`, on
  `action-additional-attack` and on a `damage-to-*` tag of damage beside the card's own attack: the most damage
  one enemy can take from all the card's hits, so it is found beside single big attacks.
- "+N skill value" on the card's own test is a boost of each skill that test can use: "Evade. You may use [willpower]
  instead of [agility] and get +1 skill value" is `stats-mod-boost-in-test-agility` and `-willpower`, never `-any`.
  "Either use your [willpower] or get +1 [agility]", then "+1 skill value": willpower 1, agility 1 and agility 2.
  `-any` is for a test the card doesn't set: Lucky!, String Along, "while attacking".
- The same effect for different skills or actions differs by its parameter (`action`).
- A parameter that holds several words (`several of` in `yarn roster`) has all that the text names in one tag:
  "a [skull], [cultist] or [tablet] token" is `chaos-reveal-token` with `token: ["skull", "cultist", "tablet"]`.
- A customizable card is tagged for its upgrades too: `"upgrade": "<name>"` on each tag an upgrade gives. A
  value it prints higher is a second tag, beside the printed one.

## Judging what moved

Run `yarn changes` after tagging cards, and after ANY change to a tag, its parameters or a compound. It is
plain code, no judgment: it compares with the last release and writes `changes.md`, with every card that
joined or left a tag, a compound or a widget of arkham.life. The widgets were designed by hand, each for
one purpose its `why` states, and their lists were reviewed, so they are the best test there is: a card
that leaves one was put there for a reason.

For each move, read the card's text and what the list is for, and decide which it is:
- **A fix**: the card joined and belongs, or left and never belonged. Tick it and write why after the
  line, in one sentence about this card. "Follows from the compound" is not a reason.
- **A break**: leave it empty, then fix the tag, its parameter, or the compound's `where` / `unless`, and
  run `yarn changes` again. Ticks stay.

A new card that joins no widget or compound at all, or a surprising one, usually has a wrong or missing
tag. Don't tick "all of these are right" without a reason for each move in the group. When you made the
change yourself, give `changes.md` to a fresh agent that hasn't seen why you made it. A move you can't
decide goes to the user. `yarn release` refuses while a move isn't ticked.

A removed or renamed tag or compound is one move, not one for each card, and so is a parameter renamed with
the same values. All of them are the user's call.

A renamed tag that a widget still asks stops the run. `yarn rename` writes the new id in the widgets' rules
and in arkham.life's code; after a rename by hand, write it in the rules of `reference/widgets.json` and in
arkham.life's `card-filters.ts`.

## A new taboo list

A card whose text the latest list changes has a second box in its pack file, `taboo`: its whole text and
all its tags under the change. arkham.life counts cards as printed, as the list has them, or both, so
every check here looks at each card both ways. A move that happens in only one says "as printed only" or
"under the taboo list only".

1. Put the new `taboos.json` in `starter/src/lib/data` and `life/src/lib/data`.
2. `yarn changes` stops and names each card without a box, boxed against another wording, or no longer
   changed. `yarn check-taboo --list` prints them all.
3. Write the boxes as JSON and run `yarn apply-taboo <boxes.json>`: the whole text under the change with
   ALL its tags, `"same": true` when no tag changes, or `"remove": true`. Read the card again as a whole: a
   box is never an edit of the printed tags.
4. `yarn changes` again, and judge what moved.
5. In arkham.life, `yarn widget-cards`: the cheaper, costlier and forbidden lists are about price and
   limits, which no tag says, so only it sees them. Then `yarn widget-cards:accept`.

When you change a printed tag of a card that has a box, change the box too. "As printed only" on such a
card usually means it was forgotten.

## When a ruling is made

Whenever the user rules on a tag, or you settle a doubtful case, add it to `reference/rulings.json` under
the tag's id at once: the rule and its reason in a sentence or two, with cards as examples, not the story of
how it came up. A card that looks like a member but isn't goes in `notMembers`. Everyone who looks the tag
up sees it.

A reason about one card's tag, not the whole tag, is a `note` on that tag in the pack file instead: `yarn
precedent` prints it under the tag of every look-alike card, and `yarn roster` lists each member's note. A
note never ships with the release.

## New tags and compounds

Only when the user agrees. A tag's name is `<prefix>-<meaning>`, in the card's words. It is the only name it
has: players read it and type it as it is. Add it under its prefix in `src/tags/<category>.ts` with the parameters
it takes, and describe it in `text/en/<category>.md`.

Those texts are what players learn the tags from, and the owner rewrites them. The first paragraph is one
plain sentence, with one real card as the example only when the tag has few cards (under 10): in a bigger one
any example is arbitrary, so it has none. The rest says what it is not and which tag that is, naming cards
where they mark that line, and can go as deep as it needs. Don't restate the first paragraph in the second. Link a card as `[Knife](/card/01086)`, name a tag in backticks,
and write no em dash. Lint checks the links, the names and that an example has the tag. `README.md` in this
package has the format. Never reword a text the owner wrote unless asked.

Compounds are in `src/compounds/<category>.ts`. A member can ask for parameters (`where`) or leave some out
(`unless`), or count only beside another tag (`onlyWith`). A condition that would list many tags names an internal
compound instead (`c-internal-on-a-test-result`, in `src/compounds/internal.ts`), so it reads as one idea and has
words of its own; lint forbids conditions that lead back to their compound. When a compound takes in a card that doesn't belong, look for the one member that is
too broad, and narrow or split it. A compound that only renames a tag, or repeats part of another, isn't
worth having.

## Changing the taxonomy

Renaming, splitting, merging, or giving a tag a parameter changes what players type, so each one is the user's
call. Look before proposing, change with the tools, then judge what moved as above.

**Look**
- `yarn roster <tag> --by <parameter>` splits a tag's cards by a parameter's values, and counts those that leave
  it out. Use it to see whether a parameter is worth having, or a value is worth its own tag.
- `yarn find "<regex>" [--with <id>] [--without <id>]` lists the cards whose text matches, with the matching
  sentences and their tags. `--without` finds the cards worded like a tag's members that lack it, before a tag
  is widened, narrowed or split. A `*` in an id takes every tag named so.

**Change**
- `yarn rename <old> <new>` renames a tag or a compound; `--parameter <old> <new> [<tag>...]` a parameter, of the
  tags named or of every tag that takes it; `--prefix <old> <new>` a prefix. Without `--write` it shows what it
  would change. It edits the definitions, the pack files with their taboo boxes, the compounds, the names in
  `text/en`, the rulings, the widgets' rules and the sites' code. Only names change: the
  owner's words stay as they are.
- Read its "For a person" list and settle each one: a wildcard entry (`### cost-*`, a ruling on `x-*`,
  `baseTagsStarting`) that covers one name and not the other, a mention in prose outside `text/en`, a ruling
  that still says the old name in its own words, the words of a parameter that its other tags still read.
- Then `yarn build`, `yarn changes`, tick, `yarn release`, `yarn digest`, and `yarn widget-cards` in `life`,
  accepted only after the release.

**Names**
- A tag's name is in the card's words, or the rules' when the rules have one: constant, lasting effect, delayed
  effect, type of uses. One plain name, never two synonyms stacked.
- A prefix says what its tags share. `skill-icon-gain` is in `skill-icon`, not in a prefix named after when it
  happens.
- An inner prefix gathers the tags of a prefix that go on with the same words (`cost-action-` in `cost-`). It is
  listed in `src/tags/inner-prefixes.ts`, never found from the names, so a new tag joins one only by its name
  starting so. The Tag Explorer shows a prefix's tags in the order `src/tags/<category>.ts` declares them:
  declare a new one beside the tags it is learned with (`chaos-bag-return-bless` after `chaos-bag-remove-bless`,
  `recursion-skill` after `recursion-event`). A tag alone under a prefix is named the prefix itself (`marker`, `delayed-effect`).
- `-self` at the end is this card itself (`ready-self`, `cost-effect-discard-self`). Damage and horror you take
  are the verbs `self-damage` and `self-horror`.
- A compound is named after what its members share. One that gathers a cost across its timings leaves the
  timing out and may start with `cost`: `c-cost-discard-self`.
- A parameter's name says what it holds, read alone beside its tag: `usesType`, `toOthers`, `resourcesPerPoint`
  beside `valuePerPump`. A bare `per` or `other` reads broken. A short word stays where it reads like the card:
  `limit-trait` with `per: location` ("Limit 1 Trap per location").
- A value is a parameter only when each value has few cards and nobody wants one on its own: the chaos token
  symbols are `token` on `chaos-reveal-token`. Skills, popular traits and uses types are tags of their own
  (`trait-support-*`, `uses-x-*`), even where one has a single card: a guessable cell of a family is
  worth having. Never merge a family because it has many names or few cards.
- A parameter narrows a tag to the one kind its card names, and is left out for any: `auto-success` with
  `action`, `test-difficulty-condition` with `is`. A card that names two kinds has the tag once for each.
- Tags for the same condition on different actions follow their siblings: `commit-during-attack`, `-evade`,
  `-investigation` and `-parley` take any test of that kind, `commit-during-basic-action` only one that says
  basic.
- No capitals for emphasis in the texts: "more", not "MORE".

A new tag or parameter gets words in `text/en` for the owner to rewrite, as in "New tags and compounds".

## Going over many cards

For a whole pack or the whole game: `yarn corpus` writes one card per line to search, `yarn find` searches
the card text with each card's tags, `yarn suggest --pack
<pack>` lists tags a card's look-alikes have and it lacks, `yarn roster <id>` without `--head` gives every
member, and `yarn digest` writes the full digest. Split the cards among fresh agents with the glossary, and
have them return ops in their final message. Check each claim against the card's text before applying it.
