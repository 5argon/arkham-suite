---
title: 'Campaign Archive'
order: 4
---

![Overview of where campaigns sit in the database](./diagrams/database-map-archive.svg)

**Campaign Archive** is the data input point, along with detached decks imported in the **Decks** page. Decks are also stored within each campaign, tied to a player. If you rigorously archive all the campaigns you play, you'll have no need to also import detached decks to populate the profile.

The "Campaign" Archive includes a specific page to record Standalone Mode play. You will be able to select from a list of Scenario Pack products, or pick a scenario within a campaign product.

You can export archived campaigns / standalones as `.ahlifecam` which could be imported into another `.ahlifedb`. In this process, player ownership of the decks inside could be remapped for the destination database.

## Data structure of the archive

![Data structure of the archive](./diagrams/campaign-structure.svg)

There are five tabs within each archive asking for the data. You'll get a more detailed profile the more you fill in. It is good to know the effect of each one, so you know what would happen when you are not able to fill something in.

- **[General](/guides/archive/general)**: Difficulty level, start and finish dates, compile settings for this specific campaign (e.g. mark as draft so it doesn't compile this one yet), list of side-stories added within, Ultimatums and Boons used, and so on. You can custom-name each archive so you can recall it from the title. I'm making an exception for the Chaos Bag (the bag's content at the time of the campaign's end) to be in this tab instead of **Logs**. (There's a space to record "Chaos Bag" in the physical log since Edge of the Earth.)
- **[Players & Decks](/guides/archive/players-and-decks)**: Select participating players for this campaign. Then you can import decks from a deck hosting service such as arkhamdb.com or arkham.build (there is no deck builder / deck input from scratch on this site) and assign the players to them, ultimately counting the investigator and player card usage towards their profiles. Players who play physical only can create an "investigator-only deck" to simply add a play count for that investigator. Trauma, death, and insanity can be specified here. Note that this tab corresponds to the table at the top of the physical log, so it is another tab split off from the actual **Logs** tab.
- **[Logs](/guides/archive/logs)**: Look at the actual campaign log provided at the back of the campaign guide book. This tab is designed so you can copy everything there. (Except players and their investigators, which already go in the **Players & Decks** tab.) Logs are input via a fuzzy search text box that makes sure you use a valid log that the profile compiler understands. Campaign-specific collectibles are given dedicated input forms here just like on the real log.
- **[Achievements](/guides/archive/achievements)**: The list of officially provided achievements. Many achievements need manual tracking and checking when earned. One huge feature of this site is that it can infer you've earned some achievements from already inputted data! So even if you weren't diligent in checking the achievement lists before, you might see some light up in your profile already after some archiving.
- **[Extra](/guides/archive/extra)**: The most detailed thing the archive could ask for. This is data such as the resolution or victory points obtained in each scenario. It's here because I think interesting widgets could be made out of this data, and the popularity of the ArkhamCards app makes it possible to retroactively fill in these forms.

![The physical campaign log of Night of the Zealot](./physical-log.webp)

Campaign logs since Chapter 2 also have a box to mark the XP obtained in each scenario. This corresponds to some of what the **Extra** tab asks for.

![The physical campaign log of Children of Blood, with its XP boxes](./physical-log-xp.webp)

There is a lot of per-campaign logic that attempts to interpret the input data into your profile, often trying so that you have to input as little as possible in the archive to get good looking widgets. It is all listed in the [Campaign Quirks](/guides/campaign-quirks) page.