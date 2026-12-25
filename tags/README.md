# @5argon/arkham-tags

What every Arkham Horror: The Card Game player card does, as tags. Use them to find cards that do the same job as one you know, without searching the card text for words.

Ward of Protection has `cancel-revelation` and `cost-self-horror`, so it is in `c-treachery-handling` and `c-self-horror`, beside the cards that could replace it.

## What a tag is

- **Base tag**: one thing the card's text does, close to the card's own words. Some have parameters, like `heal-horror-you` with `value: 2`. The name starts with its prefix, and prefixes belong to a category, like Enemies and fighting. It has no other name.
- **Inner prefix**: inside a prefix, the tags that go on with the same words, like `cost-action-` in `cost-`. They are listed in `src/tags/inner-prefixes.ts`, one level only, and described by a `### cost-action-*` section of the category's text.
- **Compound tag**: a group of base tags, like `c-thorns`. It is worked out from the card's tags, never written on a card. A member can ask for parameters (`where`) or leave some out (`unless`). A member can also count only beside another tag (`onlyWith`), and a whole compound can ask for one of some tags (`onlyWith`) or none of them (`notWith`). Such a condition may name a compound instead of a tag.
- **Internal compound**: a set of tags that other compounds name in their conditions, like `c-internal-paid-by-no-action` for every way to pay no action. Its name starts with `c-internal-`, and it is in the Internal category, `src/compounds/internal.ts`. A card page leaves it out.
- **Read off the text**: `ability-*`, `keyword-*`, `action-bold-*`, `timing-play-when` and `timing-after-draw-self` follow the text exactly. The pack files write them like any other tag, `yarn import-cards`, `yarn apply-taboo` and `yarn sync-text` fill them in, and `yarn lint-tags` checks them against the text.
- **No tags**: weaknesses, and anything printed outside the text box (icons, health, level, cost).

## Using the tags

Take the JSON in `json/release`. It needs none of this package's code. Every printing of a card is in it.

| File | What it has |
| --- | --- |
| `card-tags.json` | `cards`: each card's tags and compounds. `upgrades`: what each upgrade of a customizable card adds, and the level it takes. `taboo`: cards the latest taboo list changes. |
| `card-tag-parameters.json` | Each card's tags with their parameters |
| `card-tag-taboo-parameters.json` | The same under the latest taboo list |
| `tags.json` | What every tag, compound, prefix, inner prefix and category means, each tag's prefix and inner prefix, and its parameters with their values: enough to draw the directory of arkham-starter.com |

## Changing the tags

The tags are in `src/tagged-cards`, one file per pack. The editor completes tag names, and a wrong one doesn't compile.

| To | Do |
| --- | --- |
| Add new cards | `yarn import-cards` lists those without tags, and `yarn import-cards <pack> <codes>` adds them |
| Retag a card | Edit its pack file |
| Say why a tag is right when it looks wrong | Write a `note` on the tag in the pack file (`{ type: "action-bold-evade", note: "…" }`), or on the card when no single tag carries the reason. Lint takes it as the answer to a warning about that tag, `yarn precedent` and `yarn roster` print it, and the release leaves it out |
| Change a compound | Edit it in `src/compounds/<category>.ts` |
| Add a tag | Add it under its prefix in `src/tags/<category>.ts`, and describe it in `text/en/<category>.md` |
| Group tags under an inner prefix | List it under its prefix in `src/tags/inner-prefixes.ts`, and describe it as `### <inner prefix>-*` in `text/en/<category>.md`. Lint wants two or more tags in one, and words for it |
| Describe a tag better | Edit `text/en/<category>.md`, as below |
| Take a corrected card text | `yarn sync-text` shows the cards the database words differently now. Check their tags, then `yarn sync-text --write` |
| Follow a new taboo list | `yarn check-taboo --list` names the cards, and `yarn apply-taboo` writes their new text and tags |
| Rename a tag, a compound, a prefix or a parameter | `yarn rename <old> <new>`, with `--parameter` or `--prefix` for those, shows every file it would change. Add `--write` to change them |

Then, every time:

1. Run `yarn changes`. It writes `changes.md`: each card that joined or left a tag, a compound or an arkham.life widget, as printed and under the taboo list.
2. Tick the moves that are right. Fix the others and run it again.
3. Run `yarn release`. It builds, runs `yarn lint-tags`, and stops while a check fails or a move isn't ticked.

A tag on a single card is fine when other tags share its prefix, like `uses-x-key`.

## Writing about the tags

`text/en` has a file for each category, with everything said about its tags. arkham-starter.com shows them as they are, and while its dev server runs an edit shows up at once.

```md
### cost-action-spend-ammo

The short description, one paragraph. It is all that lists show (e.g. [.45 Automatic](/card/01016)).

The long one, as many paragraphs as it needs. Link any card like [Flashlight](/card/01087) and readers can hover it. Name other tags in backticks: `cost-action-spend-charge`.
```

An entry named `### cost-action-*` is about every tag whose name starts so.

`parameters.md` explains the parameters: `## value` on any tag, and `### cost-*-spend-resource` under it where it means something more exact. The values are read off the cards, so they are never written.

`yarn lint-tags` finds a tag or a parameter without words, a link to the wrong card, an example that doesn't have the tag, and a tag name that doesn't exist.

## Looking things up

| Command | Shows |
| --- | --- |
| `yarn roster <tag>` | What a tag or compound means, the rulings on it, and its cards. `--by <parameter>` splits them by its values |
| `yarn find "<regex>"` | The cards whose text matches, with their tags. `--with` and `--without` keep those that have or lack a tag |
| `yarn precedent <code>` | The tagged cards worded most like a card |
| `yarn glossary` | Every tag and compound, one line each |
| `yarn corpus` | Every card with its tags, one line each |

The other commands are for tagging many cards, mostly by agents, and the tagging skill explains them: `yarn agree`, `yarn apply-ops`, `yarn digest`, `yarn suggest` and `yarn wording`.

The rules for choosing tags are in `.claude/skills/tag-cards/SKILL.md`, for people and agents alike. `reference/rulings.json` has the decisions on single tags, and `reference/widgets.json` the reviewed card lists of arkham.life's widgets.
