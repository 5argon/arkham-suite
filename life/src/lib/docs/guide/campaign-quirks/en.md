---
title: 'Campaign Quirks'
order: 8
---

<!-- Maintained alongside the campaign pages: when a change handles a campaign's quirk, it adds it to
     that campaign's section here (see the campaign-widget skill). Sections are campaign-data names;
     campaign-quirks.test.ts requires one for every campaign with Extra questions or ending rules. -->

Your profile is compiled from each campaign's log. Most campaigns record everything the widgets need.
Some don't: a log entry can mean two things, or a decision leaves no entry at all. This page lists
those cases per campaign, how the profile decides, and what an answer in the **Extra** tab adds.

## Every campaign

- **One ending per play.** A play's result is the one ending its log reaches. When a finale records
  two endings in a row, the later one counts. The endings lists and the finale widgets count the
  same way.
- **Wins, losses and Succeed / Failed** are our own reading of each ending and resolution. Compile
  Settings can hide them: see [Interpreted Outcome](/guides/compile-settings#interpreted-outcome).
- **Drafts count for nothing.** A campaign marked as a draft is in no statistic until you untick it.
- **Resolutions and Victory Display** are Extra inputs. A blank box means "not recorded", which is
  not the same as 0. A blank resolution is read from the log where its notes name one.
- **Log-only Mode** (in Compile Settings) hides everything that needs an Extra answer.
  [Log-only Mode](/guides/log-only-mode) lists what each campaign's log tells.
- **Return to.** With **Combine recorded Return-to campaigns with their original campaign** on, a Return-to play counts as a play of its original
  campaign, in the original's scenarios. A resolution only the Return-to version has joins the
  original's list. With it off, the Return-to box keeps its own pages.
- **Decks.** A deck counts as the investigator on its front. Picking a 2026 Core Set front for an
  original investigator makes it the 2026 one, who is a different investigator with the same name. A
  parallel front or back still counts as the investigator's own.
- **"Win the campaign" achievements** are earned only by a play whose ending is a win, as the
  endings lists read it. A loss, a special ending or an unrecorded ending earns none of them.

## The Night of the Zealot

- **Lita sacrificed** at The Devourer Below (R3) is a special ending, not a win.

## The Dunwich Legacy

- **Lost in Time and Space** can end with no resolution while you are at Act 4. The investigators win
  the campaign but are never seen again, and the log records nothing for it. Answer _Act reached
  when it ended_ with Act 4 so the play counts as that win.
- **Two endings read almost the same.** "Yog-Sothoth tore apart the barrier between worlds" is
  Where Doom Awaits R2, which ends the campaign one scenario early. "Yog-Sothoth tore apart the
  barriers between worlds" is Lost in Time and Space R4. Both are losses and are listed as two
  endings.
- **The Miskatonic Museum** asks how you got in. The museum widget shows it.
- Return to The Dunwich Legacy asks the same two questions.
- **The Gang's All Here** ticks each character who survived, from the log. It is earned once every
  one is ticked, over as many plays as it takes.
- **Eureka!** is ticked by hand, but a deck holding an identified Strange Solution earns it without
  a tick.

## The Path to Carcosa

Many widgets here rebuild a play from pieces. The more you answer, the fewer gaps.

- **Doubt and Conviction.** The log records most marks but not all. A Phantom of Truth (the vision),
  The Pallid Mask (how Act 2 advanced) and Black Stars Rise ask for theirs. Without them the chain has
  holes and the lean can be wrong.
- **Chaos tokens.** The special tokens in the bag for each scenario follow from the resolutions
  before it. The Last King's mix comes from Curtain Call's Act 2b, which is an Extra answer.
- **Scenario versions** are worked out. The Unspeakable Oath's Act 2 depends on the onyx clasp. A
  Phantom of Truth's Act 1 depends on your lean. The Pallid Mask's Act 2 uses your answer, else the
  lean. Echoes of the Past follows the player count and needs its resolution entered.
- **The Stranger.** Curtain Call adds its marks from the log. Defeats in later scenarios are Extra
  counters. Dim Carcosa's starting doom is worked out from your marks on arrival.
- **Hastur's version** at Dim Carcosa decides which Hastur you defeated. Answer it in Extra.
- **The dinner party.** The log records whom you interviewed. Whom you slew, and where, are Extra
  answers.
- **Weaknesses** drawn at The Pallid Mask and Black Stars Rise, and who drew them, are Extra pickers.
- **Carcosa merges with our world** at Black Stars Rise (R3) or at Dim Carcosa (R4) with the same
  log entry. Enter Dim Carcosa's resolution so a merge there shows in the finale.
- **First Steps** ticks each VIP interviewed in The Last King, from the log. It is earned once every
  one is ticked, over as many plays as it takes.

## The Forgotten Age

- **Turned back time** at Shattered Aeons is not an ending. The play goes on to Turn Back Time. The
  finale shows sealing the Relic of Ages forever (R5) instead.
- Poisoned investigators, Eztli replays, damage on the Harbinger of Valusia, whom you consulted,
  when Ichtaca confronted you, the Yithian aftermath and the final depth at The Depths of Yoth are
  Extra answers. Each feeds its scenario's widget.
- **Where a deck was poisoned** is read from its versions: the first version holding Poisoned is
  the upgrade after the scenario that poisoned it. It is read only when the deck was upgraded once
  after each story scenario; otherwise the poisoning has no scenario.
- **Supply points left unspent** count each investigator's points (10, 7, 5 or 4 at the start and 8,
  5, 4 or 3 at Threads of Fate, by the number of investigators) less what the Extra answer says they
  purchased. Only the purchases with an answer count.
