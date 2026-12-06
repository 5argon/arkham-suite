---
title: 'Exporting File Types'
order: 2
---

<script>
	import { FaIconType } from '@5argon/arkham-life-ui';
	import DocButton from '$lib/docs/_components/DocButton.svelte';
</script>

## The three file types

arkham.life can produce three kinds of file.

- **`.ahlifedb` — your whole database.** Every campaign, every player (you and everyone at your table), and every play group, in one compressed file. You can recompile anyone's profile from it. This is your real save file. **Save** and **Load** it on **Manage Database**. Its contents could reach ~10 MB after multiple years of play, saved compressed.
- **`.ahlifecam` — one shared campaign.** A single campaign baked with each participant's UID, name, and choice of card used as the icon. The purpose of exporting one campaign, instead of saving `.ahlifedb`, is so you can hand it to other players (not someone in your frequent play group whose player you maintain) who maintain their own `.ahlifedb`, to add it to their own database. Bulk export of selected campaigns is possible.
- **`.ahlifepro` — one compiled profile.** A precomputed, render-ready snapshot of a single player's or play group's profile. There are no longer any campaigns or decks, only insights. It is impossible to get any decks or any archived campaigns back from this file. Usually you view profiles compiled fresh from the database that you are currently working on in the browser. But with `.ahlifepro`, you can view any unrelated profile of someone else with this site's viewer. Open one on **View Someone's Profile**, from the button at the top of **View Profile**.

## Sub-profiles

A player's `.ahlifepro` can also hold the profiles of play groups and other players. Pick them with **Sub-profiles** on **Players & Play Groups** before compiling. Anyone viewing the profile can switch between them at the top right of its pages and stay on the same page. A sub-profile has no sub-profiles of its own, and neither does a play group.

## Viewing someone else's profile

Open **View Someone's Profile** from the button at the top of **View Profile**, or from the front page when this browser has no database. Use **Open .ahlifepro…** to open a file someone exported or shared with you. It stays in this browser until you unload it, and it is never part of your database or your `.ahlifedb` save file. It opens at `/p/external/…` instead of `/p/private/…`, read-only as its owner compiled it.

## Online profile viewing

Besides opening `.ahlifepro` from your computer to view it directly, no one really wants to share their own profile online by handing you the download link to `.ahlifepro`.

Instead, they can upload `.ahlifepro` to one of the compatible hosting services (Dropbox, Google Drive) and point the viewer page there with a URL parameter: `/p?gd=…` for Google Drive, `/p?dr=…` for Dropbox. The viewer page would download the self-hosted `.ahlifepro` for the viewer. This is essentially a way to take a profile online. Now they can share that slightly ugly link with anyone on the internet to come view it. More importantly, the management and potential loss of access to further update this profile is not my responsibility. Yeah!

Paste a Google Drive or Dropbox share link on **View Someone's Profile** to open it. The file downloads again on every visit, so replacing it at the same link updates the profile for everyone. See [View Someone's Profile](/guides/profiles/external).

## Reading the files in another program

Each of these files is JSON compressed with gzip. Decompress it to read it as JSON. arkham.life opens the same JSON uncompressed too.
