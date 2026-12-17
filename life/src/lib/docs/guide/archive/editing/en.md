---
title: 'Editing a Campaign'
order: 1
---

The **General** tab holds most of a campaign's fields. The player count is on **Players & Decks**.

## Difficulty

It can record lifetime clear status of a particular difficulty of a campaign, or win rates.

Whether you win the campaign or not is automatically determined from the campaign logs. It is also
possible that you bail out and stop playing mid-way, in which case it could still record that you've
played the campaign at this difficulty before, but the result is unknown.

Which ending counts as a win is our own reading of each campaign. If you read it differently,
[Interpreted Outcome](/guides/compile-settings#interpreted-outcome) in Compile Settings shows the endings as
numbers instead.

## Start date

Optional. Each archival has a built-in timestamp of create date. But players often archive campaigns in retrospect after finishing — or long after finishing — rather than immediately.

Just the start or finish date alone can help identify what you played in what years.

It is ideal if both start and finish dates are provided. The archive list and the campaign's header then show both.

### Unfortunately

I've confirmed with the developer of ArkhamCards that it does have a "created at" stored with each campaign, but it is hidden. For now, let's focus on recording Finish Date which is visible as the last modified date.

## Finish date

Optional, and filled in with the day the archive is created. For some groups, a campaign might take months to finish. The finish date can identify the campaign better than the start date.

Just the start or finish date alone can help identify what you played in what years. If the start and finish dates span across years, the finish date is prioritized as the year you played it.

It is ideal if both start and finish dates are provided. The archive list and the campaign's header then show both.

### Where to find it in ArkhamCards

![Where the finish date appears in the ArkhamCards campaign screen](./finish-date.webp)

When you look at older archived campaign, this "last modified date" here is your Finish Date. **Make sure to not accidentally modify anything in this campaign, or you will permanently lose this date!**

## Draft Mode

While this is checked, nothing in this archive contributes to anyone's profile. It isn't listed
anywhere in a profile, such as **Recently Played** or the **Calendar**. It counts toward no
statistic, and its decks don't count. The Decks page still lists its decks, with a **Draft** chip.
Use it for a campaign you're still setting up, or one you don't want counted yet.

## Ending only

For a campaign you remember only the ending of. Tick **Ending only** and the **Logs** and **Extra** tabs give way to an **Ending** tab. Pick how the campaign ended there: a best ending, a win, a special ending or a loss, or **Not finished**.

The ending counts toward clears, endings and wins like a full campaign log. Widgets that read the rest of the log have nothing from this campaign. It has no Physical Log Simulation: **Simulate Physical Log** isn't offered for it, here or in a profile.

Turning it on keeps what the **Logs** and **Extra** tabs held, but nothing reads it while Ending only is on. The **Ending** tab starts at the ending that log reached. Turning it off brings the log back as it was, without the ending picked here. A campaign with no log before keeps the picked ending as its log, so you can fill in the rest from there. The chaos bag stays either way.

## Display in Profile

**Display in Profile**, on campaigns only, decides whether this campaign is listed on your profile, in the **Calendar** and **Recently Played**.

- **Visible**: listed, under its name.
- **Hidden**: left off those lists. Its decks still show, under the official campaign name without yours, as if you stripped campaign names.

Your statistics count it either way: cards played, investigators, clears and achievements. To leave a campaign out of everything, make it a draft.

To hide every campaign's name or dates instead, use **Names and Dates Stripping** in [Compile Settings](/guides/compile-settings#names-and-dates-stripping).

## Photo

Attach one photo to a campaign or a standalone, such as the table at the end of the last scenario. **Attach photo** makes it into an AVIF of at most 50 KB, as large as that allows up to 1280 × 720, and keeps only that, so a photo for every campaign still fits in your save. It is turned the way your camera held it. Where it was taken, and anything else the camera wrote into the file, is left out. Its pixel size and file size show above **Show photo**, which opens it. **Remove photo** takes it off, so you can attach another.

![The section in a campaign's General tab: the size, then Show and Remove](./photo.webp)

[Photos](/archive/photos), under **Archive** in the menu, shows every photo attached, newest first. Press one to see it large with its play's details, step to the photos before and after it, and open its campaign or standalone.

![The Photos page: table shots in a grid, each over its play's name, campaign, players and date](./photos.webp)

Its top says how many photos there are and how much space they take in your database. **Edit** lets you tick photos and delete them together with **Delete selected**, which first shows the space it frees and what the photos take after. A deleted photo keeps its place on the page until you leave it, so you can attach another there with **Attach photo**. **Show campaigns and standalones without a photo** adds every campaign and standalone that has none, each with **Attach photo**.

Photos are only for you. They are saved in your `.ahlifedb`, an exported `.ahlifecam` leaves them out, and a compiled `.ahlifepro` never has them.

## Standalone Mode Instructions

Most scenarios' setup in the campaign guide ends with **Standalone Mode Instructions**: the chaos bag to play the scenario with on its own, and anything the campaign would have decided before it. A standalone of a scenario that has them shows a **Standalone Mode Instructions** section on the General tab.

**Played with the Standalone Mode Instructions** is ticked at first. Untick it when you set the scenario up some other way, such as playing the campaign up to it. Ticked:

- **Difficulty**: instructions with one bag are played at Standard, and the standalone stays at Standard. Instructions with a bag for each difficulty, or ones that add tokens to your difficulty's bag (Edge of the Earth), let you pick.
- **Choices**: what the instructions have you choose, such as which way the expedition headed, Doubt or Conviction, or how many tally marks are under "Yig's Fury," is asked under the tick box, in the instructions' words. A choice they leave to chance, such as a drawn token or Time Marker, has **Pick at random**, or you can pick what came up at the table.
- **Chaos bag**: the bag follows the choices. A bag you haven't changed follows them at once. A bag you edited asks before it is replaced.
- **Scores**: instructions that say what counts for how well you did, such as the darkness level and clue total of an unwinnable scenario, ask for those numbers in the Extra tab, under the resolution and experience.

Unticked, any difficulty goes, the choices and scores go away, and the chaos bag starts from the campaign's starting bag for your difficulty. A bag you haven't changed follows the tick box the same way it follows a choice.

A scenario without instructions, such as the first scenario of most campaigns, uses its campaign's starting bag for the difficulty you pick.

## Ultimatums and Boons

The General tab keeps which Ultimatums and Boons a campaign or standalone was played with. Pick each one under **Ultimatums** and **Boons** by searching its name, or press the cards button beside the box to see each card with its text, filter them by name or text, and add or remove them there. Take one off with its trash can, and hover one to read its text. Nothing picked means none.

The ones only for Campaign Mode say **Campaign Mode Only** under their name. The ones listed for Epic Campaign Mode say **Epic Campaign Mode Only**, as their text doesn't, and are offered only in an [epic campaign](#epic-campaign-mode). Its General tab keeps them for all of its campaigns.

[Automatic Ultimatum of Orthodoxy Usage](/guides/compile-settings#automatic-ultimatum-of-orthodoxy-usage) in Compile Settings can count the Ultimatum of Orthodoxy on top of the ones picked. It then shows under the Ultimatums with its trash can greyed out. Hover it to read its text and see why it counts.

The Line in the Sand achievements, for winning a campaign with at least three Ultimatums active, count the Ultimatums picked here, Ultimatum Refractions and Orthodoxy counted by Compile Settings included. With fewer, the Achievements tab still lets you tick them yourself, for a campaign whose Ultimatums weren't picked here.

### Refractions

Refractions are a campaign's own Ultimatums and Boons, such as the Ultimatum of Bloodlust in Children of Blood. A campaign that has some shows them in their own **Refractions** box, Ultimatums and Boons together, with its own cards button beside it. A Return to campaign offers those of the campaign it revisits. A standalone offers its campaign's own that are for the whole campaign or for its scenario. Under each one's name are its campaign and, for one made for a scenario, the scenario.

An epic campaign offers the Refractions of all of its campaigns, listed by campaign in the order they were played. Deleting a campaign from it, or changing that campaign to another, takes that campaign's Refractions off too.

## Player count

How many players the campaign counts as, for the profile and the campaign widgets.

- **Auto**, the default, is the number of players added to the campaign, up to 4.
- **1 / 2 / 3 / 4** sets it by hand, for when people dropped in and out or you played at another
  count than the players added.
- **Unspecified** records no player count.

Auto is worked out when the profile is compiled, so adding or removing a player changes it next time.

## Adding and removing decks

The **Players & Decks** tab adds decks three ways.

- **Import Decks** takes deck links or IDs, and deck JSON files. Each link brings in the deck's whole upgrade chain.
- **Use Detached Decks** moves decks from the Decks page into this campaign. Pick one of the campaign's players, then search, sort and filter their detached decks. Tick the ones played here and press **Attach**. They keep that player. Investigator-only decks are not listed.
- **Create Investigator-only Deck** records an investigator without the cards.

A standalone keeps only the latest version of each deck.

A deck's remove button asks what to do with it. **Move to No Player** keeps it in the database as a detached deck of no player, so it no longer counts toward the profile of the player it had here. **Delete** takes it out of the database altogether. An investigator-only deck can only be deleted.

## Trauma, death, and insanity

Each deck in a campaign can record what the campaign left its investigator with at the end: their
physical and mental trauma, and whether it killed them, drove them insane or devoured them. Press the
heart button under a deck in **Players & Decks** to set them.

Trauma goes up to the investigator's health and sanity. Death and insanity starts on **Auto**. As in
the rules and ArkhamCards, physical trauma that reaches their health kills them, and mental trauma
that reaches their sanity drives them insane, and Auto shows which. Lower the trauma and they are
back. Killed, driven insane or devoured picked by hand stays, whatever their trauma.

A profile shows them on its Investigators pages, in **Death and Insanity** and **Trauma** side by
side, and on each investigator's page, where their portrait in **Death and Insanity** fades to sepia
once a campaign killed them, drove them insane or devoured them. Each count of **Death and Insanity**
opens its decks. A play on a difficulty the profile doesn't track, or of a product left out of
**Tracked Products**, counts nothing there. **Trauma, Death, and Insanity** in Compile Settings can
keep them off the profile.

## Earned Story Assets/Weaknesses

The printed campaign log has a box for each investigator's earned story assets and weaknesses. The
Logs tab has the same box for each investigator, below the log's sections.

A deck recorded with its cards fills its box with the story assets and weaknesses of its last
version. Pick or remove cards to match your paper log. Your changes stay on top of the deck, so a
later update of the deck still comes in. **Match the deck** drops your changes.

A deck without its cards has an empty box, for you to fill. The search offers this campaign's story
cards, those of its side-stories and every basic weakness. Tick **Offer story cards from every
campaign** for a card from another campaign, such as one carried over in Epic Campaign Mode. Cards the
log keeps in a section of their own, such as The Drowned City's artifacts, Edge of the Earth's
partners and The Scarlet Keys' keys, are never offered, since they never go in a deck.

The box counts as part of the log, even in Log-only Mode. It is the only place a paper log shows
what is in a deck. The Physical Log Simulation writes each box as it stands, and some achievements
are read from it.

arkham.life takes the box as filled in correctly. The Grimoire and the campaign guides often only
say to add a card to a deck, without saying to write it in the box.

## Epic Campaign Mode

Epic Campaign Mode plays campaigns one after another as one epic campaign, carrying the investigators who survive one into the next. Profiles show it with **Show Epic Campaign Mode widgets** in [Compile Settings](/guides/compile-settings#epic-campaign-mode-ecm).

### Starting one

An epic campaign starts from **New Campaign Archive**: on **Select Campaign**, tick **Epic Campaign Mode**, then pick its first campaign. Only a new archive can start one, so campaigns archived on their own can't be joined into one later.

The archive list shows an epic campaign as one row with a chain link icon, the icons of its campaigns in order, and the players and investigators of all of them. Its name opens the list of its campaigns, to open one. Ticking the row ticks all of them, and **Export .ahlifecam** on one of them exports the whole epic campaign.

### Its campaigns

The top of each campaign of an epic campaign shows where it stands: the icons of its campaigns in order, the one open lit and the others dimmed. Press another icon to go to that campaign, on the same tab. **Campaigns of the Epic Campaign** lists them with their difficulty and finish date. The last one also has **Next Campaign**, which adds the next campaign with the same name, players, player count and difficulty.

Only the last campaign can be deleted on its own. **Delete Epic Campaign** deletes every campaign of it.

### General tab

Its campaigns share their **Campaign Name** and their [Ultimatums, Boons and Refractions](#ultimatums-and-boons). Each of those has an asterisk after its label, and hovering the asterisk says it is shared. Changing them in one campaign changes them in all.

The rules ask each campaign to be on the same difficulty as the one before or higher. A lower one gets a warning, and is kept.

### Who carries on

A deck carries on from the campaign before when that campaign had the same investigator on the same back and they survived it, whoever played them. Any printing of the investigator counts, and the front can change, but a parallel back and the regular back build different decks, so they don't carry on from each other. This is worked out from the decks, so it follows any change to them. Under each deck in **Players & Decks**, a chain link button shows the experience its investigator earned in this campaign, as **ECM: 5 XP**, followed by **Continued (Total: 45 XP)** for a deck that carries on: the experience of its investigator's run so far, this campaign included. A deck of an investigator that an earlier campaign of the epic campaign killed, drove insane or devoured gets a warning.

The button, with its pencil, opens the deck's Epic Campaign Mode details to edit.

- **Experience earned in this campaign** is worked out from the deck's versions. The last scenario's experience often has no version of its own, so type the right number there. **Clear** empties the box and goes back to the deck's.
- A deck that carries on also has **Force this investigator ([investigator]) to be new instead of carried over from [campaign]**. Tick it when the team took that investigator again as a new one. Their run then starts here.

### The log line

The rules have the campaign log record "[investigator]'s total experience earned: X" for an investigator carried on. The **Logs** tab shows that line at its top, worked out from the campaigns before, so it follows any change to them. It isn't saved in the log.
