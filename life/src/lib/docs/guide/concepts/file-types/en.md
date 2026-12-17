---
title: 'Exporting File Types'
order: 2
---

## The three file types

arkham.life can produce three kinds of file of its own. A player's Decks page can also export decks as an arkham.build Data Export JSON.

![Save and Load move the whole database to and from an .ahlifedb. Export puts campaigns in an .ahlifecam for another database to import. Compile makes an .ahlifepro, a profile to view](./diagrams/three-file-types.svg)

- **`.ahlifedb` — your whole database.** Every campaign (Epic Campaigns included), standalone and detached deck, every player (you and everyone at your table), every play group, your Compile Settings and your Link Bookmarks, in one compressed file. You can recompile anyone's profile from it. This is your real save file, and the only one that keeps the photos attached to campaigns. **Save** and **Load** it on **Manage Database**. Its contents could reach ~10 MB after multiple years of play, saved compressed.
- **`.ahlifecam` — shared campaigns.** Campaigns and standalones baked with each participant's player code, name, and choice of card used as the icon, without their photos. Each comes whole, with its decks and every upgrade, its log, Extra answers and achievements. One file can hold several, so a file you receive might not be just one campaign. Sharing one campaign of an Epic Campaign shares the whole Epic Campaign. The purpose of exporting them, instead of saving `.ahlifedb`, is so you can hand them to other players (not someone in your frequent play group whose player you maintain) who maintain their own `.ahlifedb`, to add them to their own database. Export one from its editing page, or several at once by selecting them on the Campaign Archive or Standalone Archives. **Import .ahlifecam** shows everything in the file before anything is added. You pick which ones to take and who each player becomes in your database. A player goes to the one with the same player code by default, or becomes a guest.
- **`.ahlifepro` — one compiled profile.** A precomputed, render-ready snapshot of a single player's or play group's profile. It keeps what the profile shows: deck and campaign names and dates unless Compile Settings strip them, and Physical Log Simulations unless turned off. It has no photos. It is impossible to get any decks or any archived campaigns back from this file. Usually you view profiles compiled fresh from the database that you are currently working on in the browser. But with `.ahlifepro`, you can view any unrelated profile of someone else with this site's viewer. Open one on **View Shared Profile**, from the button at the top of **View Profile**.

![Compile reads the campaigns and decks in the database and keeps only what the profile shows. Nothing in an .ahlifepro turns back into campaigns or decks](./diagrams/compile-one-way.svg)

## Sub-profiles

A player's or a play group's `.ahlifepro` can also hold the profiles of other play groups and players. Pick them with **Sub-profiles** on **Players & Play Groups** before compiling. Anyone viewing the profile can switch between them at the top right of its pages and stay on the same page. A sub-profile has no sub-profiles of its own.

![Sub-profiles are a setting on each player and each play group. A's are the play group Home and player B, and B's are The Usual Group and player C. Each player's .ahlifepro holds their own profile and their sub-profiles, and whoever views it switches between them](./diagrams/sub-profiles.svg)

## Viewing a shared profile

Open **View Shared Profile** from the button at the top of **View Profile**, or from the front page when this browser has no database. Use **Open .ahlifepro...** to open a file someone exported or shared with you. It isn't kept, so after a reload or in a new tab, open it again. It is never part of your database or your `.ahlifedb` save file. It opens at `/p/opened/...` instead of `/p/private/...`, read-only as its owner compiled it.

![Your own profiles open at /p/private/..., compiled from the database in this browser. An .ahlifepro you open shows at /p/opened/..., read-only, and never joins your database](./diagrams/private-and-opened.svg)

## Online profile viewing

Besides opening `.ahlifepro` from your computer to view it directly, no one really wants to share their own profile online by handing you the download link to `.ahlifepro`.

Instead, they can upload `.ahlifepro` to one of the compatible hosting services (Dropbox, Google Drive) then paste its link on **View Shared Profile** to create a share link. The share link opens the profile at `/p/gd/...` for Google Drive or `/p/dr/...` for Dropbox, and that page downloads the self-hosted `.ahlifepro` for the viewer. This is essentially a way to take a profile online. Now they can share that slightly ugly link with anyone on the internet to come view it. More importantly, the management and potential loss of access to further update this profile is not my responsibility. Yeah!

![Upload the .ahlifepro to Google Drive or Dropbox, then create its share link on arkham.life. The share link opens the profile at /p/gd/... or /p/dr/..., which downloads the file again on every visit](./diagrams/hosted-profile.svg)

The file downloads again on every visit, so replacing it at the same Google Drive or Dropbox link updates the profile for everyone who has the share link. See [Create a share link](/guides/profiles/external#create-a-share-link).

## Reading the files in another program

Each of the three files is JSON compressed with gzip. Decompress it to read it as JSON. arkham.life opens the same JSON uncompressed too.
