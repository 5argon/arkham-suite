---
title: 'The General Tab'
order: 1
---

## Difficulty

Perhaps the most wanted visualization in the profile is whether you've already won a campaign under a certain difficulty that you are interested in or not. This, of course, is a very important input.

Interestingly, difficulty is not directly written on the physical log. But one can still look at the content of the Chaos Bag, which is on the physical log since Edge of the Earth, to guess the difficulty that was played.

This field goes together with the **Outcomes** settings in [Compile Settings](/guides/compile-settings/campaigns#outcomes). Scenario win / loss, campaign win / loss, or the list of resolutions and endings reached can often be subdivided per difficulty for further insight.

## Start and finish date

Either date is fine. If you can remember one date and aren't sure which, input it as the finish date.

The most important function of dates is to be the default ordering of the archived campaigns in the list when you manage the database.

There are also calendar-type widgets for the profile viewer that take these dates and show what you've played over all those years. [Compile Settings](/guides/compile-settings/profile#names-and-dates-stripping) gives you stripping options so you can control how much you want to expose the dates. (e.g. You can expose just the year you played a particular campaign but not the exact month and date.)

### Getting the dates from ArkhamCards

![Where the finish date appears in the ArkhamCards campaign screen](./finish-date.webp)

When you look at an older archived campaign, this "last modified date" here is your Finish Date. **Make sure to not accidentally modify anything in this campaign, or you will permanently replace this date with today's date!**

Unfortunately, I've confirmed with the developer of ArkhamCards that it does have a "created at" date stored with each campaign, but it is hidden. For now, let's focus on recording the Finish Date which is visible as the last modified date.

## Draft Mode

Mark the campaign so the profile compiler skips it. This means both the campaign and the decks inside it will not contribute to anyone's profile. In the campaign listing, you can clearly see which ones are still in draft, with a filter to find just these.

You can use this mode to perhaps maintain an archive of an ongoing campaign, so you don't have to take too much time archiving by the time it finishes, at which point you want it to count towards the profiles.

The **Decks** page can list decks within **Draft Mode** campaigns. They'll get marked with a draft tag as well.

## Ending only

I made the tool to allow you to input as little as you like for a campaign. Even players who keep just physical campaign logs would still be able to get plenty for their profile by inputting just the logs. Ultimately, the campaign routing and results will be inferred from the logs, particularly the final log in the campaign before it ends. Note that normally "the investigators win the campaign!" isn't a real log that's recorded.

There's a gap in that approach. If a player doesn't even have the campaign log anymore and only retains the memory of clearing a campaign with a particular ending, they are forced to recall at least the final log in order to make the compiler recognize it as a specific campaign outcome.

By turning on this **Ending only** mode, the **Logs** and **Extra** tabs will both be replaced by the **Ending** tab where you can straight up specify the desired ending that you want the archive to represent. Widgets in the profile won't be that rich in this case but it's better than nothing.

## Display in Profile

The profile widgets can showcase individual archived campaigns in some cases, such as when one is curious about which campaigns contributed to a particular number. Turning off **Display in Profile** prevents the campaign from showing up in those kinds of lists, but still lets it contribute to the numbers and stats.

You can still display campaigns in the profile but with less exposure of data with **Names and Dates Stripping** in [Compile Settings](/guides/compile-settings/profile#names-and-dates-stripping).

## Photo (Private)

I've noticed myself randomly taking photos of the table while I play for the past 4 years, particularly when the table gets a bit ridiculous. I've only looked back at them just now while making arkham.life. It's been such a long time and I had to zoom in to see which investigators or campaigns were being played. They'll probably be much harder to identify as time goes by, and I wish I could see more about the campaign in the photo to relive the memories.

And so this feature was born. It allows you to attach exactly 1 photo per campaign archive, which will be automatically and heavily compressed (`.avif`, 50 KB, 1280x720) and stored within the archive. Those restrictions are there so you can stop worrying about `.ahlifedb` size bloat when using the feature, but the size will still bloat quickly compared to how small everything else is. For reference, about 50 campaigns recorded with full deck upgrades of 4 players still total only ~300 KB. It takes only 6 campaigns with one 50 KB photo each to reach that number.

The attached photo is only for the purpose of private viewing later. It **has no effect in any compiled profile**. (Obviously for privacy reasons, and also because I do not want to allow the `.ahlifepro` size to arbitrarily bloat unlike the `.ahlifedb`.)

There's a dedicated [Photos](/archive/photos) page accessible from the top menu **Archive > Photos** that collects all campaigns with a photo attached to show as a gallery. You can both view all the photos at once here and bulk-manage them.

You can use this feature to store a photograph of your physical campaign log as well. The handwriting can surprisingly hold a lot of memories.

![The Photos page](./photos.webp)

## Standalone Mode Instructions

When you archive a single scenario of a campaign played in Standalone Mode, you can specify whether you played with the "standalone mode instructions" box in the guide book or not. If that instruction box lets you customize the game, this form will ask the same questions.

![The Standalone Mode Instructions of The Depths of Yoth, which let the investigators choose the tally marks under Yig's Fury](./standalone-mode-instructions.webp)

The first scenario of most campaigns often comes without standalone mode instructions, as it implies you can play it as a standalone like you just started the campaign.

## Ultimatums, Boons, and Refractions

Record Ultimatums and Boons used within the campaign so you know whether it was cleared with any easier / harder modifications or not.

The profile does have some widgets that showcase your feat of using these Ultimatums (or Boons). You can customize how much of these to display in [Compile Settings](/guides/compile-settings/campaigns#ultimatums-and-boons).

They are also relevant for earning the achievement "Line in the Sand" which exists in most Chapter 1 campaigns, requiring you to use at least 3 Ultimatums. It can be automatically earned for you when you input Ultimatums here. In addition, [Compile Settings](/guides/compile-settings/campaigns#achievements) has a setting that completely hides every "Line in the Sand" achievement game-wide in case you really do not want to care.

A special setting **Automatic Ultimatum of Orthodoxy Usage** in [Compile Settings](/guides/compile-settings/campaigns#automatic-ultimatum-of-orthodoxy-usage) can automatically include the Ultimatum of Orthodoxy (the entire table must use the Taboo List) in this list under your desired conditions.

Refractions are per-campaign / per-scenario so you will only find those applicable to what you are archiving.

## Chaos Bag

Input the **final state** of the Chaos Bag. When you change the difficulty, a modal will appear to help you reset the bag to that campaign's starting bag for that difficulty. After doing so, don't forget to further change the bag's content to how it ended up at the end of the campaign.

![The Chaos Bag box on the physical campaign log of Edge of the Earth](./physical-log-chaos-bag.webp)

![The Chaos Bag of a The Forgotten Age campaign in ArkhamCards, opened from the campaign's screen](./arkhamcards-chaos-bag-phone.webp)

Some achievements and widgets read the final bag directly, such as finishing Edge of the Earth with 8 Frost tokens. The bag isn't checked against your logs, so make sure it is correct.

## Epic Campaign Mode

When you are archiving an epic campaign, since all the campaigns you play in sequence now count as one single campaign, some settings that were per-campaign in this tab will be shared and stay the same even after you switch between campaigns played within an epic campaign. They are marked with an asterisk near the form.

Epic Campaign Mode plays campaigns one after another as one epic campaign, carrying the investigators who survive one into the next. Profiles show it with **Show Epic Campaign Mode widgets** in [Compile Settings](/guides/compile-settings/campaigns#epic-campaign-mode-ecm).

Its decks also show who carries on (see [The Players & Decks Tab](/guides/archive/players-and-decks#epic-campaign-mode)), and its log has a line of its own (see [The Logs Tab](/guides/archive/logs#epic-campaign-mode)).