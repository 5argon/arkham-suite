---
title: 'Detached Decks'
order: 1
---

![Detached decks in the database](./diagrams/database-map-decks.svg)

Each created player in the database gets their own space to store detached decks. They are decks which aren't used in any campaigns imported directly inside the **Decks** page, that you want to count as already played.

Therefore, importing all decks you ever played as detached decks is a quick way to see the investigators and player cards half of the profile immediately without taking time meticulously archiving each campaign one by one in order to nest the decks inside properly.

## Recording detached decks

Open a player on the Decks page, or No Player, then use one of these.

**Import from URLs** takes one deck link or ID per line. Each line brings in the deck's whole upgrade chain, so any version of the deck will do. Decks already recorded somewhere are skipped.

The same window also takes **deck JSON files**, such as arkham.build's Export JSON of a deck. A file holds only that one version of the deck, so each one comes in alone, without its earlier versions or upgrades. arkham.build leaves the links to other versions out of the file even when the deck is an upgrade. Use a file only for a deck that has no link to paste.

**Import from arkham.build** reads the **arkham.build Data Export JSON**, with every deck you keep there. [Import from arkham.build](/guides/decks/arkham-build) shows how to get the file and how the list works.

**Create Investigator-only Deck** records a play of an investigator without its deck. Use it for campaigns you remember playing but whose deck you no longer have. Set how many plays it stands for. The date is optional, and a play without a date still counts. When the investigator makes a deckbuilding choice, such as a second class or a deck size, you can pick it too. A parallel back asks for its own choices.

## What they count toward

Detached decks count toward the player's deck and card stats on the Player Cards and Investigators pages of their profile, and of the play groups they are in. They count toward nothing a campaign log decides, such as clears, wins and losses, achievements or trauma. An investigator-only deck only counts as a play of its investigator.

![What each kind of deck counts toward](./diagrams/deck-kinds.svg)

## Attaching a deck to a campaign later

A campaign's or standalone's **Use Detached Decks**, in its Players & Decks tab, asks for one of its players, then lists that player's detached decks. Tick the ones played in it and attach them. They keep that player. To attach a deck of No Player, first move it to one of those players. [Adding decks](/guides/archive/players-and-decks#adding-decks) has more.

When you later import the same deck into a campaign or standalone, arkham.life finds the detached copy, whoever's it is, and says it is attached instead of imported. Confirm, and the campaign's deck takes its place and its player. Cancel imports nothing. **Import .ahlifecam** does the same for the campaigns and standalones in the file.

Investigator-only decks are never attached. They are plays of their own, so a campaign never asks about them, and **Use Detached Decks** leaves them out.
