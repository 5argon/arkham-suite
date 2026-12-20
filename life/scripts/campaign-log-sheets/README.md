# Campaign log sheets

The official printable campaign logs, rasterized, with every box marked so the archive editor can
show a recorded campaign filled in on the sheet the players know. The app side is
`life/src/lib/campaign/log-sheet/` (`fill.ts` decides what each slot says, `layout.ts` what to
draw) and `CampaignLogButton.svelte` (the Log tab and the Campaign Archive table).

| path                                                  | what                                                                                                    |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `sources.json`                                        | each PDF's download link and the sheet names of its pages (TDE's two pages are two campaigns)           |
| `rasterize.py`                                        | PDF → `life/static/image/campaign-log/<sheet>.webp` (200 dpi) + `anchors/<sheet>.json`                  |
| `anchors/<sheet>.json`                                | every printed label (vector text in the PDF): text, box, baseline origin, angle, size, font             |
| `life/src/lib/campaign/log-sheet/sheets/<sheet>.json` | the slots: where each piece of data is written on the sheet (hand-marked), and the sheet's `ink` colour |
| `draft-investigators.mjs`                             | fills the `inv.*` slots of a sheet from its labels                                                      |
| `zoom.py`                                             | crops a region with a grid in points, to read positions                                                 |
| `preview.mjs`                                         | draws the slots (or stand-in handwriting with `--sample`) over the sheet                                |

## Units

Every coordinate is in **PDF points from the page's top-left** (y grows downward). A sheet's SVG
`viewBox` is `0 0 <size>`, so slots, label anchors and font sizes all share one space whatever the
image resolution. `size` is 540×540 for the square boxes, 612×792 for letter pages, 396×612 for
Children of Blood.

`angle` is in degrees, clockwise positive (SVG `rotate`). Printed labels carry their angle in the
anchors, so a slot on a slanted card copies the angle of the label beside it.

## Slots

```jsonc
{ "id": "inv.0.player", "kind": "text", "x": 74.3, "y": 94.5, "w": 112, "size": 9, "angle": 0.6 }
```

| kind     | fields                                                                               | drawn                                                                                                                                                                                                                                                  |
| -------- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `text`   | `x, y` baseline start (centre with `align: "center"`), `w` widest it may get, `size` | one line, shrunk to fit `w`                                                                                                                                                                                                                            |
| `area`   | `x, y` top-left, `w, h`, `size`, optional `line` pitch                               | a list, one entry per line, wrapped; overflow shrinks then cuts with "…". Line k's baseline is `y + line·(k + 0.75)`, so on ruled paper `line` is the rule spacing and `y` puts the baselines on the rules; `angle` follows the rules, not the heading |
| `check`  | `x, y` centre, `s` box size                                                          | a tick in the box                                                                                                                                                                                                                                      |
| `boxes`  | `x, y` first box centre, `dx, dy` step to the next, `n`, `s`                         | the first k boxes ticked or filled                                                                                                                                                                                                                     |
| `grid`   | as `boxes` plus `cols`; `dx` steps along a row, `dy` down a row                      | cells ticked in reading order (TSK Time Passed)                                                                                                                                                                                                        |
| `strike` | `x, y` start of the line through the words, `w`                                      | a line crossing the words out                                                                                                                                                                                                                          |

