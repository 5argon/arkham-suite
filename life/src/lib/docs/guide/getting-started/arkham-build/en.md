---
title: 'Importing Decks from arkham.build'
order: 2
---

[arkham.build](https://arkham.build) is a modern online deck builder and storage. It also offers a connection to [arkhamdb.com](https://arkhamdb.com) which has existed since the early era of this game. You might have gone through both services and have decks in both.

A very relevant feature of arkham.build in relation to arkham.life is the **Data export** feature ([**Settings > Support > Data export**](https://arkham.build/settings?tab=support)) which is not possible in arkhamdb.com. This exports all the decks you ever created as one `.json` file.

![Data export at the bottom of the Support tab in arkham.build's settings, with its Export data button](./data-export.webp)

And it's not just those made and hosted in arkham.build. If you use the **Connections** feature ([**Settings > Account > Connections**](https://arkham.build/settings?tab=account)) to connect your arkham.build ID to arkhamdb.com, you get all the decks you made there as well in one click!

![ArkhamDB connected in the Connections section of arkham.build's settings](./connections.webp)

"Decks" in this game can have upgrades. (You can go to the previous / next version of the deck with the buttons offered in those deckbuilder services.) These are the best evidence that you really played them and want them to count in the profile you are making here. After importing them all as **detached decks**, you will already be able to see interesting profile pages of player card and investigator usage even before any campaign is involved.

The diagram below shows "decks with upgrades" as multiple card icons surrounded by a rounded rectangle. Blue represents decks hosted in arkhamdb.com. Purple represents decks hosted in arkham.build. In the exported `.json`, you are interested in the decks with upgrades from either source, and **not** the plain decks which might be either decks you drafted for fun or decks you made for publishing in arkhamdb.com.

![Visualization of a data export from arkham.build](./diagrams/arkham-build-export.svg)

However, it's trickier if you played Standalone Mode as well, as those would also result in plain decks (without any upgrades) but you actually played those and want them to count towards your profile. In this case you could tag those decks as far as you can remember. This tool will offer some help in selecting the right decks to add to your profile, including filtering by deck tags.

## How to import your decks

Importing the Data Export JSON is the fastest way to fill a profile with the cards and investigators you played.

First, go get that **Data export `.json`** from [arkham.build](https://arkham.build), that is, [**Settings > Support > Data export**](https://arkham.build/settings?tab=support). (Do this after connecting to arkhamdb.com in [**Settings > Account > Connections**](https://arkham.build/settings?tab=account) if you want the decks you created there as well.)

1. In arkham.life, go to the **Decks** page and select a player to **import all decks into**.
2. Press **Import from arkham.build** and follow the steps there.
3. Follow the wizard and try to weed out the decks you didn't actually play, then confirm the import of the remaining decks.

More detailed explanations are in [Import from arkham.build](/guides/decks/arkham-build).

## Result overview

![Visualization of the imported decks](./diagrams/decks-in-database.svg)

After the wizard has hopefully helped you filter out the decks you did not actually play, the remaining decks go into the space called **detached decks**. Your profile compiles decks from both these detached decks (adds to player card and investigator usage) and the decks you stored within each campaign archive (adds to campaign statistics, as well as player card and investigator usage).

Later, when you decide to record campaigns and those campaigns use the decks you have already imported into the detached decks storage, you'll have an option to move the decks out of the detached decks storage into the campaign archive storage, so each deck still counts towards your profile only once. The tool will try its best so you don't mistakenly import the same deck 2-3 times and unknowingly triple your stats. (Some slip-ups might still be possible, but you can fix the dupes anytime on the **Decks** page.)

Repeat the import for other players you maintain in the database, perhaps with their own arkham.build ID. If you host everyone's decks in your own arkham.build / arkhamdb.com ID, you'd have to be more selective on import about which are really yours and which are your friends'. The Play Group feature will still allow you to later combine the profiles of you and your friends together, so it's better to keep ownership as separate as possible here.

## Now you can view your profile!

[Viewing and Sharing Your Profile](/guides/getting-started/profile) shows how to see the profile made from the imported decks.
