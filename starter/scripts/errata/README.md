# Errata patch cards

The cards of https://arkham-starter.com/errata, drawn from a list of corrections. Nothing is laid out by hand.

The page shows them by version from the same list, as `.webp` pictures in `static/image/custom/errata/card`. A test fails when a card has no picture there, or a picture no card.

| Command | What it does |
| --- | --- |
| `yarn render:errata:check` | Lists the corrections of the FAQ and the Grimoire that have no card, with their words. |
| `yarn render:errata:preview` | Opens a page with every card, which follows edits as you make them. |
| `yarn render:errata` | Draws every card, for print into `screenshots/errata` and for the page into `static`. `yarn render:errata "Barn"` draws only that one. |

After a new FAQ or Grimoire, run the first, add what it lists to `src/lib/errata/errata.ts`, then run the last.

- **A patch** lies under the original, with its words showing below. `patches` says what kind of card that is. Acts and agendas are wide and so is the front of their patch, everything else is tall. Every back is wide, and shows the cards with pictures from arkham.build. `back: true` is for the other side of a card, like `Act 1b`. Their text is blurred, so sorting the patches doesn't spoil a campaign: `src/lib/errata/text-box.ts` has where each type of card has it.
- **A campaign guide** has one card with all of its corrections, a Return To box included. What doesn't fit goes on to the second side by itself. When all of it fits on one, the second side shows the first page of the guide: save that page from the PDF, 1000 px tall, as `src/lib/errata/guide-pages/<product>.webp`.
- Corrections of player cards get no card, and a reward counts as one. Others left out on purpose are in `leftOut` with the reason, so the check passes over them.

The name, number, symbols and file name come from the card data. Give a `name` when the patch needs more than the card's name, like `Act 1b—A Sacrifice Made`.

Arno Pro and Teutonic have to be installed on the Mac that draws. They aren't free, so they aren't in the repository. Both commands read them from its font folders, so the preview looks right in any browser, Safari included.