An `area` with `columns: 2` keeps a list in one column while it fits at full size, then splits into
two columns before shrinking (Killed and Insane Investigators). Rotation pivots on the slot's `x, y`
(a second column turns around its area's corner). Any slot may carry `ink`, a colour of its own matching what is
printed around it (brown ticks on TIC's suspects and on the PtC, TFA and Dream-Eaters A scenario
lists), and `glow`, a soft halo of a colour behind its writing so it reads on a dark print (TDC's
glyph words on the rubbing).

### Ids

The id says which data goes there; the campaign's code decides how.

| id                                                                  | data                                                                                    |
| ------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `inv.<0-3>.player / investigator / xp / physical / mental / assets` | the first 4 decks, in deck order                                                        |
| `inv.<n>.supplies` (TFA), `inv.<n>.task` (TDC boxes)                | per-investigator sections                                                               |
| `scenario.<scenarioId>`                                             | a tick when the scenario was played (campaign-data scenario ids)                        |
| `scenario.<scenarioId>.xp`                                          | the experience written beside it (BoA, CoB)                                             |
| `section.<sectionId>`                                               | the entries of a campaign-data log section, as text                                     |
| `section.<sectionId>.2`                                             | where that section continues when the first area is full                                |
| `item.<sectionId>.<itemOrEntryId>`                                  | a tick beside a printed name (keys, suspects, areas, artifacts)                         |
| `count.<sectionId>`                                                 | a number or tally                                                                       |
| `boxes.<sectionId>`                                                 | a count shown by filling printed boxes                                                  |
| `killed`                                                            | killed and insane investigators                                                         |
| `chaosBag`                                                          | the final chaos bag                                                                     |
| `<campaign>.<name>`                                                 | anything only this sheet has (TSK city tags, EotE partner rows, DWL's two route orders) |

## Where the data comes from

| slot                           | record data                                                                                                                                  |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `inv.n.player`                 | the deck's owner among `participants` (hand number in a multi-handed play)                                                                   |
| `inv.n.investigator`           | `decks[n].investigator.investigatorCode` → card name                                                                                         |
| `inv.n.xp`                     | not recorded. ArkhamDB versions carry `xp` / `xp_spent` per upgrade, which misses what the last scenarios earned                             |
| `inv.n.physical / mental`      | `decks[n].trauma`                                                                                                                            |
| `inv.n.assets`                 | cards in the last deck version with an `encounterSet` (story assets, campaign weaknesses), plus weaknesses that weren't in the first version |
| `scenario.*`                   | `scenarioSequence(log, logs)` (a scenario or interlude with any recorded entry), Extra resolutions, minus `__skipped`                        |
| `section.*`                    | the section's recorded entries, as their `-en` text with args filled in                                                                      |
| `count.*`, `boxes.*`, `item.*` | the count / investigatorCount / checklist / partner / keys sections                                                                          |
| `killed`                       | decks whose `trauma.end` is killed, insane or devoured                                                                                       |
| `chaosBag`                     | `__chaos_bag` entries, drawn as token icons                                                                                                  |

Campaign-specific logic, beyond the generic ids:

- DWL: which of the two opener rows gets the ticks follows `openerPositionFromRecord`.
- TCU: At Death's Doorstep ticks both its rows; "A Record of Those Lost" goes with it.
- TSK map tags: London, Kuala Lumpur, Hong Kong and Manokwari from the guide sections or notes that
  write them; Tunguska "59–Z" once Time Passed reaches β; Kabul, Quito, San Juan and Reykjavik
  "14–C" once it reaches ζ (never crossed off: the log doesn't say where Ruses and Reclamation was
  played); "56–Y" in the Bermuda Triangle once Without a Trace is played (Romulus and Remus writes
  it without a note).
- TSK Time Passed letters: Θ, ψ and δ under the spot kept in `hidden.sr_theta_time`,
  `hidden.sr_psi_time` and `hidden.delta_time` (or `delta_time_cutoff` − 10), one `tskc.time.<spot>`
  slot per spot; the editor sets them under the calendar once their note is recorded.
- EotE: seals as their art (they have no names); "MIA" under a missing member's name, struck once
  found; a check by a Resolute one.
- TSK: city tags get their travel code ("50–S" at Hong Kong, "14–C" at Kabul, Quito, San Juan and
  Reykjavik, crossed off again later) from the log entries that unlock them; letters written under the
  Time Passed track (Θ, ψ, δ) also come from entries.
- EotE: a partner who died or went missing is struck through; damage/horror from the partner section.
- FHV: relationship levels fill the boxes; each resident's notes are that section's entries.

- FHV: the Day / Time card is ticked up to the time the log is at, and all through once Fate of the
  Vale is played.
- TDC: a decoded glyph gets its word under it on the rubbing (`tdc.glyph.<rune>`).

Not done yet: TDC's crayon rubbing over the glyph outlines (needs hand-made art).

## Marking a sheet

1. `python3 zoom.py <sheet> x0 y0 x1 y1 /tmp/z.jpg 4` around the part to mark, and read the box
   centres and line positions off the grid. The anchors give printed labels exactly; use them for
   angles and to line slots up with their labels.
2. Write the slots into `life/src/lib/campaign/log-sheet/sheets/<sheet>.json`. Investigator blocks come from
   `node draft-investigators.mjs <sheet>`, with `investigatorBlock.bottom` set to where the
   assets column ends and `columnBottom: { "<column>": y }` for a column something covers (a
   paper clip, a notepad ring). It rewrites only the slots it makes; hand-marked `inv.*` slots stay.
3. `node preview.mjs --out /tmp/p <sheet>` and `--sample`, look at both, adjust.

Rasterizing needs PyMuPDF and Pillow (see `rasterize.py`); the previews use `sharp` from the repo.
