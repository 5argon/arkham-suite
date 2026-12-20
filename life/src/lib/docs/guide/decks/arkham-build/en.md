---
title: 'Import from arkham.build'
order: 2
---

[arkham.build](https://arkham.build) is a modern online deck builder and storage. It also offers a connection to [arkhamdb.com](https://arkhamdb.com) which has existed since the early era of this game. You might have gone through both services and have decks in both.

A very relevant feature of arkham.build in relation to arkham.life is the **Data export** feature ([**Settings > Support > Data export**](https://arkham.build/settings?tab=support)) which is not possible in arkhamdb.com. This exports all the decks you ever created as one `.json` file.

![Data export in arkham.build's settings](./data-export.webp)

And it's not just those made and hosted in arkham.build. If you use the **Connections** feature ([**Settings > Account > Connections**](https://arkham.build/settings?tab=account)) to connect your arkham.build ID to arkhamdb.com, you get all the decks you made there as well in one click!

![Connections in arkham.build's settings](./connections.webp)

"Decks" in this game can have upgrades. (You can go to the previous / next version of the deck with the buttons offered in those deckbuilder services.) These are the best evidence that you really played them and want them to count in the profile you are making here. After importing them all as **detached decks**, you will already be able to see interesting profile pages of player card and investigator usage even before any campaign is involved.

The diagram below shows "decks with upgrades" as multiple card icons surrounded by a rounded rectangle. Blue represents decks hosted in arkhamdb.com. Purple represents decks hosted in arkham.build. In the exported `.json`, you are interested in the decks with upgrades from either source, and **not** the plain decks which might be either decks you drafted for fun or decks you made for publishing in arkhamdb.com.

![Visualization of a data export from arkham.build](./diagrams/arkham-build-export.svg)

However, it's trickier if you played Standalone Mode as well, as those would also result in plain decks (without any upgrades) but you actually played those and want them to count towards your profile. In this case you could tag those decks as far as you can remember. This tool will offer some help in selecting the right decks to add to your profile, including filtering by deck tags.

## How to import your decks

Importing the Data Export JSON is the fastest way to fill a profile with the cards and investigators you played.

First, go get that **Data export `.json`** from [arkham.build](https://arkham.build), that is, [**Settings > Support > Data export**](https://arkham.build/settings?tab=support). (Do this after connecting to arkhamdb.com in [**Settings > Account > Connections**](https://arkham.build/settings?tab=account) if you want the decks you created there as well.) Open arkham.build in the browser you build decks in, since the file also has the decks kept only in that browser.

1. In arkham.life, go to the **Decks** page and select a player to **import all decks into**.
2. Press **Import from arkham.build** and follow the steps there.
3. Follow the wizard and try to weed out the decks you didn't actually play, then confirm the import of the remaining decks.

The sections below explain the steps of the wizard.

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

## Result overview

![Visualization of the imported decks](./diagrams/decks-in-database.svg)

After the wizard has hopefully helped you filter out the decks you did not actually play, the remaining decks go into the space called **detached decks**. Your profile compiles decks from both these detached decks (adds to player card and investigator usage) and the decks you stored within each campaign archive (adds to campaign statistics, as well as player card and investigator usage).

Importing opens the player's Decks page with the new decks. To take some back, tick **Enable selection**, tick them and press **Remove N detached decks**.

Later, when you decide to record campaigns and those campaigns use the decks you have already imported into the detached decks storage, you'll have an option to move the decks out of the detached decks storage into the campaign archive storage, so each deck still counts towards your profile only once. The tool will try its best so you don't mistakenly import the same deck 2-3 times and unknowingly triple your stats. (Some slip-ups might still be possible, but you can fix the dupes anytime on the **Decks** page.)

Repeat the import for other players you maintain in the database, perhaps with their own arkham.build ID. If you host everyone's decks in your own arkham.build / arkhamdb.com ID, you'd have to be more selective on import about which are really yours and which are your friends'. The Play Group feature will still allow you to later combine the profiles of you and your friends together, so it's better to keep ownership as separate as possible here.
