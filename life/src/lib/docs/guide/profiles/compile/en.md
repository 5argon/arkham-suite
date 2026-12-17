---
title: 'Compile to File'
order: 2
---

## What compiling makes

Compiling turns one player's or one play group's profile into a single `.ahlifepro` file. The file holds what the profile shows, ready to display. That includes deck entries, campaign data and, when they are on, Physical Log Simulations. The campaign data stays in the file even with **Campaigns and Standalones** off. None of it loads back into a database.

![Compile reads the campaigns and decks in the database into a profile. Nothing in an .ahlifepro loads back into a database](./diagrams/compile-one-way.svg)

Use it to keep a snapshot of a profile, or to give your profile to someone without giving them your whole database.

## Compiling

Press **Compile and Download .ahlifepro** beside a player or play group to save their profile as a file.

## Before compiling

The profile is compiled with the settings on [Compile Settings](/guides/compile-settings) and the sub-profiles picked on **Players & Play Groups**. Set those first.

![Player A's profile compiles with Compile Settings and the sub-profiles set on A, here the play group Home and player B, into one .ahlifepro](./diagrams/compile-inputs.svg)

## Who can open it

Anyone can open a `.ahlifepro` on [View Shared Profile](/guides/profiles/external) and view it, on any browser, without a database. Host it on Google Drive or Dropbox to create a share link for it. See [Exporting File Types](/guides/concepts/file-types) for how it differs from the other files.
