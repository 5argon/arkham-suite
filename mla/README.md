# @5argon/arkham-mla

Data for [Major League Arkham](https://majorleaguearkham.com/) (MLA), a fan-run competitive league for Arkham Horror: The Card Game streamed by PlayingBoardGames. Teams of 2 play seeded standalone scenarios with a fixed card pool and score points on match-specific metrics.

MLA is not official content, so it lives here instead of in `kohaku` or `campaign-data`. It points at their symbols (kohaku's `Scenario` / `StandaloneScenario` values, ArkhamDB card codes), so `starter` and `life` read one source.

```ts
import { mlaSeason, mlaMatch, mlaMetricPoints, mlaBasicWeakness } from '@5argon/arkham-mla';

const s1 = mlaSeason(1)!;
s1.db.matches.map((m) => m.scenario); // curtain_call, the_search_for_kadath, …
const rr1 = mlaMatch(1, 'rr1')!;
mlaMetricPoints(rr1.metrics.find((m) => m.id === 'a_new_emissary')!, 6); // 4 (capped)
mlaBasicWeakness(1, '01002', 'elimination'); // 09125 Quantum Paradox
```

## Files

Per season `n`, in `data/`:

| file | what | from |
| --- | --- | --- |
| `season-n-db.json` | dates, difficulty, taboo, investigator pool with each one's fixed basic weakness, class challenges, stages, matches (scenario, XP, time limit, metrics, tiebreakers), standings | the Rules, Schedule and Standings pages |
| `season-n-en.json` | English text for the ids above: rules, metric names and descriptions (verbatim from the Rules page), secret names, stage names | the Rules page and the overlay |
| `season-n-pool.json` | card pool: card codes and copies, investigators, signatures and fixed weaknesses included | ArkhamSealed, `yarn fetch-pool` |
| `season-n-teams.json` | teams and players, with each player's picture | the Teams page |
| `season-n-results.json` | every team's score per match, per metric, with the video and recap | the recap posts and the Standings page |
| `season-n-decks.json` | every player's deck per match, ArkhamDB-style `slots` with signatures and the fixed basic weakness | the deck showcase in each match video, see `tools/deck-extract/`. `corrected` lists what a person fixed by looking at the frames |

`tools/generate.mjs` inlines them into `src/generated.ts` (`yarn build` runs it). Edit the JSON, never `generated.ts`.

## Matches and metrics

A match is one scored scenario. Season 1's finals are two matches (`finals-1` The Eternal Slumber, `finals-2` The Night's Usurper) whose scores add up.

A metric gives `count × pointsEach` points, `count` capped at `maxCount` or, with `perInvestigator`, at the number of investigators. Yes/no metrics are `maxCount: 1`. `mlaMetricPoints` does this, so an archive can record what happened per metric and get the points. Shared ids (`victory`, `endurance`, `speed`, `class_challenge`, `secret`) mean the same idea in every match.

## How season 1 was read

- **Pool.** ArkhamSealed's promo (`pbg-limited-season1`) gives the same 448 codes for every investigator. The organizer's spreadsheet lists the same cards by name, with typos and wrong levels in 7 cells (`Extenstive Research 1`, `Ghastly Posession 1`, `Grotesque Statue 3`, `Shrivelling 2`, `Custom Ammunition 4`, `Winds of Power 2`, `Contingency`), so the codes come from ArkhamSealed. Quantum Paradox, Daisy Walker's weakness from the elimination on, is not in the ArkhamSealed pool.
- **Taboo.** "Taboo List 2.5 (February 20, 2026)" is ArkhamDB's taboo `010` (dated 2026-02-19 there).
- **Results.** Recaps write a hidden secret as `?/1`. Those points were worked out from the Standings page and listed in `inferred`. Yig Is Our Daddy's Curtain Call recap lists metrics adding to 18 under a total of 19 (the standings say 19 too): `issue: "breakdown_short_by_1"`. Finals deductions ("-1 deduction for a game state infraction") are `penalties`, the Victory points are before the deduction.
- **Class challenges.** The Rules page says Rogue needs 16 or more resources. The stream overlay said 12+ in Round Robin Match 1 and 16+ from Match 2 on, kept as an override for `rr1`.
- **Elimination.** Freelance Police and "Team Smrt Choices" tied on the score and all five tiebreakers, and both went to a three-way final.
- **Decks.** Read from each video's deck showcase (`tools/deck-extract/`). 50 of the 64 passed every check on their own, the rest were corrected by looking at the frames. One deck stays `review` (its skills were never shown). Customizable cards' upgrades are not recorded.
- **Play along.** The site has a PlayAlong page (`links.playAlong`, with a score form) that nothing links to. Its "seeded scenario information" was never written (placeholder sections), so which heretics or locations each match was seeded with is only in the videos.

## Tests

`yarn test` checks the data against itself and against the card data the sites ship (`starter/src/lib/data/cards.json`): scenarios are kohaku values, every metric has text, every result adds up, the round robin ranking follows the totals, decks only use pool cards, and a deck marked `checked` has its required size (30, or 35 with Ancestral Knowledge or Versatile; signatures, weaknesses and Permanent cards not counted) within the match's XP under the season's taboo (Myriad pays once, Exceptional double).
