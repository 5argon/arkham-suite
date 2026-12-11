---
title: 'Editing a Campaign'
order: 1
---

The **General** tab holds most of a campaign's fields; the player count is on **Players & Decks**.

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

It is ideal if both start and finish dates are provided. Searching your archive for a specific date will then hit any date between start and finish. It also helps a calendar-like visualization show how long it took to finish the campaign, accounting for all the off days in between.

### Unfortunately

I've confirmed with the developer of ArkhamCard that it does have a "created at" stored with each campaign, but it is hidden. For now, let's focus on recording Finish Date which is visible as the last modified date.

## Finish date

Optional. For some groups, a campaign might take months to finish. The finish date can identify the campaign better than the start date.

Just the start or finish date alone can help identify what you played in what years. If the start and finish dates span across years, the start date is prioritized as the year you played it.

It is ideal if both start and finish dates are provided. Searching your archive for a specific date will then hit any date between start and finish. It also helps a calendar-like widget to show how long it took to finish the campaign, accounting for all the off days in between.

### Where to find it in ArkhamCards

![Where the finish date appears in the ArkhamCards campaign screen](./finish-date.webp)

When you look at older archived campaign, this "last modified date" here is your Finish Date. **Make sure to not accidentally modify anything in this campaign, or you will permanently lose this date!**

## Draft mode

While this is checked, nothing in this archive contributes to anyone's profile — it's excluded from
profile statistics and from any compiled profile you deploy or export. Use it for a campaign you're
still setting up, or one you don't want counted yet.

## Ending only

For a campaign you remember only the ending of. Tick **Ending only** and the **Logs** and **Extra** tabs give way to an **Ending** tab. Pick how the campaign ended there: a best ending, a win, a special ending or a loss, or **Not finished**.

The ending counts toward clears, endings and wins like a full campaign log. Widgets that read the rest of the log have nothing from this campaign. It has no campaign log sheet: **Simulate Physical Log** isn't offered for it, here or in a profile.

Turning it on keeps what the **Logs** and **Extra** tabs held, but nothing reads it while Ending only is on. The **Ending** tab starts at the ending that log reached. Turning it off brings the log back as it was, without the ending picked here. A campaign with no log before keeps the picked ending as its log, so you can fill in the rest from there. The chaos bag stays either way.

## Display in profile

**Display in Profile** decides whether this campaign is listed on your profile, in the calendar and the campaigns played.

- **Visible**: listed, under its name.
- **Hidden**: left off those lists. Its decks still show, under the official campaign name without yours, as if you stripped campaign names.

Your statistics count it either way: cards played, investigators, clears and achievements. To leave a campaign out of everything, make it a draft.

To hide every campaign's name or dates instead, use **Names and Dates** in [Compile Settings](/settings).

## Photo

Attach one photo to a campaign or a standalone, such as the table at the end of the last scenario. **Attach photo** makes it into an AVIF of at most 50 KB, as large as that allows up to 1280 × 720, and keeps only that, so a photo for every campaign still fits in your save. It is turned the way your camera held it. Where it was taken, and anything else the camera wrote into the file, is left out. Its pixel size and file size show above **Show photo**, which opens it. **Remove photo** takes it off, so you can attach another.

![The section in a campaign's General tab: the size, then Show and Remove](./photo.webp)

[Photos](/archive/photos), under **Archive** in the menu, shows every photo attached, newest first. Press one to see it large with its play's details, step to the photos before and after it, and open its campaign or standalone.

![The Photos page: table shots in a grid, each over its play's name, campaign, players and date](./photos.webp)

Its top says how many photos there are and how much space they take in your database. **Edit** lets you tick photos and delete them together with **Delete selected**, which first shows the space it frees and what the photos take after. A deleted photo keeps its place on the page until you leave it, so you can attach another there with **Attach photo**. **Show campaigns and standalones without a photo** adds every campaign and standalone that has none, each with **Attach photo**.

Photos are only for you. They are saved in your `.ahlifedb`, an exported `.ahlifecam` leaves them out, and a compiled `.ahlifepro` never has them.

## Player count

How many players this campaign should be considered as, for your profile and the campaign widgets.

The players and decks you add **imply** a count, but don't fix it — so you control it here:

- **Auto** (default) — the number of players added to this campaign, capped at 4. Good for the common
  case.
- **1 / 2 / 3 / 4** — an explicit override. Use this when people dropped in and out, or you actually
  played at a lower (or different) count than the bodies present imply.
- **Unspecified** — deliberately record no player count.

"Auto" is resolved to a concrete number when your profile is compiled, so a later change to the
participants is reflected the next time it rebuilds.

## Adding and removing decks

The **Players & Decks** tab adds decks three ways.

- **Import Decks** takes deck links or IDs, and deck JSON files. Each link brings in the deck's whole upgrade chain.
- **Use Detached Decks** moves decks from the Decks page into this campaign. Pick whose detached decks to look through, players and No Player alike, then search, sort and filter them. Tick the ones played here and press **Attach**. A deck keeps its player when they play in this campaign, and has no player otherwise.
- **Create Investigator-only Deck** records an investigator without the cards.

A standalone keeps only the latest version of each deck.

A deck's remove button asks what to do with it. **Move to No Player** keeps it in the database as a detached deck of no player, so it no longer counts toward the profile of the player it had here. **Delete** takes it out of the database for good.

## Trauma, death, and insanity

Each deck in a campaign can record what the campaign left its investigator with at the end: their
physical and mental trauma, and whether it killed them, drove them insane or devoured them. Press the
heart button under a deck in **Decks** to set them.

As in the rules and ArkhamCards, physical trauma that reaches the investigator's health kills them,
and mental trauma that reaches their sanity drives them insane, without picking it. Lower the trauma
and they are back. Killed, driven insane or devoured picked by hand stays, whatever their trauma.

A profile shows them on its Investigators pages, in **Death and Insanity** and **Trauma** side by
side, and on each investigator's page, where their portrait in **Death and Insanity** fades to sepia
once a campaign killed them, drove them insane or devoured them. Each count of **Death and Insanity**
opens its decks. A play on a difficulty or campaign group the profile doesn't track counts nothing
there. **Trauma, Death, and Insanity** in Compile Settings can keep them off the profile.
