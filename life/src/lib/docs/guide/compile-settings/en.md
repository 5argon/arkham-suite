---
title: 'Compile Settings'
order: 7
---

Compile Settings is one set of choices kept in your database. Every profile compiles with it, each player's and each play group's alike, so a change shows on all of them at once. Changes apply as you make them. The questions of a new database give the first answers.

![A database holds players and play groups, one Compile Settings, the Campaign Archive and detached decks. Profiles are compiled from it. This page is about Compile Settings](./diagrams/database-map-settings.svg)

![One Compile Settings in the database is used for every profile: each player and each play group compiles with it into their own .ahlifepro](./diagrams/settings-for-all.svg)

The settings are saved with the database in its `.ahlifedb`. A compiled `.ahlifepro` keeps what they made, so whoever opens it sees the profile as you set it.

## Profile tab

### Main Profile Sections

**Campaigns** and **Player Cards and Investigators** turn whole parts of the profile on or off. Turn off Campaigns for a profile of imported decks only. Turn off Player Cards and Investigators for a profile without decks. Both are on to start.

![A play group's profile with Campaigns on shows the Player Cards, Investigators, Campaigns and Standalones pages. With Campaigns off it shows only Player Cards and Investigators](./shows.webp)

### Count Inspection

Clicking a count lists what it counts.

**Decks behind a count** lets a count open the decks it counts. Turn it off and counts are plain numbers. It is on to start.

![A count of 32 decks opened: In the Thick of It lists the decks that ran it](./counted.webp)

**Campaigns behind a count** does the same for the counts on the Campaigns and Standalones pages. A count opens the campaigns and Standalone Archives it counts, and each campaign opens its log sheet. A campaign that Display in Profile keeps off the lists is counted but not named. It is on to start.

![A count of 2 opened on the Day/Night Schedule: Written in Rock on Day 2 lists the two campaigns that played it then](./counted-plays.webp)

### Log-only Mode

For pen-and-paper players who skip the Extra tab. **Hide widgets and sections that need the Extra tab** leaves the campaign pages with what the campaign log holds. A resolution still counts where the log's notes name it. Decks still show, in a campaign or detached. It is off to start. [Log-only Mode](/guides/log-only-mode) lists what each campaign's log tells.

![The Dancing Mad widget of The Scarlet Keys. Off, with the Extra tab's R2, the victory points and the routes. On, only what the log tells: the same plays, results and variants, and R1 but not R2](./log-only.webp)

### Solo Play

**Enable entering solo play view** puts a **Solo** button, a 1 with the investigator icon, beside each player's profile. It shows the same pages counting only that player's solo plays. A play with a player count of 1 is solo, played with one deck (true solo) or with more (multi-handed solo). Play groups have no solo play view. It is off to start. [Solo Play](/guides/solo-play) tells more.

![A player's profile without the Solo button, then with it beside the switch between profiles](./solo.webp)

These show once it is on. Both are off to start.

- **Separate solo play stats from multiplayer play** takes solo plays out of every other profile, the player's own and their play groups', decks included. Off, solo plays count there too, as any play does.
- **Track True Solo / Multi-Handed Solo separately** puts a switch on every widget of the top pages in the solo play view, between True Solo + Multi-Handed Solo and True Solo Only.

### Names and Dates

These take things out of the compiled `.ahlifepro`.

- **Strip campaign names**: a campaign goes by its official name.
- **Strip deck names**: a deck goes by its investigator.
- **Dates**: keep the full date, the month and year, the year only, or no dates. Without dates, plays keep their order.

They leave your own profiles alone while you view them here. Once one is on, **Strip them in private profiles too** takes them out there as well. Every name and the full date are kept to start.

Player names are never stripped. A player's name is public in every profile, the names of everyone they played with included: a campaign log sheet writes each player beside their investigator.

![The decks behind a count, with their names and full dates, then with names stripped and only month and year](./names-decks.webp)

![The Calendar, with campaign names and full dates, then with names stripped and the year only](./names-calendar.webp)

## Campaigns tab

### Default Tracked Difficulty Tiers

Tick the difficulties you play: Easy, Standard, Hard and Expert. Standard and Hard are ticked to start. With none ticked, every difficulty counts.

A campaign played on a difficulty you don't track counts toward nothing its campaign log decides, such as clears, endings and achievements. Its decks still count toward the cards and investigators.

![Campaign Outcomes tracking Standard and Hard, then all four difficulties](./tiers.webp)

### Player Counts

**Player Counts** are the numbers of investigators you play with, 1P to 4P. A scenario whose cards change with the number of investigators has a table that splits its plays by player count. Children of Blood's split 1–2P from 3–4P, since only 3 or 4 investigators bring more encounter sets, and a row shows when either of its counts is ticked here. A play counts its investigators, so a solo play with two decks is 2P. All four are ticked to start.

### Return-to Campaigns

**Combine recorded Return-to campaigns with their original campaign** treats a Return-to play as a play of its original campaign. There is one campaign page with the Return-to scenarios and endings added, and no separate Return-to pages. It is on to start.

![Campaign Overview with Return-to plays apart in their own row, then combined with their original campaigns](./return-to.webp)

### Standalones

**Show the Standalones section** gives each standalone scenario a page, with a Standalones page listing them, as the campaigns have. Turn it off if you'd rather not show your standalones. Their reward cards still unlock, and their decks still count toward the cards and investigators. It is on to start.

![The profile's pages without the Standalones section, then with it](./standalones.webp)

A Scenario Pack can be played on its own in Standalone Mode or as a side-story in a campaign, where the decks bring the campaign's experience and chaos bag. A scenario's page counts both. **Track Standalone Mode / Side-story separately** puts a switch on every standalone widget between Standalone Mode + Side-story and Standalone Mode Only. One switch moves them all, on every Standalones page. The Standalones page also gets Investigator Usage and Player Card Usage of the decks played in Standalone Mode. It is off to start.

**Track challenge scenarios** counts the challenge scenarios of Chapter 1 and Chapter 2. Most come with the Parallel Investigators product, and Where There's Smoke, There's Fire with the 2026 Core Set. Off, their plays leave the standalones and they leave the lists, even with those products tracked. It is on to start. These options show only with the Standalones section.

A challenge scenario not played yet shows only when the product it remixes is tracked too.

- **Read or Die** and **All or Nothing**: The Dunwich Legacy
- **By the Book**: Revised Core Set
- **Bad Blood** and **Relics of the Past**: The Forgotten Age
- **Red Tide Rising**: The Innsmouth Conspiracy
- **Laid to Rest**: The Circle Undone
- **Enthralling Encore**: The Path to Carcosa

### Trauma, Death, and Insanity

**Show trauma, death, and insanity** shows the trauma recorded on each campaign deck, and whether the campaign killed, drove insane or devoured its investigator, on the Investigators pages and each investigator's page. [Editing a Campaign](/guides/archive/editing#trauma-death-and-insanity) shows how to record them. It is on to start.

![Roland Banks's Death and Insanity and Trauma: 3 decks driven insane, and the physical and mental trauma of all his decks](./death-insanity.webp)

### Campaign Log Sheets

**Show the campaign log sheets** puts a log sheet button on each campaign of the Calendar. It opens the campaign written on its official campaign log, as **Simulate Physical Log** does in the Logs tab. Each sheet names every player of its campaign. Off, the sheets are left out of the profile file, which keeps it smaller. It is on to start.

**Size per Profile** lists every player and play group with how many campaign log sheets their compiled profile carries, sub-profiles included, and about how much they add to the file. That is what turning them off saves.

### Killed and Insane on the Campaign Log

**Paste photos instead of names** changes how the campaign log sheet shows the investigators a campaign killed or drove insane: a sepia photo of each is pasted in, in place of their names written in. Killed and insane look the same. Open the sheet with **Simulate Physical Log** in the Logs tab or the Campaign Archive table, or from the Calendar. It is off to start.

![The Killed and Insane Investigators of a The Dunwich Legacy log: four names written in, then four sepia photos pasted in](./killed-insane.webp)

### Interpreted Outcome

Which resolutions of a scenario count as a success or a failure, and which ending of a campaign is a win, a loss or special, are our own reading of each. Two options show them, and you can untick either if you read them differently.

**Show Succeed and Failed** shows which resolutions of a scenario count as a success or a failure, in the scenario widgets and the version tables. Untick it and plays take their place, and the resolutions you reached still show. It is on to start.

![The Dancing Mad widget with Succeed and Failed counts, then with only how often it was played](./scenario-outcomes.webp)

**Show wins, losses and special endings** shows which ending of a campaign is a win, a loss or special. Untick it and every ending face becomes the ending's number in book order, with the same name when you hover. Everything counted from wins goes: Campaign Outcomes, the Win/Loss Record, the clear marks on Campaign Overview and the Core Set only clears of The Night of the Zealot. A standalone's resolution is its ending too: its face becomes the resolution's chip (R1, R2, No), the standalone outcome tables go, and the Standalone Overview lights a scenario once played. It is on to start.

![Campaign Overview and the Calendar with ending faces and clear marks, then with numbered endings and every played campaign lit](./campaign-outcomes.webp)

### Achievements

**Show achievements** shows the official achievements of each campaign: the Achievements widget on each campaign page, All Achievements, and the achievements listed in the other widgets. Untick it to leave every achievement out of the profile file. It is on to start. The three below show only while it is on.

**Hide achievements that require a difficulty I don't track** leaves out the unearned achievements only a difficulty you don't track (Default Tracked Difficulty Tiers) can earn. Children of Blood's Waterfront Wet Work asks for every difficulty, so it hides once any one is untracked. It is on to start.

**Track the Line in the Sand achievements** counts the achievements for winning a campaign with at least three Ultimatums active, one in most campaigns (Line in the… Snow in Edge of the Earth). Untick it to leave them all out, as if the campaigns had none: they leave the achievement lists and the counts of earned and total achievements. It is on to start.

**Track the Expertise achievements** does the same for the achievements for winning a campaign on Expert (Dunwich Expertise, R'lyeh Expertise and the like), even when you track Expert. Children of Blood's Waterfront Wet Work, which asks for every difficulty, Expert included, stays. It is on to start.

![The Into the Maelstrom widget with its achievements, then without them](./achievements.webp)
## Player Cards tab

### Taboo

**Count the latest taboo list too** counts every card as both its printed text and the latest taboo list's, for every deck, whatever list it was built with. The Extra page then also shows the cards that list forbids. It is on to start.

![Bless and Curse Token Card Usage without the taboo list, then counting it too: 101 cards become 112](./taboo.webp)

### Chapters

Which player cards an investigator's pages count.

- **Chapter 1 investigators count only Chapter 1 player cards**
- **Chapter 2 investigators count only Chapter 2 player cards**

Both are on to start.

![Daniela Reyes (Chapter 2) counting every player card, then only Chapter 2 player cards](./chapters.webp)

### Checkboxes

Some widgets have checkboxes of their own. These pick the ones that start ticked on every page.

- **Lv. 0 / Lv. 1~5** splits the cards by level.
- **Count parallel investigators apart** counts a parallel investigator as their own investigator. It is there when you track Parallel Investigators.

Both start unticked.

![Player Card Usage without and with the level split](./split-levels.webp)

![Investigator Usage grouped by class, counting parallel investigators together, then apart](./parallel.webp)

### Coverage Awards

A share of cards used or investigators played earns stars: one from 75%, two from 90% and three at 100%. Untick an award to drop it.

How they show:

- **Stars** beside the percentage. On to start.
- **Bar**: the bar turns gold at 100%.
- **Border**: the border turns gold around the box it covers, half of it from 75%.
- **Text**: the text turns yellow at 100%.

![The first boxes of Player Card Usage with levels split, showing awards in no way, then by stars, bar, border and text one at a time](./awards.webp)

## Tracked Products

Tick the products you care about. Every released product is ticked to start, and each chapter and kind can be ticked or unticked at once.

- An untracked product's player cards and investigators don't show, even ones you played. They are never blanks to fill.
- A campaign of an untracked product is left out like an untracked difficulty: it counts toward nothing its campaign log decides.
- Decks still count toward the tracked cards they ran, whatever product their investigator or campaign is from.

A product holds everything in its box. Untracking a core set or a Return-to box takes out both its campaign and its player cards, and untracking a campaign expansion takes out its reward cards too.

## Reset

**Reset everything to default** puts every setting and page layout back to how a new database starts. It can't be undone.
