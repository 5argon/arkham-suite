---
title: 'Detached Decks'
order: 5
---

The Decks page lists every deck a player has played. A deck is one of three kinds, and the row above the search picks which to show:

- **Campaign-tied decks** are in a campaign or a standalone of the Campaign Archive, with their cards or without.
- **Detached decks** belong to no campaign or standalone.
- **Detached investigator-only decks** record an investigator without the cards, outside any campaign or standalone.

![A database holds players and play groups, one Compile Settings, the Campaign Archive and detached decks. Profiles are compiled from it. This page is about the detached decks](./diagrams/database-map-decks.svg)

To record detached decks, open a player on the Decks page and press **Import from URLs**. Paste one deck link or ID per line. Each line brings in the deck's whole upgrade chain, so any version of the deck will do. Decks already recorded somewhere are skipped.

The same window also takes **deck JSON files**, such as arkham.build's Export JSON of a deck. A file holds only that one version of the deck, so each one comes in alone, without its earlier versions or upgrades. arkham.build leaves the links to other versions out of the file even when the deck is an upgrade. Use a file only for a deck that has no link to paste.

**Import from arkham.build** reads the data export of arkham.build, with every deck you keep there. [Import from arkham.build](/guides/decks/arkham-build) shows how to get the file and how the list works.

**Create Investigator-only Deck** records a play of an investigator without its deck. Use it for campaigns you remember playing but whose deck you no longer have. Set how many plays it stands for. The date is optional, and a play without a date still counts.

## Exporting decks

**Export All** saves every deck the list shows, after search and filters, as one JSON file. To pick decks yourself, tick **Enable selection**, tick the decks, then press **Export selected decks**. The file is in the same format as arkham.build's data export, with each deck's whole upgrade chain. **Import from arkham.build** on any player's Decks page reads it back.

Investigator-only decks have no cards, so they are not exported. The file doesn't say who played a deck or the date you gave it. On import the decks go to the player you pick, dated by their last update.

## Removing decks

A detached deck's **Edit** button has **Remove**. To remove several at once, tick **Enable selection**, tick the decks, then press **Remove detached decks**. Decks in a campaign or standalone stay even when ticked. Remove those in the Campaign Archive.

## What they count toward

Detached decks count toward the player's deck and card stats on the Player Cards and Investigators pages of their profile. They count toward nothing a campaign log decides, such as clears, wins and losses, achievements or trauma. An investigator-only deck only counts as a play of its investigator.

## Attaching a deck to a campaign later

When you later import the same deck into a campaign, arkham.life finds the detached copy and asks to attach it. The campaign's deck takes its place. If the campaign's deck has no player yet, it takes the player of the detached deck.

Investigator-only decks can't be matched that way. When a campaign gets a deck of the same investigator, they are listed unticked. Tick the ones that are this campaign's to attach them. Importing a `.ahlifecam` asks the same.
