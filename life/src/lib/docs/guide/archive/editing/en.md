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
[Wins and Losses](/guides/compile-settings#wins-and-losses) in Compile Settings shows the endings as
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

The ending counts toward clears, endings and wins like a full campaign log. Widgets that read the rest of the log have nothing from this campaign.

Turning it on removes what the **Logs** and **Extra** tabs held, after asking. The chaos bag stays. Turning it off keeps the ending as a log entry, so you can fill in the rest of the log from there.

## Display in profile

**Display in Profile** decides whether this campaign is listed on your profile, in the calendar and the campaigns played.

- **Visible**: listed, under its name.
- **Hidden**: left off those lists. Its decks still show, under the official campaign name without yours, as if you stripped campaign names.

Your statistics count it either way: cards played, investigators, clears and achievements. To leave a campaign out of everything, make it a draft.

To hide every campaign's name or dates instead, use **Names and Dates** in [Compile Settings](/settings).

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
- **Attach Detached Decks** moves decks from the Decks page into this campaign. Pick whose detached decks to look through, players and No Player alike, then search, sort and filter them. Tick the ones played here and press **Attach**. A deck keeps its player when they play in this campaign, and has no player otherwise.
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
