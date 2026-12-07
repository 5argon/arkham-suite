---
title: 'Getting Started'
order: 0
---

Welcome! I'll cover the workings of this application in details later in [Concepts](/guides/concepts), but here's an analogy with a well known program Photoshop : 

- This arkham.life is Photoshop, but no need to install and readily usable from browser. This is a tool and **not a service**. It doesn't have any username sign in and no hosting of your data.
- You can "new" a file which is called a "database" here, and you can mess around like you could on the white canvas and some layers in Photoshop, even before creating any file in your device. All these lived in one browser. If you suddenly change browser and visit this site again, you'd not see what you did anymore.
- Unlike Photoshop, if you close the browser and open later, your work is somehow still retained and it won't ask whether you want to save before you quit or not. But this is only a safety measure. Like Photoshop, you are supposed to save your work to your machine before closing. Here, this saved file is called `.ahlifedb` and is analogous to `.psd` which you can open back to edit and add more to it at anytime.
- When you are finished with your work in Photoshop, you render/export it into `.png` and share the image for viewing. Here, we record campaigns and decks into the database (`.ahlifedb`) and hope to create a good looking profile page with computed numbers and fun stats. I call this "compiling" the profile, and what you get is an `.ahlifepro` file. Inside this file the individual campaigns and decks that made up the profile might no longer be there, but instead filled with interesting numbers computed from them. Unlike `.png`, you can't really double click on it to view the compiled profile and require this arkham.life site to view it as well. (An offline viewer might be possible to be developed later.)

It is unavoidable that it can't know what you have played so far automatically unless you put in some work to bring those long history in.

- You might be a pen-and-paper players retaining only some past physical campaign logs. You can see what happened in the campaign from the log, but not really details of each cards in the decks you played.
- You might have used arkhamdb.com or arkham.build and have all the decks used in the campaign before with all their upgrade chains. You updated and recorded the changes into these decks as you play. But it can't exactly remember what happened in a particular scenario or even which campaign you run that with if you didn't name the deck explicitly.
- You might have used ArkhamCards app's guided campaign feature that connects with decks in arkhamdb.com or arkham.build. In which case, you have both the deck upgrades and the campaign to trace back as well.
- You recorded nothing and you threw away all your past campaign logs! But you surely remembered which campaigns you have and haven't cleared, along with which one you didn't get the "true ending" yet. You wanted to record more throughly with this app, but somehow wanted those past fuzzy memories in too as much as you can be sure.

No matter what your playstyle, I want arkham.life to allow recording as few or as many as you like to "count" towards your profile. Note that when you import decks you used in the campaign in the past from host like arkhamdb.com and arkham.build, it makes a complete copy and will no longer be synchronized with those provider. The entire deck upgrade chain is kept inside `.ahlifedb` file you saved.

# First step

Two steps get you from nothing to your first profile.

- **[Database, Players & Play Groups](/guides/getting-started/setup)** — create your database and
  add the people you play with.
- **[Decks from arkham.build](/guides/getting-started/arkham-build)** — bring in every deck you
  built there. This is the fastest way to get a profile.

After that you can record your campaigns too.
