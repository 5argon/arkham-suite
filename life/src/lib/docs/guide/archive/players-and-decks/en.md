---
title: 'The Players & Decks Tab'
order: 2
---

Add participating players, and additionally their decks or the investigators used here.

![The Players & Decks tab on the physical campaign log](./physical-log.webp)

## Player count

For the simplicity of UI and profile widget making, an archived campaign must have a single representative player count. I believe most of the time this is equal to the number of participating players (what **Auto** tries to do), but it can get complex:

- If you played 3P and halfway through one more player joined with a 0 XP deck, now you have a half 3P - half 4P campaign.
- You played 3P all along but for just a single scenario one player was busy and found a stand-in who came with their own 0 XP deck just for that session. Technically, this campaign has 4 participating players where one is a guest, but you likely want it to be seen as a 3P campaign.

You can manually specify the representative player count in that case.

### Solo play

Solo play is detected from having exactly 1 participating player. There are some settings in [Compile Settings](/guides/compile-settings/profile#solo-play-view) to allow showcasing your solo play progress in your profile more prominently.

When archiving a solo play, the player count control disappears and is replaced with a toggle where you can specify whether it's a true solo play or a multi-handed solo play.

The system cannot automatically deduce this by looking at the decks imported, because when it sees multiple decks, it still can't be sure whether the investigators were killed off and replaced mid-campaign while playing true solo, or they were used concurrently in multi-handed play. (One might intentionally retire a deck silently even if the investigator is not killed off.)

## Adding decks

You can choose from several ways of assigning decks played to participating players.

- **Import Decks**: Import from deck URLs or deck IDs used in deckbuilder services like arkhamdb.com or arkham.build, or exported deck JSON files from those sites. Each link brings in the deck's whole upgrade chain.
- **Use Detached Decks**: Moves decks that were imported detached in the **Decks** page into this campaign, therefore attaching the decks.
- **Create Investigator-only Deck**: Records an investigator without any other cards in the deck. This corresponds to copying over what is written in the **Investigator** row of the physical log.

![The investigators on the physical campaign log](./physical-log-investigator.webp)

### Details on importing

Importing **is a copy**. After it finishes downloading the deck from the URL / ID you specified, this copy is now in the database, no longer depending on the copy hosted by the deckbuilder.

![Import Decks with the URL or ID of the last deck in a chain brings every version of it, and a JSON file brings only its own](./diagrams/importing-decks.svg)

Decks played in a campaign will likely have upgrades. The import from URL / ID technically only points to one deck in such an upgrade chain. However, it then reads the "next" and "previous" fields of it to get to all the other decks. The player card usage widgets benefit greatly from having an entire upgrade chain because it could add a play count to all Lv. 0 cards in the initial deck, and any other cards purchased / upgraded along the way.

If you use the JSON upload, the JSON also represents a single deck in the chain. Be aware that the "next" and "previous" fields will likely be made blank even though you downloaded this JSON from a deck having an upgrade chain. It's better than nothing, but you will not have the full story of the deck and the resulting profile might be less filled up than expected. (e.g. You only have a JSON of the final state of the deck. Archiving this deck would miss usages of some Lv. 0 cards that were removed along the way.)

Note that whether you import decks here or import them as detached decks in the **Decks** page then attach them, this site has **no way** to input decks from scratch by providing individual cards in it. [arkham.build](https://arkham.build) is already good at that job, so go use that and use the import feature.

If you are archiving a Standalone Mode play, the behavior changes a bit. It is expected that a single deck with no "next" and "previous" upgrades is imported (but having XP cards in it). If you import a deck with an upgrade chain, it will automatically use only the latest version of the deck.

When removing an imported deck, a modal appears to let you move it to "No Player" (not contributing to anyone's profile, but kept in the database for further manipulation in the **Decks** page) instead of deleting it.

## Trauma, death, and insanity

![Trauma on the physical campaign log](./physical-log-trauma.webp)

You can copy the exact trauma numbers from the physical log. Also in the physical log is a space to remember who was killed or driven insane (by trauma limit, or explicitly).

The investigator is considered killed or driven insane for you implicitly if you assign the maximum allowed trauma of that kind. It can make some difference in the profile widgets whether they were killed or driven insane implicitly or explicitly by a game effect (one-shotted).

**Trauma, Death, and Insanity** in [Compile Settings](/guides/compile-settings/player-cards#trauma-death-and-insanity) can keep them out of the profile if you are not particularly proud of your cumulative death count, so you can always record these accurately.

## Earned Story Assets/Weaknesses

The printed campaign log has a box for each investigator's earned story assets and weaknesses. This gives even pen-and-paper players a glimpse into the state of the decks used.

![Earned Story Assets/Weaknesses on the physical campaign log](./physical-log-story.webp)

Earning story assets is often paired with a corresponding campaign log. But if the campaign didn't ask you to write a log, this box becomes an important source of truth to infer data for the campaign widgets and earning achievements. Inputting them correctly will always get you a better looking profile. Added story weaknesses can also tell the stories or resolutions you got in a certain scenario.

In rare cases, story assets or weaknesses might be later removed from the deck after obtaining them. The rules never state what to do in that case. I'm guessing one would intuitively cross out that entry. Based on this guess, I've also implemented a way to cross out an entry where it is really possible for it to be removed within the campaign. This matters not only for storytelling, but also for how some achievements might be automatically earned for you. (e.g. An achievement about never getting poisoned, but poison could be cured.)

When you import a deck, this box will scan the latest deck in the upgrade chain and pre-fill the story assets and added weaknesses for you. (Along with trying to cross off those it sees leaving the deck midway.)

There are cases where added weaknesses are also Basic Weaknesses and are not distinguishable from the one you got at the deck's creation if you import only the final version of the deck. In this case, it won't treat any as added weaknesses.

## Epic Campaign Mode

In an [epic campaign](/guides/archive/general#epic-campaign-mode) this tab gets complex real fast! As a recap, some investigators could be carried over to the next campaign with their current XP noted in the next campaign's log as a cumulative score.

![Roland Banks survives Campaign 1 with 23 XP and is continued in Campaign 2 with a total of 54 XP, Daisy Walker is killed in Campaign 1, and Agnes Baker is new in Campaign 2](./diagrams/epic-carry-over.svg)

- It will display this campaign's ECM score equal to the earned experience points in the deck. You can override this number.
- It will display whether this investigator is possibly the same investigator from the previous campaign or not (you can deny this). If it is, it will display "Continued" with the total ECM score made from the carried-over score plus the current campaign's ECM score.
- If the continuation of an investigator is confirmed, the **Logs** tab automatically gets the log that states the final score of the previous campaign, as stated in the rules.

There are widgets to showcase the highest ECM score you obtained for each investigator. The UI around here is useful to debug whether you've archived your ECM run in a way that the compiler understands.

If a Parallel Investigator is used, the carry-over matching gets stricter in that their card back version must match to be considered the same investigator.