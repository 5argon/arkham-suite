---
title: 'Moving, Removing and Exporting'
order: 3
---

Detached decks can move to another player and be removed. Any deck with its cards can be exported to a file. Campaign-tied decks belong to their campaign, so they are moved and removed in the Campaign Archive. Removing one there can also keep it, as a detached deck of No Player.

## Editing a detached deck

A detached deck's **Edit** button opens the deck's settings. **Played on date** changes when it was played. **Move to Another Player** and **Remove** are below.

## Selecting decks

Tick **Enable selection** to put a tick in front of each deck. **Select all on this page** ticks every deck shown, and **Clear** unticks them all. The buttons that appear then work on the ticked decks. Moving and removing skip ticked decks that are in a campaign or standalone.

## Moving decks to another player

**Move to Another Player**, shown when there is another player, lists the other players. Press one and the deck is theirs. To move several at once, tick them and press **Move N detached decks**.

![A detached deck of player A can move to player B. Removed, it goes to No Player, and can move from there to a player again. Delete takes it out of the database](./diagrams/move-and-remove.svg)

## Removing decks

**Remove** asks what to do with the decks. **Move to No Player** keeps them in the database for no one, and they count toward no profile. **Delete** takes them out of the database altogether. To remove several at once, tick them and press **Remove N detached decks**.

On No Player the button is **Delete**, and **Delete N detached decks** for ticked decks. It takes them out of the database. A deck there can also **Move to a Player**, from its **Edit** button or with **Move N detached decks**.

## Exporting decks

**Export All N** saves every deck the list shows as one arkham.build Data Export JSON, campaign-tied decks included. After a search or a filter, or with a kind picked under **Show**, it is **Export All Filtered (N)**. To pick decks yourself, tick them and press **Export selected decks**. It is the same format arkham.build exports, with each deck's whole upgrade chain. **Import from arkham.build** on a player's Decks page or on No Player reads it back.

Decks recorded without their cards, such as investigator-only decks, are not exported. The Data Export JSON doesn't say who played a deck or the date you gave it. On import the decks go to the page you import on, dated by their last update.
