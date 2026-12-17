---
title: 'Log-only Mode'
order: 9
---

<!-- The tables come from campaign-data (src/lib/docs/log-only-mode.ts) and log-only-mode.test.ts
     fails until they match it, so after a campaign-data change paste the table the test prints.
     The versions and Extra questions lines are kept by hand. -->

**Log-only Mode** is in [Compile Settings](/guides/compile-settings#log-only-mode). It shows your
profile as a player who keeps only the campaign log would see it, on paper or in ArkhamCards without
the Extra tab. This page lists what each campaign's log tells on its own.

## Every campaign

- **Resolutions.** The log has no line for the resolution you reached, but most resolutions write
  notes of their own. When a play's notes fit one resolution only, that resolution counts as reached.
  When they fit a few that all succeed or all fail, the play counts as succeeded or failed and no
  resolution lights up.
- **Outside Log-only Mode** the Extra tab's resolution counts first. The log's fills in only where
  the Extra tab is blank. The Extra tab itself is never filled in for you.
- **Never from the log:** the victory display, the Extra questions and scenarios marked as skipped.
  A widget made only of these leaves the page, and one that mixes both keeps only its log parts.
- **Side-stories** played inside a campaign still count as played, but their resolution, victory
  display and choices are not read. **Standalone Usage** shows no resolutions.
- **Rewards.** An Extra answer earns no reward card: Chosen of Zburamoarte from Blood Money's
  question and Aziza Steer from Traces to Nowhere's. The Earned Story Assets/Weaknesses box still
  counts, so The Blood Blight in a box after Blood Money's R1 unlocks Chosen of Zburamoarte. A ticked
  achievement does too, so "And All I Got Were These Bloody Fangs" still unlocks it.
- **Achievements** still read Extra answers.
- **Campaign wins** that hang on an Extra answer still count as wins, though their endings are
  hidden. See [Campaign Quirks](/guides/campaign-quirks#every-campaign).
- **The Standalones pages** don't follow Log-only Mode, except for reward cards.
- **Decks** always show.
- **Earned Story Assets/Weaknesses** counts as part of the log. It is the only place a paper log
  shows what is in a deck.
- **Return-to campaigns** ask the same Extra questions as their original campaign, and Return to
  Threads of Fate also asks about its fourth act deck. Their logs name the same resolutions as the
  original's, plus two that only Return to The Circle Undone has: Return to The Witching Hour's R5
  and Return to The Wages of Sin's R3.

Each campaign has a table of its scenarios with more than one resolution.

- **Resolutions it names** are the ones the log tells apart when you reach them. A resolution that
  writes no note of its own is never named, because the log may not even show you played the
  scenario.
- **Succeed or failed** is _Always_ when the log tells every play's result, _Sometimes_ when it tells
  some. A dash means it can't, or that the campaign doesn't say which resolutions succeed.

## The Night of the Zealot

| Scenario           | Resolutions it names     | Succeed or failed |
| ------------------ | ------------------------ | ----------------- |
| The Gathering      | No resolution, R2 and R3 | Sometimes         |
| The Midnight Masks | R2                       | Sometimes         |
| The Devourer Below | All                      | Always            |

## The Dunwich Legacy

| Scenario                 | Resolutions it names | Succeed or failed |
| ------------------------ | -------------------- | ----------------- |
| Extracurricular Activity | R1, R2 and R3        | Always            |
| The House Always Wins    | R2 and R3            | Always            |
| The Miskatonic Museum    | All                  | Always            |
| The Essex County Express | None                 | Sometimes         |
| Blood on the Altar       | All                  | Always            |
| Undimensioned and Unseen | R2                   | Sometimes         |
| Where Doom Awaits        | R1                   | Always            |
| Lost in Time and Space   | R1 and R3            | Sometimes         |

- **Versions from the log:** Extracurricular Activity, The House Always Wins, Where Doom Awaits.
- **Extra questions:**
  - The Miskatonic Museum: How you got into the museum.
  - Undimensioned and Unseen: Random basic weakness added.
  - Lost in Time and Space: Act reached when it ended (decides the no-resolution ending).

## The Path to Carcosa

| Scenario             | Resolutions it names     | Succeed or failed |
| -------------------- | ------------------------ | ----------------- |
| Curtain Call         | All                      | Always            |
| The Last King        | None                     | —                 |
| Echoes of the Past   | R1, R2 and R3            | Always            |
| The Unspeakable Oath | All                      | Always            |
| A Phantom of Truth   | No resolution, R2 and R3 | Sometimes         |
| The Pallid Mask      | None                     | —                 |
| Black Stars Rise     | R1 and R2                | Sometimes         |
| Dim Carcosa          | None                     | Sometimes         |

- **Versions from the Extra tab:** Echoes of the Past, The Unspeakable Oath, A Phantom of Truth, The Pallid Mask, Dim Carcosa.
- **Extra questions:**
  - Curtain Call: Act 2b advanced.
  - The Last King: Stranger defeated (this scenario). VIPs slain at the party.
  - Echoes of the Past: Stranger defeated (this scenario). Slew Sebastien Moreau here?
  - The Unspeakable Oath: Lost Soul - Daniel's fate. Stranger defeated (this scenario). Investigators who went insane. Slew Constance Dumaine here?
  - A Phantom of Truth: Doubt / Conviction (the vision). Stranger defeated (this scenario). Slew Jordan Perry here?
  - The Pallid Mask: Doubt / Conviction (how Act 2 advanced). Stranger defeated (this scenario). Random basic weakness added (read Act 2). Slew Ishimaru Haruko here?
  - Black Stars Rise: Random basic weakness added. Doubt / Conviction. Stranger defeated (this scenario). Slew Ashleigh Clarke here?
  - Dim Carcosa: Hastur version. Stranger defeated (this scenario).

## The Forgotten Age

| Scenario                    | Resolutions it names | Succeed or failed |
| --------------------------- | -------------------- | ----------------- |
| The Untamed Wilds           | All                  | Always            |
| The Doom of Eztli           | None                 | —                 |
| Threads of Fate             | None                 | —                 |
| The Boundary Beyond         | None                 | —                 |
| Heart of the Elders, Part 1 | None                 | —                 |
| Heart of the Elders, Part 2 | None                 | —                 |
| The City of Archives        | No resolution        | Sometimes         |
| The Depths of Yoth          | R2                   | Sometimes         |
| Shattered Aeons             | R1, R2, R3 and R5    | Sometimes         |
| Turn Back Time              | R1                   | Sometimes         |

- **Extra questions:**
  - The Untamed Wilds: Supplies purchased at the start of the campaign. Investigators who gained the Poisoned weakness.
  - The Doom of Eztli: Times you replayed The Doom of Eztli. Damage on the Harbinger of Valusia. Investigators who gained the Poisoned weakness.
  - Threads of Fate: Supplies purchased. When Ichtaca confronted you. Which stage of the act “a/b” deck was in play? Which stage of the act “c/d” deck was in play? Which stage of the act “e/f” deck was in play?
  - Heart of the Elders, Part 1: Times you replayed Heart of the Elders, Part 1. Whom you consulted. Investigators who gained the Poisoned weakness.
  - Heart of the Elders, Part 2: Damage on the Harbinger of Valusia. Investigators who gained the Poisoned weakness.
  - The City of Archives: Investigators who must use the Body of a Yithian for the remainder of the campaign.
  - The Depths of Yoth: Final depth reached.

## The Circle Undone

| Scenario                 | Resolutions it names | Succeed or failed |
| ------------------------ | -------------------- | ----------------- |
| The Witching Hour        | R1 and R2            | Sometimes         |
| At Death's Doorstep      | None                 | Sometimes         |
| The Secret Name          | R2                   | Sometimes         |
| The Wages of Sin         | None                 | —                 |
| For the Greater Good     | No resolution and R3 | Always            |
| Union and Disillusion    | None                 | —                 |
| In the Clutches of Chaos | None                 | Sometimes         |
| Before the Black Throne  | R2                   | Sometimes         |

- **Versions from the log:** Union and Disillusion.
- **Versions from the Extra tab:** Before the Black Throne.

## The Dream-Quest

| Scenario                  | Resolutions it names     | Succeed or failed |
| ------------------------- | ------------------------ | ----------------- |
| Beyond the Gates of Sleep | R1 and R2                | Sometimes         |
| The Search for Kadath     | No resolution (defeated) | Sometimes         |
| Dark Side of the Moon     | All                      | Always            |
| Where the Gods Dwell      | All                      | Always            |

- **Extra questions:**
  - The Search for Kadath: Region sailed to first. Region sailed to second. Region sailed to third. Region sailed to fourth.

## The Web of Dreams

| Scenario                    | Resolutions it names            | Succeed or failed |
| --------------------------- | ------------------------------- | ----------------- |
| Waking Nightmare            | No resolution (resigned) and R2 | Sometimes         |
| A Thousand Shapes of Horror | R1                              | Sometimes         |
| Point of No Return          | None                            | —                 |
| Weaver of the Cosmos        | R1                              | Always            |

## The Innsmouth Conspiracy

| Scenario                      | Resolutions it names | Succeed or failed |
| ----------------------------- | -------------------- | ----------------- |
| The Pit of Despair            | None                 | —                 |
| The Vanishing of Elina Harper | None                 | —                 |
| In Too Deep                   | None                 | —                 |
| Devil Reef                    | None                 | —                 |
| Horror in High Gear           | All                  | Always            |
| A Light in the Fog            | None                 | —                 |
| The Lair of Dagon             | None                 | —                 |
| Into the Maelstrom            | R1                   | Always            |

## Edge of the Earth

| Scenario                      | Resolutions it names | Succeed or failed |
| ----------------------------- | -------------------- | ----------------- |
| Ice and Death, Part I         | None                 | —                 |
| Ice and Death, Part II        | None                 | —                 |
| Ice and Death, Part III       | No resolution and R1 | Sometimes         |
| To the Forbidden Peaks        | R1                   | Always            |
| City of the Elder Things      | R1                   | Always            |
| The Heart of Madness, Part I  | R3                   | —                 |
| The Heart of Madness, Part II | All                  | Always            |
| Fatal Mirage                  | None                 | —                 |

- **Versions from the Extra tab:** City of the Elder Things.
- **Extra questions:**
  - City of the Elder Things: City version.

## The Scarlet Keys

| Scenario             | Resolutions it names         | Succeed or failed |
| -------------------- | ---------------------------- | ----------------- |
| Riddles and Rain     | None                         | —                 |
| Dead Heat            | R3                           | Sometimes         |
| Sanguine Shadows     | R2                           | Sometimes         |
| Dealings in the Dark | None                         | —                 |
| Dancing Mad          | R1                           | Always            |
| On Thin Ice          | No resolution, R2, R3 and R4 | Sometimes         |
| Dogs of War          | None                         | Sometimes         |
| Shades of Suffering  | R1 and R3                    | Sometimes         |
| Without a Trace      | R1, R2, R3 and R4            | Sometimes         |
| Congress of the Keys | R1                           | Sometimes         |

- **Versions from the log:** Dancing Mad.
- **Versions from the Extra tab:** Riddles and Rain, Dead Heat, Sanguine Shadows, Dealings in the Dark, On Thin Ice, Dogs of War, Shades of Suffering, Without a Trace, Congress of the Keys.
- **Extra questions:**
  - Riddles and Rain: Travel to London (chaos-bag swap).
  - Dead Heat: Rescued Civilians. Slain Civilians.
  - Sanguine Shadows: Targets. What you told Oficial Bolívar (chaos-bag swap).
  - Dealings in the Dark: Act 2 Setup (revealed token).
  - On Thin Ice: Raw Deal — Thorne's offer (chaos-bag swap).
  - Congress of the Keys: The back side of Desi is.

## The Feast of Hemlock Vale

| Scenario                | Resolutions it names | Succeed or failed |
| ----------------------- | -------------------- | ----------------- |
| Written in Rock         | R1, R2 and R5        | —                 |
| Hemlock House           | None                 | —                 |
| The Silent Heath        | None                 | —                 |
| The Lost Sister         | None                 | —                 |
| The Thing in the Depths | All                  | —                 |
| The Twisted Hollow      | R1                   | Always            |
| Dawn of the Second Day  | None                 | —                 |
| The Longest Night       | R1 and R2            | Always            |
| Dawn of the Final Day   | R1                   | Sometimes         |
| The Final Evening       | None                 | —                 |
| Fate of the Vale        | All                  | Always            |

- **Versions from the log:** Fate of the Vale.
- **Extra questions:**
  - Welcome to Hemlock Vale!: Residents whose Codex entry was read.
  - Written in Rock: Which day/night you played this on. Residents whose Codex entry was read.
  - Hemlock House: Which day/night you played this on. The Argument (Codex Σ): whose side did you take? Residents whose Codex entry was read.
  - The Silent Heath: Which day/night you played this on. Residents whose Codex entry was read.
  - The Lost Sister: Which day/night you played this on. Residents whose Codex entry was read.
  - The Thing in the Depths: Which day/night you played this on. Residents whose Codex entry was read.
  - Dawn of the Second Day: Residents whose Codex entry was read.
  - The Longest Night: At the farm, did you confront or hide from Mother Rachel? Damage on the Captives at the end (0 = flawless defense). Residents whose Codex entry was read.
  - Dawn of the Final Day: Residents whose Codex entry was read.
  - The Final Evening: Residents whose Codex entry was read.
  - Fate of the Vale: Residents whose Codex entry was read.

## The Drowned City

| Scenario                    | Resolutions it names | Succeed or failed |
| --------------------------- | -------------------- | ----------------- |
| One Last Job                | All                  | —                 |
| The Western Wall            | None                 | —                 |
| The Drowned Quarter         | R1 and R2            | —                 |
| The Apiary                  | R1, R2 and R3        | Sometimes         |
| The Grand Vault             | None                 | —                 |
| Court of the Ancients       | None                 | —                 |
| Obsidian Canyons            | None                 | —                 |
| Sepulchre of the Sleeper    | R1                   | Sometimes         |
| The Doom of Arkham: Part I  | None                 | —                 |
| The Doom of Arkham: Part II | All                  | Always            |

- **Versions from the log:** The Western Wall, The Drowned Quarter, The Apiary, The Grand Vault, Court of the Ancients, Obsidian Canyons.

## Brethren of Ash

| Scenario          | Resolutions it names | Succeed or failed |
| ----------------- | -------------------- | ----------------- |
| Spreading Flames  | All                  | Always            |
| Smoke and Mirrors | None                 | —                 |
| Queen of Ash      | All                  | Always            |

## Children of Blood

| Scenario       | Resolutions it names | Succeed or failed |
| -------------- | -------------------- | ----------------- |
| River of Blood | R1 and R2            | Always            |
| New Horizons   | R1, R2, R3 and R4    | Sometimes         |
| Blood Money    | R1                   | Always            |

- **Extra questions:**
  - New Horizons: When the investigators searched New Horizons.
  - Blood Money: At least 1 investigator has The Blood Blight weakness in their deck.

## Guardians of the Abyss

| Scenario            | Resolutions it names | Succeed or failed |
| ------------------- | -------------------- | ----------------- |
| The Eternal Slumber | All                  | Always            |
| The Night's Usurper | R2 and R3            | Always            |

## Fortune and Folly

| Scenario     | Resolutions it names | Succeed or failed |
| ------------ | -------------------- | ----------------- |
| The Stakeout | None                 | —                 |
