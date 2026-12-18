---
title: 'Players & Play Groups'
order: 3
---

![A database holds players and play groups, one Compile Settings, the Campaign Archive and detached decks. Profiles are compiled from it. This page is about the players and play groups](./diagrams/database-map-players.svg)

## Players and player codes

Players are the base unit of what a profile can be compiled for. You can assign each player a readable name, an avatar using any player card's image for easier identification, and a player code.

When you archive a campaign, inside is a list of participating players so it knows who to add the +1 play count of that campaign to. If you add decks within that campaign, those decks need to be paired with the players to know who to add investigator and player card usage to.

When you import decks as detached, you also need to specify which player the decks will go to, because those decks will all contribute to that player's profile.

The player code is a randomized string in this format: `XXX-YYY-ZZZ`. You can edit this code at any time, and there is no guarantee of uniqueness among players in the world or something like that. It is there to identify the player where the natural name might be difficult to make compatible (like as a part of the URL). It is also useful in exporting and importing, where the system can look at the matching player code (and not the player name) to offer additional features.

You can "star" players in order to give them priority in most UIs on the site. The unstarred players might require clicking the **Show all players** button, or not, but they are sorted lower. There's still a level under unstarred players that you can use, that is, guests.

## Guests

![Guests](./diagrams/players-and-guests.svg)

When archiving a campaign, if you are playing with someone new or an infrequently returning player, you can quickly conjure up a new player name on the spot to represent them, without going to **Players & Play Groups**. Every time you do this, they are gathered at the bottom of the **Players & Play Groups** page in the **Guests** section.

It might look like they are no different from real players, even having their own player code. But since they are not explicitly created players, if you go into each campaign archive that uses that guest and remove all instances of them, that guest will automatically disappear from the **Players & Play Groups** page. (As opposed to real players, where you can create one and they stay there even without any usage.)

Guests are considered the same instance by matching the player code. It is possible to reuse guests in each campaign archive with the same player code but a different display name each time. The entry that appears in **Players & Play Groups** will simply use the most recent name used.

Their importance in the UI design differs, and some per-player features are not prepared for guests.

- Most UIs that list all players in the database won't show you guests.
- You cannot compile a profile for guests. They are not shown in the list of profiles you can view.
- Guests aren't given their own personal detached deck storage. You cannot import detached decks to guests.
- On the **Decks** page, real players get their own personal page to manage all their campaign-tied decks and detached decks. Guests get one single page containing the campaign-tied decks attached to any guest ever created. You cannot import detached decks on this page.

You can promote any guest to a player at any time, and they will be given dedicated detached deck storage, starting from empty. For example, you might realize that someone who was a guest has played with you unexpectedly often, enough for you to maintain records for them.

Deleting a player that is already used in any campaign archive will demote them to a guest, because I don't want deleting a player to affect anything in the already archived campaigns.

However, if you delete a player that has any detached decks, they lose the detached deck storage as well. Before all those decks are gone along with the demotion to a guest, you are offered the option to move all the decks to **No Player**, which is a box of detached decks belonging to no one, or decks imported to a campaign but not assigned to any player.

## Play Groups

![Play Groups](./diagrams/group-references.svg)

One of the core designs of this system is that a profile is additive. With this being a cooperative game, you often feel like you've "played with" certain player cards or investigators already, even though it was your friends who piloted them.

This feature allows grouping up any number of players to create a new unit of profile compilation. You might want to see if any player cards or investigators are completely unused even with everyone's profile combined, for example.

## Sub-profiles

![Sub-profile feature](./diagrams/sub-profiles.svg)

You normally need to specify which single player or single play group to make an `.ahlifepro` out of.

But a common desire is to be able to swap between several `.ahlifepro` quickly when viewing, preferably maintaining what you are currently viewing. (e.g. a section about investigators played so far for me alone, and in the eyes of me plus all others in my play group.) If I'm sharing "my profile", surely I also want to show off my most frequent table and how much we've been through together, as if it is also a part of my profile.

The **sub-profile** feature lets you assign, for any player or play group, any number of **other** players and play groups to also have their own profiles compiled, then nests those all under yours as one `.ahlifepro` file. A **Switch Profile** button then appears when you are viewing your profile, for swapping between them.

A visitor to your profile normally starts on the main profile you compiled the `.ahlifepro` for, and it requires some clicks to swap to a sub-profile. So you can design it depending on what you consider more important. For example, I could compile the `.ahlifepro` of my usual 4P play group instead of the profile of the player that represents me, where this play group uses the sub-profile feature to include the individual profiles of me and the other 3 members. The visitor seeing the profile will then, from the start, see the impressive player card coverage of an entire play group.

![A play group with its members as sub-profiles](./diagrams/group-sub-profiles.svg)

This adds size additively to your compiled profile, as you might be expecting.