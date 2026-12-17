---
title: 'Import from arkham.build'
order: 2
---

## Get the arkham.build Data Export JSON

1. Open [arkham.build](https://arkham.build) in the browser you build decks in. Press the gear at the top right.

![The gear at the top right of arkham.build](./gear.webp)

2. Open the **Support** tab and press **Export data**. Your arkham.build Data Export JSON downloads, with a name starting with `arkham-build-`.

![Export data in the Support tab of arkham.build's settings](./export.webp)

3. Come back here, press **Choose file** and pick it.

The Data Export JSON has every deck arkham.build keeps for you, with all their upgrades. That is the decks in your arkham.build account, the decks kept only in that browser, and your ArkhamDB decks when arkham.build is connected to ArkhamDB in its **Connections** settings.

## Everything comes in unless removed

Every deck in the Data Export JSON that can come in does. arkham.build exports every deck it keeps, also the ones you only tried out, and can't pick which. Each step before **Review** takes decks out of what **Review** lists. A step with no decks to show is skipped, and the steps shown are numbered in order.

1. **Found already in the database** shows the decks already in your Campaign Archive, and whose they are there. Press a person to see only theirs. These decks stay out, so no deck is counted twice. It is the same deck when any of its versions matches. Tick a deck to add it anyway, as a detached deck of this player. A deck that is already this player's there then counts twice for them. Detached decks that already have every version in the Data Export JSON stay as they are.
2. **No upgrades or XP** shows the decks never upgraded, and those holding only level 0 cards. They most likely never went through a campaign, so they are out from the start. Tick the ones you remember playing to keep them.
3. **Tags** lists the tags of the decks still in the import. Every tag starts ticked. Untick one to remove every deck with it. **No tags** stands for the decks without any.
4. **Review** lists what is left. Search, sort and filter it, then remove decks one at a time, by selecting several, or with **Remove the N decks outside this filter**. **Removed** lists what you took out, to put back.

The bar at the bottom shows how many decks are left for the review, and moves on to the next step. **Review import** is on the last step.

A detached deck already here takes the newer versions in the Data Export JSON. When this database has more versions of it than the Data Export JSON, importing it is skipped.

## Players and dates

Every new deck goes to the player whose Decks page you came from. To import for someone else, start from their Decks page.

New decks are dated at their last update in arkham.build. To date them today instead, pick **Today** under **Assign each deck's played date to** in the **Import these decks?** window. Any date can be changed later on the Decks page.

## After importing

The new detached decks count toward each player's deck and card stats. Campaigns and standalones don't change.

Importing opens the player's Decks page with the new decks. To take some back, tick **Enable selection**, tick them and press **Remove N detached decks**.
