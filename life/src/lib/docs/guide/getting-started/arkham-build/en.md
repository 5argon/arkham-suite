---
title: 'Importing Decks from arkham.build'
order: 2
---

## How arkham.build keeps your decks

arkham.build keeps the decks you build on it. It can also connect to arkhamdb.com. Its settings, under
the gear at the top right, have a **Connections** section for that. Once ArkhamDB shows as connected,
arkham.build lists your arkhamdb.com decks beside its own, so one place has the decks from both sites.

![ArkhamDB connected in the Connections section of arkham.build's settings](./connections.webp)

Its **Export data** button saves every deck it shows into one arkham.build Data Export JSON. Each deck
comes with its whole upgrade chain, every version from the first one to the last. That is what
arkham.life imports.

In the pictures below, blue decks come from arkhamdb.com and violet ones from arkham.build. A frame
holds one deck and its upgrades.

![arkham.build shows its own decks (violet) and, once connected to arkhamdb.com, your decks there too (blue). Export puts every deck with its whole upgrade chain in one .json file. A framed deck is one deck and its upgrades](./diagrams/arkham-build-export.svg)

## Import your decks

Importing the Data Export JSON is the fastest way to fill a profile with the cards and investigators you played.

1. Open the **Decks** page and pick a player.
2. Press **Import from arkham.build** and follow the steps there.
3. Take out the decks you never played, then import.

New decks go to the player whose Decks page you started from. Do it once per player who builds decks
on arkham.build. [Import from arkham.build](/guides/decks/arkham-build) explains each step.

## Where the decks go

Inside the database, a deck lives in one of two places. A campaign or standalone in the Campaign Archive holds the
decks played in it. A detached deck belongs to no campaign or standalone.

Importing from arkham.build only adds detached decks, or adds newer versions to a detached deck already here. A detached deck
with more versions here than in the file is skipped. A deck already in a campaign or standalone is skipped too, unless you tick
**Add anyway**, which brings it in as a new detached deck. The import pours decks into the database and records
nothing about any campaign, so the Campaign Archive stays as it was.

The Data Export JSON holds every deck you ever built, played or not. A deck never upgraded, or holding only level 0
cards, was likely never played through a campaign, so the import can leave those out before anything
comes in.

A compiled profile counts the decks from both places. Detached decks count toward the Player Cards and
Investigators pages, but not toward what only a recorded campaign or standalone decides, such as clears and achievements.

![The .json holds every deck. Decks never upgraded are likely never played, and the import leaves them out. The rest become detached decks, which belong to no campaign. Campaigns in the Campaign Archive hold their own decks, and the import doesn't touch them. A compiled profile counts decks from both](./diagrams/decks-in-database.svg)

Save the database when you are done.

## Next: view your profile

Your decks are in. [Viewing and Sharing Your Profile](/guides/getting-started/profile) shows how to see
the profile they make and how to show it to a friend.
