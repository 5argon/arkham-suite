---
title: 'Players & Play Groups'
order: 3
---

![A database holds players and play groups, one Compile Settings, the Campaign Archive and detached decks. Profiles are compiled from it. This page is about the players and play groups](./diagrams/database-map-players.svg)

## Players and player codes

Inside `.ahlifedb` is a list of **players**: everyone you record, such as the people at your table. Each player has a **player code**, a short code like `ABC-2DE-FGH` that is easy to read aloud.

A player code is how two databases recognise the same person. A new one is made up when a player is added, and you can type in one instead, or change it later. Within one database no two players, guests or play groups can have the same code.

For example, say you (A and B, maintained in the same `.ahlifedb`) just played with someone (C) you met for the first time, who keeps their own `.ahlifedb` that only contains C themself. After the campaign ended, both sides would like it in their database, without both doing the data input. With `.ahlifecam` exporting, only one side has to do the work, and the other side just imports.

A and B would be guests in C's `.ahlifedb`. If you tell C the player codes of A and B, C adds them as guests with those codes. When you import the campaign C shared, A and B come in as your players without any fix-ups, and C becomes a guest from your viewpoint. (You can still pick who each person becomes when importing. Matching codes just do it for you.)

![You keep A and B as players and C as a guest. C's own database keeps C as a player and A and B as guests. Each person has the same player code in both, so a campaign exported as .ahlifecam comes in matched](./diagrams/player-codes.svg)

## Guests

A **guest** is someone who played in one of your campaigns or standalones without being a player in your `.ahlifedb`. You add them while editing a campaign, with **Add guest**. If they use arkham.life too, type in their player code. Otherwise leave it blank and they get a new code of their own. Next time, **Add guest** lists the guests you had before, so the same person keeps one code across all your campaigns.

Guests have no profile, and you can't create one on the Players & Play Groups page. They are listed at the bottom of it instead. When you remove a player who played in a campaign, they move to the guests. They also leave every play group and sub-profile they were in. **Make them a player** turns a guest into a player again with the same code, so every campaign they played in counts for them. Play groups and sub-profiles have to be set up again.

![Players and guests both live in the database. Each player compiles to their own .ahlifepro, and starred players show first. Guests get no profile. Remove makes a player a guest, and Make them a player turns a guest into a player](./diagrams/players-and-guests.svg)

## Changing a player code

People often meet before they know each other's codes. A guest might start their own `.ahlifedb` long after you recorded them, and get a new code there. Change their code on your side to the one in their database:

- For a guest, press **Change player code** on their row on the Players & Play Groups page.
- For a player, press **Edit** and change **Player code**.

Every campaign, deck, play group and sub-profile follows the new code. Export the campaigns they played in as `.ahlifecam`, and they come in as that person on their side without picking.

![C got a new player code when you added them. Change player code to the one C has in their own database, and everything C played follows](./diagrams/change-code.svg)

A code someone else in your database already has is refused. When you add a player who already has a code in another database, type it in **Player code** so files that recorded them still match.

## Play Groups

Once you have a few players in your `.ahlifedb`, you can bundle some of them into a **play group**. A play group is just a name (like "The Usual Group") and a list of members picked from your players. A player can be in as many groups as you want.

The point of a play group is the combined profile. Every player already compiles into their own profile, but a play group compiles into one shared profile that aggregates across all of its members at once. It counts every campaign and standalone that any member played, even one played without the rest of the group, and every deck any member owns, detached decks included. You get the group's collective card usage, investigators played, campaign clears, endings, and everything else, as if the whole table were a single subject. It is handy for seeing how your regular group is doing together, on top of how each person is doing alone.

This is purely a viewing convenience, and it changes nothing about your data. A play group does not touch your campaigns or alter who participated in them. Members are stored as references to your players, so the group always reflects whoever is currently in it. Add or remove a member and the shared profile just recompiles around the new lineup. Delete the group and none of your campaigns or players are affected at all.

Overlapping players between play groups is possible, and I believe is quite a common pattern. For example, A and B live in the same home and could play 2P games together often, but every once in a while A, B, and C meet up to play 3P campaigns. You can have a Play Group for both [A, B] and [A, B, C].

![Play groups point at players. A and B are in both Home and The Usual Group, and C only in the second. Each group compiles to its own .ahlifepro, and campaigns don't change](./diagrams/group-references.svg)
