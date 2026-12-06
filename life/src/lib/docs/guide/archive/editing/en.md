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

## Display in profile

**Display in Profile** controls whether this archive's **existence** is shown on your profile — some
widgets (the calendar and the "campaigns played" list) name individual campaigns and when you played
them. It also decides whether this campaign appears in a compiled profile you deploy or export.

This affects the campaign's _existence_ only. Your **aggregate statistics** (cards played,
investigators, clears, achievements, …) always count this campaign regardless of the setting.

- **Default** — follows your account-level **Default Archive Display in Profile** setting (on
  **Compile Settings**). Changing that setting instantly affects every archive left on _Default_.
- **Visible** — its existence is always shown, regardless of your default.
- **Hidden** — its existence is never shown, regardless of your default.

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
