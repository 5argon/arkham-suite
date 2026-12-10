---
title: 'Detached Decks'
order: 1
---

A detached deck is a deck recorded without a campaign or standalone. Use them for decks you played whose campaign you didn't record, so their cards and investigators still count.

![A database holds players and play groups, one Compile Settings, the Campaign Archive and detached decks. Profiles are compiled from it. This page is about the detached decks](./diagrams/database-map-decks.svg)

## Recording detached decks

Open a player on the Decks page, or No Player, then use one of these.

**Import from URLs** takes one deck link or ID per line. Each line brings in the deck's whole upgrade chain, so any version of the deck will do. Decks already recorded somewhere are skipped.

The same window also takes **deck JSON files**, such as arkham.build's Export JSON of a deck. A file holds only that one version of the deck, so each one comes in alone, without its earlier versions or upgrades. arkham.build leaves the links to other versions out of the file even when the deck is an upgrade. Use a file only for a deck that has no link to paste.

**Import from arkham.build** reads the data export of arkham.build, with every deck you keep there. [Import from arkham.build](/guides/decks/arkham-build) shows how to get the file and how the list works.

**Create Investigator-only Deck** records a play of an investigator without its deck. Use it for campaigns you remember playing but whose deck you no longer have. Set how many plays it stands for. The date is optional, and a play without a date still counts. When the investigator makes a deckbuilding choice, such as a second class or a deck size, you can pick it too. A parallel back asks for its own choices.

## What they count toward

Detached decks count toward the player's deck and card stats on the Player Cards and Investigators pages of their profile. They count toward nothing a campaign log decides, such as clears, wins and losses, achievements or trauma. An investigator-only deck only counts as a play of its investigator.

![What each kind of deck counts toward. A campaign-tied deck counts as a play of its investigator, toward card stats, and toward wins, achievements and trauma. A detached deck counts as a play and toward card stats. An investigator-only deck counts only as a play](./diagrams/deck-kinds.svg)

## Attaching a deck to a campaign later

A campaign's **Use Detached Decks**, in its Players & Decks tab, lists the detached decks of the players you pick and of No Player. Tick the ones played in it and attach them. A deck keeps its player when they play in the campaign, and has no player otherwise. [Adding and removing decks](/guides/archive/editing#adding-and-removing-decks) has more.

When you later import the same deck into a campaign, arkham.life finds the detached copy and asks to attach it. The campaign's deck takes its place. If the campaign's deck has no player yet, it takes the player of the detached deck.

Investigator-only decks can't be matched that way. When a campaign gets an imported deck of the same investigator, the investigator-only decks of its players and of No Player are listed unticked. Tick the ones that are this campaign's to attach them. Importing a `.ahlifecam` asks the same. **Create Investigator-only Deck** in a campaign asks nothing: it records a play of its own, and a detached one of the same investigator keeps counting its own play.
