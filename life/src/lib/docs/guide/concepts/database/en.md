---
title: 'Database'
order: 1
---

Friendly introductions are already in the **Getting Started** section. I'll go a bit more technical here.

## Basics

arkham.life allows creating and maintaining a "database" of all your history of playing this game so far, all in-browser. You can then save your work as `.ahlifedb` for later, when you have finished more campaigns and want to append more data to your database and update your profile.

Understanding this is important so you don't mistake this tool for a "service" that hosts your database. The fact that you refresh the browser and still see your work is a safety measure. **The browser can wipe the database data for various reasons.**

![Saving and loading the database](./diagrams/cleanup-and-load.svg)

Please save your work as `.ahlifedb` after you are done. And perhaps load your work when you want to continue, regardless of whether the browser still remembers your previous session or not.

## Database storage overview

The database stores:

- **Players & Play Groups**: You need them to assign ownership of each deck imported, and you also need them to create a profile. When viewing a profile, it's always the profile of a particular player or a particular play group.
- **Campaign Archive**: The name says "campaign" but this also includes standalones. Record completed campaigns to populate the **Campaigns** and **Standalones** sections in the profile, such as which campaigns you've played or have not cleared on Hard so far, or which achievements you have completed. Inside a campaign archive, it is also possible to have decks recorded in it and connected to a player, so those will also contribute to the **Player Cards** and **Investigators** sections of the profile. (The official campaign log doesn't contain detailed deck data, aside from that little "Earned Story Assets/Weaknesses" box.)
- **Detached Decks**: Additionally, you can import decks as-is to have them count towards the profile of each player without being in any campaign. This is great when you don't want to make the time commitment to archive each campaign just yet. On the **Decks** page, you can see both detached decks and decks imported within the campaign archives so far.
- **Compile Settings**: Every player and play group shares the same **Compile Settings** to customize what their profile looks like. These are mainly so that the content, as well as the "blanks" that appear in their profile, looks attractive and is truly what the player cares about.

![Recording campaign logs into the database, eventually results in compiled profiles](./diagrams/campaigns-to-profiles.svg)

## Save and Save As

I do want you to think of "saving" as in a typical desktop program.

Due to limitations of browsers, you'll either get a native-feeling **Save** where it saves over the `.ahlifedb` you loaded (as well as **Save As** showing a dialog asking you where to save the new `.ahlifedb`), or simply a "download" of a new `.ahlifedb` file into your Downloads folder. In the latter case you get a new `.ahlifedb` file every time you save.

As far as I know, currently Safari, Firefox, and mobile browsers will interpret "save" as a download. If you use Chrome or Edge, it can appear more intuitive, like a real save.
