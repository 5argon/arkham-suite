---
title: 'Exporting File Types'
order: 2
---

<script>
	import { FaIconType } from '@5argon/arkham-life-ui';
	import DocButton from '$lib/docs/_components/DocButton.svelte';
</script>

## The three file types

arkham.life can produce three kinds of file. Everything is actually just a `.json` text file that is compressed.

- **`.ahlifedb` — your whole database.** Every campaign, every player (you and everyone at your table), and every play group, in one compressed file. You can recompile anyone's profile from it. This is your real save file. **Save** and **Load** it on **Manage Database**. A plain `.json` version is available there too, for inspection. You get the same thing if you rename `.ahlifedb` to `.zip`, unzip it, then rename it to `.json`. Uncompressed, the size could reach ~10 MB after multiple years of play.
- **`.ahlifecam` — one shared campaign.** A single campaign baked with each participant's UID, name, and choice of card used as the icon. The purpose of exporting one campaign, instead of saving `.ahlifedb`, is so you can hand it to other players (not someone in your frequent play group whose player you maintain) who maintain their own `.ahlifedb`, to add it to their own database. Bulk export of selected campaigns is possible.
- **`.ahlifepro` — one compiled profile.** A precomputed, render-ready snapshot of a single player's or play group's profile. There are no longer any campaigns or decks, only insights. It is impossible to get any decks or any archived campaigns back from this file. Usually you view profiles compiled fresh from the database that you are currently working on in the browser. But with `.ahlifepro`, you can view any unrelated profile of someone else with this site's viewer — import one on **External Profiles**, from the button at the top of **View Profile**.

## Sub-profiles

A player's `.ahlifepro` can also hold the profiles of play groups and other players. Pick them with **Sub-profiles** on **Players & Play Groups** before compiling. Anyone viewing the profile can switch between them at the top right of its pages and stay on the same page. A sub-profile has no sub-profiles of its own, and neither does a play group.

## Viewing someone else's profile

Open **External Profiles** from the button at the top of **View Profile**. Use **Import `.ahlifepro`…** to import a file someone exported or shared with you. It is kept in this browser — and inside your `.ahlifedb` save file — so you can view it any time, offline too, and it shows up in the list with **View** and export buttons. Imported profiles live separately from the players and play groups in your database, and open at `/p/external/…` instead of `/p/private/…`. They are frozen as their owner compiled them: there is nothing to recompute or customize. Importing a newer file for the same person (same UID) overwrites the old copy cleanly instead of duplicating it.

## Online profile viewing

Besides importing `.ahlifepro` from your computer to view it directly, no one really wants to share their own profile online by handing you the download link to `.ahlifepro`.

Instead, they can upload `.ahlifepro` to one of the compatible hosting services (Dropbox, Google Drive) and point the viewer page there with a URL parameter. The viewer page would download the self-hosted `.ahlifepro` for the viewer. This is essentially a way to take a profile online. Now they can share that slightly ugly link with anyone on the internet to come view it. More importantly, the management and potential loss of access to further update this profile is not my responsibility. Yeah!

The viewer that opens those links, downloading the hosted file for you, is coming soon.