- **He's Got a Point** and **Valusia Sounds Great** are ticked by hand, but saving the Yithians
  (R3) or the serpents (R2) at Shattered Aeons earns them without a tick. Siding with Alejandro or
  Ichtaca and losing still needs the tick.
- **Who Needs Any of This Junk?** is read from the supplies of every investigator: none purchased, in a
  won campaign. Return to The Forgotten Age's Sticky Goop, Key of Eztli and Mysterious Scepter are
  earned, not purchased, and don't count.
- **We Have an Understanding** is ticked by hand, since damage on the Harbinger can be healed off.
  Ticking it warns of a missing prerequisite when the log shows damage left on the Harbinger.
- **Watch Them Unravel** is read from Threads of Fate's four act decks: Alejandro rescued, the relic
  found, a bond forged with Ichtaca and another expedition recruited.

## The Circle Undone

- **Before the Black Throne** R4 records Azathoth slumbering and then signing the Black Book. It
  counts as the Black Book. R2 counts as joining the Pipers.
- **Union and Disillusion** can end the campaign early with the Lodge's true work begun. It is a
  special ending.
- **Twist of Fate** versions are counted only when Before the Black Throne's resolution is entered.
- Return to The Circle Undone's R6 also lulls Azathoth to sleep and counts as Azathoth slumbers.
- **'Member These?** and **Case Closed** tick each memento discovered or person saved, from the log.
  Each is earned once every one is ticked, over as many plays as it takes.

## The Dream-Quest

- **Where the Gods Dwell** records escaping or banishing Nyarlathotep, then the dreamers' fate. The
  fate is the ending. Banishing him and waking up is the best one. Staying in the Dreamlands or
  going beneath the monastery is bittersweet.
- **The Search for Kadath** asks on the Extra tab which region was sailed to first, second, third
  and fourth. The log only records which regions were reached. Without the answers, the order the
  log has them in is used.
- **Where the Gods Dwell** counts the plays that arrived while *the black cat knows the truth* and
  *the investigators possess the Silver Key*. Only then does Nyarlathotep's true shape appear.

## The Web of Dreams

- **Weaver of the Cosmos** records destroying the bridge, then the dreamers' fate. The fate is the
  ending. Never escaping is a loss.

## The Innsmouth Conspiracy

- **Into the Maelstrom** records several notes in a row. Escaping Y'ha-nthlei is not an ending.
  Thwarting the plot is a win. Agent Harper's act card in the victory display after the alignment
  was shattered is the best ending. With the Earth flooded, the act card gives the "at what cost"
  endings, which are special.
- **The horrible truth** is recorded by the epilogue. A play with the other 14 memories that ended
  with Agent Harper's mission complete or the riches of the deep lost forever counts it even when
  its log stops before the epilogue.
- **Elementary, Dear Dawson** counts the right guesses at The Vanishing of Elina Harper's
  accusation. The log only keeps that count from an ArkhamCards import. Otherwise check the
  achievement by hand.
- **Wake Up** ticks each memory a play recovered. It is earned once all 15 are ticked, over as many
  plays as it takes.

## Edge of the Earth

- **City of the Elder Things** comes in versions the log doesn't name. Answer _City version_ in Extra.
- The City, Mementos and Fatal Mirage widgets use Extra data.
- **The Heart of Madness, Part I** has no Succeed or Failed. What counts is how many seals were
  active on The Gate of Y'quaa when it ended, which you draw under _Seals Placed_ at The Other Side.
  Its widget counts plays by seals placed, and how often a seal was used improperly.
- **There and Back Again** ticks each survivor whose name a play's log didn't cross off. It is
  earned once all 9 are ticked, over as many plays as it takes.
- **Supplies Recovered** are counted in **Ice and Death** whether or not they were crossed off
  later. **To the Forbidden Peaks** reads a supply still on the log as brought up the mountain, and
  one crossed off as lost on the way.

## The Scarlet Keys

The Scarlet Keys leaves the most to work out. Many widgets can only fill in what the log proves, so
expect gaps without Extra answers.

- **Enter your logs in play order.** The route you took is read from the order of the entries.
- **Who took a Key** depends on the resolution of the scenario that hands it out. Many resolutions
  record the same "haven't seen the last of…" note whether you won or lost. Enter each resolution.
- **A Key can be stolen later** without anything in the log. Counts show that you took a Key, not
  that you still had it at the end.
