---
title: 'Getting Started'
order: 0
---

Welcome! I'll cover the workings of this application in detail later in [Concepts](/guides/concepts), but here's an analogy with a well-known program, Photoshop:

![Photoshop saves a canvas as .psd and exports a .png. arkham.life saves its in-browser database as .ahlifedb and compiles an .ahlifepro](./diagrams/photoshop-analogy.svg)

arkham.life is like Photoshop, but there's no need to install it and it's ready to use in your browser. This is a tool and **not a service**. It has no username sign-in and no hosting of your data.

  ![arkham.life runs in the browser on your device, with nothing to install](./diagrams/tool-not-service.svg)

You can "new" a file, which is called a "database" here, and mess around like you could on the white canvas and layers in Photoshop, even before creating any file on your device. All of this lives in one browser. If you suddenly switch browsers and visit this site again, you won't see what you did anymore.

  ![The database lives in the browser you made it in, here Chrome, and Firefox on the same device has nothing](./diagrams/one-browser.svg)

Unlike Photoshop, if you close the browser and open it later, your work is somehow still there and it won't ask whether you want to save before you quit. But this is only a safety measure. Like in Photoshop, you are supposed to save your work to your machine before closing. Here, the saved file is called `.ahlifedb` and is analogous to a `.psd` that you can load again to edit and add more to at any time.

  ![Save writes the in-browser database to an .ahlifedb file on your device, and Load reads it back](./diagrams/save-and-open.svg)

When you are finished with your work in Photoshop, you render or export it into a `.png` and share the image for viewing. Here, we record campaigns and decks into the database (`.ahlifedb`) and hope to create a good-looking profile page with computed numbers and fun stats. I call this "compiling" the profile, and what you get is an `.ahlifepro` file. Inside this file, the individual campaigns and decks that made up the profile might no longer be there. (A deck still remembers which cards it used, but it's no longer a decklist you can load back.) Instead it is filled with interesting numbers computed from them. Unlike a `.png`, you can't just double-click it to view the compiled profile. It needs this arkham.life site to view it as well.

  ![Compile turns the database into an .ahlifepro file, Share sends it, and Open shows the profile page on arkham.life](./diagrams/compile-and-share.svg)

Unavoidably, it can't know what you have played so far unless you put in some work to bring that long history in.

- You might be a pen-and-paper player who kept only some past physical campaign logs. You can see what happened in the campaign from the log, but not really the details of each card in the decks you played.
- You might have used [arkhamdb.com](https://arkhamdb.com) or [arkham.build](https://arkham.build) and have all the decks used in past campaigns with all their upgrade chains. You updated and recorded the changes into these decks as you played. But they can't remember exactly what happened in a particular scenario, or even which campaign you ran a deck in if you didn't name the deck explicitly.
- You might have used the [ArkhamCards](https://arkhamcards.com) app's guided campaign feature, which connects with decks on [arkhamdb.com](https://arkhamdb.com) or [arkham.build](https://arkham.build). In that case, you have both the deck upgrades and the campaign to trace back.
- You recorded nothing and threw away all your past campaign logs! But you surely remember which campaigns you have and haven't cleared, along with which ones you didn't get the "true ending" in yet. You want to record more thoroughly with this app, but you also want those fuzzy past memories in, as much as you can be sure of them.

Whatever your playstyle, I want arkham.life to let you record as few or as many plays as you like to "count" towards your profile. Note that when you import decks you used in past campaigns from hosts like [arkhamdb.com](https://arkhamdb.com) and [arkham.build](https://arkham.build), it makes a complete copy that is no longer synchronized with those providers. The entire deck upgrade chain is kept inside the `.ahlifedb` file you save.

# First step

No matter how you kept your past plays, you first need a database to store the campaigns and decks.

Recording campaigns properly can be tedious. The fastest way to see a lot of data instantly, then, is importing **just the decks that have been used in campaigns before** from [arkham.build](https://arkham.build)'s mass export feature. It can be connected to [arkhamdb.com](https://arkhamdb.com) if you used that before too. You will get every deck you ever created, which you can then filter down to the ones really used in a campaign that you want to count towards your profile. (Not the theorycrafted decks which were never played.)

- **[Database & Players](/guides/getting-started/setup)**
- **[Importing Decks from arkham.build](/guides/getting-started/arkham-build)**
