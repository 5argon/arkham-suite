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

**Campaigns and Standalones**, **Player Cards** and **Investigators** turn whole parts of the profile on or off. Turning off Campaigns and Standalones hides the campaign and standalone pages and widgets. Campaign-tied decks still count toward Player Cards and Investigators, and the compiled `.ahlifepro` still carries the campaign data. Player Cards also covers the card widgets on an investigator's page. If you record investigator-only decks, turn it off and keep Investigators. Turn both off for a profile without decks. All three are on to start.

![A play group's profile with Campaigns and Standalones on shows the Player Cards, Investigators, Campaigns and Standalones pages. With it off it shows only Player Cards and Investigators](./shows.webp)

### Count Inspection

Clicking a count lists what it counts.

**Decks behind a count** lets a count open the decks it counts. Turn it off and counts are plain numbers. It is on to start.

![A count of 32 decks opened: In the Thick of It lists the decks that ran it](./counted.webp)

**Campaigns behind a count** does the same for every count of campaigns and standalones, the home page and each campaign's page included. A count opens the campaigns and Standalone Archives it counts, and each campaign opens its Physical Log Simulation. A campaign that Display in Profile keeps off the lists is counted but not named. It is on to start.

![A count of 2 opened on the Day/Night Schedule: Written in Rock on Day 2 lists the two campaigns that played it then](./counted-plays.webp)

### Names and Dates Stripping

These take things out of the compiled `.ahlifepro`.

- **Strip campaign names**: a campaign goes by its official name.
- **Strip deck names**: a deck goes by its investigator.
- **Dates**: keep the full date, the month and year, the year only, or no dates. Without dates, plays keep their order.

Your own profiles show the same as the compiled file while you view them here. Once one is on, **Only strip them when compiling the profile to a file, not when viewing the profile privately.** keeps them in your private profiles. Every name and the full date are kept to start.

Player names are never stripped. A player's name is public in every profile, the names of everyone they played with included: the Physical Log Simulation writes each player beside their investigator.

![The decks behind a count, with their names and full dates, then with names stripped and only month and year](./names-decks.webp)

![The Calendar, with campaign names and full dates, then with names stripped and the year only](./names-calendar.webp)

### Solo Play View

**Enable entering Solo Play View** puts a **Solo** button, a 1 with the investigator icon, beside each player's profile. It shows the same pages counting only that player's solo plays. A play with a player count of 1 is solo, true solo or multi-handed solo as its **Solo style** says. Play groups have no Solo Play View. It is off to start. [Solo Play](/guides/solo-play) tells more.

![A player's profile without the Solo button, then with it beside the switch between profiles](./solo.webp)

These can be ticked once it is on. Both are off to start.

- **Separate solo play stats from multiplayer play** takes solo plays out of every other profile, the player's own and their play groups', decks included. Off, solo plays count there too, as any play does.
- **Track True Solo / Multi-Handed Solo separately** puts a switch on every widget of the top pages in Solo Play View, between True Solo + Multi-Handed Solo and True Solo Only.

## Campaigns tab

### Tracked Difficulty Level

Tick the difficulties you play: Easy, Standard, Hard and Expert. Standard and Hard are ticked to start. With none ticked, every difficulty counts.

A campaign played on a difficulty you don't track counts toward nothing its campaign log decides, such as clears, endings and achievements. Its decks still count toward the cards and investigators.

![Campaign Outcomes tracking Standard and Hard, then all four difficulties](./tiers.webp)

### Tracked Player Counts

**Tracked Player Counts** are the numbers of investigators you play with, 1P to 4P. A scenario whose cards change with the number of investigators has a table that splits its plays by player count. Children of Blood's split 1–2P from 3–4P, since only 3 or 4 investigators bring more encounter sets, and a row shows when either of its counts is ticked here. A play counts its investigators, so a solo play with two decks is 2P. All four are ticked to start.

### Combining Return-to Campaigns

**Combine recorded Return-to campaigns with their original campaign** treats a Return-to play as a play of its original campaign. There is one campaign page with the Return-to scenarios and endings added, and no separate Return-to pages. It is on to start.

![Campaign Overview with Return-to plays apart in their own row, then combined with their original campaigns](./return-to.webp)

### Standalones

**Show the Standalones section** gives each standalone scenario a page, with a Standalones page listing them, as the campaigns have. Turn it off if you'd rather not show your standalones. Their reward cards still unlock, and their decks still count toward the cards and investigators. It is on to start.

![The profile's pages without the Standalones section, then with it](./standalones.webp)

A Scenario Pack can be played on its own in Standalone Mode or as a side-story in a campaign, where the decks bring the campaign's experience and chaos bag. A scenario's page counts both. **Track Standalone Mode / Side-story separately** puts a switch on every standalone widget between Standalone Mode + Side-story and Standalone Mode Only. One switch moves them all, on every Standalones page. The Standalones page also gets **Investigator Usage in Standalone Mode** and **Player Card Usage in Standalone Mode**. It is off to start.

**Track challenge scenarios** counts the challenge scenarios of Chapter 1 and Chapter 2. Most come with the Parallel Investigators product, and Where There's Smoke, There's Fire with Core Set 2026. Off, their plays leave the standalones and they leave the lists, even with those products tracked. It is on to start. These options can be ticked only with the Standalones section shown.

A challenge scenario not played yet shows only when the product it remixes is tracked too.

- **Read or Die** and **All or Nothing**: The Dunwich Legacy
- **By the Book**: Revised Core Set
- **Bad Blood** and **Relics of the Past**: The Forgotten Age
- **Red Tide Rising**: The Innsmouth Conspiracy
- **Laid to Rest**: The Circle Undone
- **Enthralling Encore**: The Path to Carcosa

### Physical Log Simulation

**Enable Physical Log Simulation** puts a **Simulate Physical Log** button on each campaign of the Calendar. A campaign named in other widgets, such as Ultimatums and Boons, opens it too. It opens the campaign written on its official campaign log, as **Simulate Physical Log** does in the Logs tab. An Ending only campaign has none. Each simulation names every player of its campaign. Off, the simulations are left out of the profile file, which keeps it smaller. It is on to start.

**Size per Profile** lists every player and play group with how many Physical Log Simulations their compiled profile carries, sub-profiles included, and about how much they add to the file. That is what turning them off saves.

**Use photos instead of names** changes how the Physical Log Simulation shows the investigators a campaign killed or drove insane: a sepia photo of each is pasted in, in place of their names written in. Killed and insane look the same. Open it with **Simulate Physical Log** in the Logs tab or the Campaign Archive table, or from the Calendar. It is off to start.

![The Killed and Insane Investigators of a The Dunwich Legacy log: four names written in, then four sepia photos pasted in](./killed-insane.webp)

### Log-only Mode

For pen-and-paper players who skip the Extra tab. **Hide widgets and sections that need the Extra tab data** leaves the campaign pages with what the campaign log holds. A resolution still counts where the log's notes name it. Decks still show, in a campaign or detached. Each investigator's Earned Story Assets/Weaknesses box counts as part of the log: it is the only place a paper log shows what is in a deck. It is off to start. [Log-only Mode](/guides/log-only-mode) lists what each campaign's log tells.

![The Dancing Mad widget of The Scarlet Keys. Off, with the Extra tab's R2, the victory points and the routes. On, only what the log tells: the same plays, results and variants, and R1 but not R2](./log-only.webp)

### Outcomes

Campaign wins and losses follow what the campaign guide says, and an ending it calls neither is special. Which win is the best one, and which resolutions of a scenario or a standalone count as a success or a failure, are our own reading. Three options show them, and a fourth shows the resolutions themselves. You can untick any.

**Use interpreted scenario success and failure** shows which resolutions of a scenario count as a success or a failure, in the scenario widgets and the version tables. Untick it and plays take their place, and the resolutions you reached still show. It is on to start.

![The Dancing Mad widget with Succeeded and Failed counts, then with only how often it was played](./scenario-outcomes.webp)

**Show scenario resolutions** lists every resolution of a scenario and lights up those you reached, in the scenario widgets, their version tables and the **Resolution Coverage** widget. Untick it and the lists go, and that widget with them. The endings in a finale's widget keep their resolutions, and so does a standalone's result. The ones under a Refraction have [options of their own](#ultimatums-and-boons). It is on to start.

![A Phantom of Truth's widget with its resolutions at the top and in its version table, then without them](./scenario-resolutions.webp)

**Show campaign wins and losses** shows which ending of a campaign is a win, a loss or special. Untick it and every ending face becomes the ending's number in book order, with the same name when you hover. Campaign Outcomes stays, with each ending numbered, so you can still see which campaigns you played and which endings you reached. Everything counted from wins goes: the Win/Loss Record, the clear marks on Campaign Overview and **Core Set Only Runs** of The Night of the Zealot. A standalone's resolution is its ending too: its face becomes the resolution's chip (R1, R2, No), the standalone outcome tables go, and the Standalone Overview lights a scenario once played. It is on to start.

![Campaign Overview and Campaign Outcomes with ending faces and clear marks, then with every played campaign lit and each ending numbered](./campaign-outcomes.webp)

**Use interpreted best endings** gives the wins we count as a campaign's best a face of their own, lists them first, and rings the campaign in gold on Campaign Overview once one is reached. Untick it and they count the same as a normal win. It needs **Show campaign wins and losses**. It is on to start.

### Achievements

**Show achievements** shows the official achievements of each campaign: the Achievements widget on each campaign page, All Achievements, and the achievements listed in the other widgets. Untick it to leave every achievement out of the profile file. It is on to start. The three below can be ticked only while it is on.

**Hide achievements that require a difficulty I don't track** leaves out the achievements only a difficulty you don't track (Tracked Difficulty Level) can earn, earned or not. The Drowned City's Season Two asks for Hard or Expert, so it hides when you track neither. Children of Blood's Waterfront Wet Work asks for every difficulty, so it keeps only the difficulties you track, and counts as earned once those are all ticked. It is on to start.

**Ignore the Line in the Sand achievements** leaves out the achievements for winning a campaign with at least three Ultimatums active, one in most campaigns (Line in the... Snow in Edge of the Earth), as if the campaigns had none: they leave the achievement lists and the counts of earned and total achievements. It is off to start.

**Ignore the Expertise achievements** does the same for the achievements for winning a campaign on Expert (Dunwich Expertise, R'lyeh Expertise and the like), even when you track Expert. Children of Blood's Waterfront Wet Work, which asks for every difficulty, Expert included, stays. It is off to start.

![The Into the Maelstrom widget with its achievements, then without them](./achievements.webp)

### Automatic Ultimatum of Orthodoxy Usage

Playing with the Taboo List is the Ultimatum of Orthodoxy, which can be one of the three Ultimatums a Line in the Sand achievement asks for. A campaign counts the Ultimatums picked in its General tab. These decide when every campaign also counts Orthodoxy without it being picked, on top of the ones picked.

- **Use Orthodoxy automatically if no deck in the campaign uses any card on the latest Taboo List**: every deck's list is known, and none of their versions has a card on the latest Taboo List. The Taboo List then changes nothing for that team, so it was as good as played with. It is on to start.
- **Otherwise** decides the rest:
  - **Auto** counts it when every deck's latest version says it was built with a Taboo List, whichever list. The Ultimatum is the whole team's, so one deck without leaves it off. This is the start.
  - **Always** is for a group that always plays with the Taboo List but doesn't always set it on its decks.
  - **Do nothing** counts it only when the campaign picks it.

The General tab shows Orthodoxy under the Ultimatums when it counts this way. Hover it to see why.

### Ultimatums and Boons

Showcases the Ultimatums and Boons recorded on each campaign archive. A campaign has the ones picked in its General tab, an epic campaign's for each of its campaigns, and Orthodoxy when [Automatic Ultimatum of Orthodoxy Usage](#automatic-ultimatum-of-orthodoxy-usage) counts it.

- **Show the Ultimatums used on the Campaigns page** and **Show the Boons used on the Campaigns page** fill the **Ultimatums and Boons** widget of the Campaigns page: each one ever used, how many campaigns had it, and the latest three of them. Hover a name for its text, press a campaign to open its Physical Log Simulation, and press the count for every campaign that had it ([Count Inspection](#count-inspection)). Refractions aren't listed there. Both are on to start.
- **Show the Refractions used** gives each campaign with Refractions a **Refractions** widget with all of them and how many campaigns had each, darkened until used. A Refraction made for one scenario counts only the campaigns that played that scenario, and also shows in that scenario's widget. It needs the Ultimatums or the Boons shown, and is on to start.
- **Track the resolutions reached under an Ultimatum Refraction** adds the resolutions reached while it was active under each used Ultimatum Refraction in a scenario's widget. **Track the resolutions reached under a Boon Refraction** does the same for Boon Refractions. Both need the Refractions shown. The first is on to start, the second off.
- **Track the campaign outcomes obtained under an Ultimatum Refraction** adds an Outcomes column to the Refractions widget: under each Ultimatum Refraction used that covers the whole campaign, the campaign's outcomes, lit once a campaign obtained it with that Refraction active. Press a lit one for those campaigns. A Refraction made for one scenario tracks its resolutions in that scenario's widget instead. **Track the campaign outcomes obtained under a Boon Refraction** does the same for Boon Refractions. Both need the Refractions shown. The first is on to start, the second off.

### Epic Campaign Mode (ECM)

Epic Campaign Mode plays campaigns one after another as one, carrying the investigators who survive one into the next. **Show Epic Campaign Mode widgets** adds the [Epic Campaign Mode](/guides/profiles/player-cards#epic-campaign-mode) widget to each investigator's own page. It is on to start. Archiving an epic campaign doesn't need it: see [Epic Campaign Mode](/guides/archive/general#epic-campaign-mode).

## Player Cards tab

### Taboo

**Interpret each card as** picks which version of a card changed by the latest Taboo List is counted: **Regular version only**, **Latest taboo version only**, or **Both versions at the same time**. It is both to start. **Regular version only** also removes **Forbidden Card Usage**, **Cheaper Under Taboo Card Usage** and **Costlier Under Taboo Card Usage**.

**Deck's Taboo Settings** decides whether each deck's own Taboo List matters. **Ignore and count as both on and off** counts every deck toward the versions picked above. **Strictly respected** counts each deck only for the version it holds: the latest taboo version when the Taboo List it was built with already changed the card the same way as the latest list, else the regular version. For a deck that was upgraded, the version that took the card in decides. A deck holding a version not picked above doesn't count toward that card. It is Ignore to start.

### Investigator-Player Card Chapter Limiting

Which player cards an investigator's pages count.

- **Chapter 1 investigators count only Chapter 1 player cards**
- **Chapter 2 investigators count only Chapter 2 player cards**

Both are on to start.

![Daniela Reyes counting every player card, then only Chapter 2 player cards](./chapters.webp)

### Player Card Tile Grid Widgets Default View

Some widgets show a large number of player cards as a grid of small colored tiles. These pick how they start on every page.

- **Lv. 0 / Lv. 1~5** splits the cards by level. It starts unticked.
- **Group by** starts the small card tiles of Player Card Usage grouped by product or by class. It is Product to start.

![Player Card Usage without and with the level split](./split-levels.webp)

### Player Card Showcase Widgets Default View

The player card showcase widgets show a smaller set of player cards as card squares, such as Tome Asset Usage or Fight, Investigate & Evade Spell Asset Usage. These pick how they start on every page.

- **Lv. 0 / Lv. 1~5** splits the cards by level. It starts unticked.
- **Group by** starts the cards grouped by product or by class. It is Class to start.

![Tome Asset Usage without and with the level split](./showcase-levels.webp)

### Investigator Widgets Default View

The same for the investigator widgets.

- **Count parallel investigators apart** counts a parallel investigator as their own investigator. It can be ticked when you track Parallel Investigators, and starts unticked.
- **Group by** starts the investigators grouped by product or by class. It is Product to start.

![Investigator Usage grouped by class, counting parallel investigators together, then apart](./parallel.webp)

### Coverage Awards

A share of cards used or investigators played earns stars: one from 75%, two from 90% and three at 100%. Untick an award to drop it.

How they show:

- **Stars** beside the percentage. On to start.
- **Bar**: the bar turns gold at 100%.
- **Border**: the border turns gold around the box it covers, half of it from 75%.
- **Text**: the text turns yellow at 100%.

![The first boxes of Player Card Usage with levels split, showing awards in no way, then by stars, bar, border and text one at a time](./awards.webp)

### Trauma, Death, and Insanity

**Show trauma, death, and insanity** shows the trauma recorded on each campaign deck, and whether the campaign killed, drove insane or devoured its investigator, on the Investigators pages and each investigator's page. It also shows the **Deaths & Insanities** widget of the Campaigns page and the Killed after drawing and Driven insane after drawing rows of **Doomed and Offer You Cannot Refuse**. Off, the profile's decks carry no trauma. [The Players & Decks Tab](/guides/archive/players-and-decks#trauma-death-and-insanity) shows how to record them. It is on to start.

![Roland Banks's Death and Insanity and Trauma: 3 decks driven insane, and the physical and mental trauma of all his decks](./death-insanity.webp)

## Tracked Products

Tick the products you care about. By default every product is ticked, also one not out yet. A new database set to **All Chapter 1 products** or **All Chapter 2 products** starts with the other chapter's unticked. Each chapter and kind can be ticked or unticked at once.

- An untracked product's player cards and investigators don't show, even ones you played. They are never blanks to fill.
- A campaign of an untracked product is left out like an untracked difficulty: it counts toward nothing its campaign log decides.
- Decks still count toward the tracked cards they ran, whatever product their investigator or campaign is from.

A product holds everything in its box. Untracking a core set or a Return-to box takes out both its campaign and its player cards, and untracking a campaign expansion takes out its reward cards too.

## Reset

**Reset to default**, above the tabs, puts every setting back to its default, as this page gives them, not to the answers given when the database was created. It can't be undone.