- **Time.** Each scenario's version or time level is an Extra pick. At Dead Heat the late level and
  R5 imply each other, so entering one fills the other.
- **The chaos bag.** Three swaps of Tablet and Elder Thing leave no log entry: travelling to London
  in Riddles and Rain, what you told Oficial Bolívar in Sanguine Shadows, and Thorne's Raw Deal in
  On Thin Ice. Answer them in Extra.
- Dead Heat's rescued and slain civilians, Sanguine Shadows' targets, the revealed token of Dealings
  in the Dark's Act 2 and Desi's back side at the Congress of the Keys are Extra answers.
- **Heart** ticks each key a play collected. It is earned once all 11 are ticked, over as many plays
  as it takes.
- **"I'm Just Here for the Local Cuisine"** is ticked by hand. Ticking it warns of a missing
  prerequisite when the log shows Sanguine Shadows or Dancing Mad was never played, or Dead Heat
  skipped to R5, since each has a café the achievement needs. Tokyo and Kuala Lumpur leave nothing
  in the log to check.

## The Feast of Hemlock Vale

- **Day and night.** The log never records when you played each scenario. Set the day and phase of
  each one in Extra for the Day/Night Schedule. The two fixed night scenarios are read from the log.
  An ArkhamCards import fills the day and phase in from the campaign's own day count.
- **Unshattered** is earned once your plays, together, have reached every ending of Fate of the
  Vale, the loss included. The play that reached the last of them is the one counted.
- **Dancing Queen** is earned by a play that recorded a shared dance with at least 4 residents at The Second Evening, Helen Peters included.
- **Colour Outside the Lines** is earned by a play that reached an ending with nothing recorded from The Twisted Hollow or The Longest Night.
- **Captivating Scream** is earned by a won campaign with Patrice Hathaway among its investigators.
- **Residents met.** A villager counts as met in a scenario when their Codex entry was read there.
  Each scenario with villagers asks in Extra whose Codex entry was read. The log can't say: a Codex
  entry that was read and one taken off the list because the villager wasn't there look the same.
  An ArkhamCards import fills the answer in from the Codex picks.
- The Argument at Hemlock House, confronting or hiding from Mother Rachel and the damage on the
  Captives at the end are Extra answers.
- **Best Friends Forever!** ticks each resident who reached Relationship Level 6, from the log. It
  is earned once all 5 are ticked, over as many plays as it takes.

## The Drowned City

- **The best ending** is halting Cthulhu's awakening at Sepulchre of the Sleeper, which ends the
  campaign early. The Doom of Arkham's endings are plain wins.
- **Side tasks** are picked in the Logs tab, beside each investigator's task progress.
- **Task stories**: a scenario that reads a task's story ("If an investigator has the … task") counts
  every play of that scenario where the task was taken. The investigator who read it is the one the
  task was picked for. Without those picks, the log only says the group took the task, so the play
  counts with no investigator.
- **A missed glyph** is one its scenario could have translated in a play that finished that
  scenario.
- **Obligations** ticks a task for each play that finished the campaign with that task completed.
  It is earned once all 8 tasks are ticked, over as many plays as it takes.
- **With Your Powers Combined…** ticks each artifact earned, from the log. It is earned once all 6
  are ticked, over as many plays as it takes.
- **Empty Handed** is read from the artifacts earned: none but the Horror in Clay. An artifact
  crossed off at The Doom of Arkham, Part 1 still counts, since that comes after returning from
  R'lyeh.
- **Season Two** is ticked by hand, but a Hard or Expert play of four investigators from four
  earlier campaigns earns it without a tick, more decks for a replaced investigator included. An
  investigator counts for the campaign whose box it came in. One from a starter deck, a novella, a
  promo, The Drowned City's own box or the 2026 Core Set counts for none, and The Dream-Eaters is
  one campaign.

## Children of Blood

- **Blood Money** R2 records "failed to stop the children of blood", the same entry a defeat records.
  From the log alone it counts as a loss. Enter Blood Money's resolution as R2 to count it as the
  win. The two show as separate endings with the same text.
- Whether an investigator had The Blood Blight is an Extra answer.
- **New Horizons** asks whether the investigators searched during the day or after dark, the choice
  its setup makes. An ArkhamCards import fills it in. River of Blood, New Horizons and Blood Money
  are each split by difficulty, since each difficulty has its own cards, and by the number of
  investigators, since 3 or 4 bring more encounter sets.
- **Waterfront Wet Work** ticks each difficulty a play completed the campaign on. It is earned once
  every difficulty is ticked, over as many plays as it takes.
- **It's Part of My Backstory** is ticked by hand for each investigator. It is earned once both are
  ticked, over as many plays as it takes.
- **Trophy Collector**, **Filing Paperwork** and **Thanks for Your Vote** are ticked by hand, but a
  deck holding Fang of Zburamoarte, Forged Permit or Sanguine Song, or the Charlie Kane ally earns
  them without a tick.
