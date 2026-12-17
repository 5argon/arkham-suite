---
title: 'Viewing and Sharing Your Profile'
order: 3
---

## Viewing is compiling

Choose **Profile > View** in the menu bar, then press **Compile and View** beside a player or play group. What you
see is their profile, compiled as it would be into an `.ahlifepro` and shown to you. No file is made, and
nothing leaves this browser. If [Compile Settings](/guides/compile-settings#names-and-dates-stripping) strip names and dates
only when compiling to a file, the view still shows them.

Each time you view a profile, arkham.life checks whether anything in the database changed since it last
compiled it. If something did, it compiles the changed parts again first, so the profile always matches your database.
It also does this in the background after each change, so little is usually left to do. Either way, a short
wait shows before the profile opens.

![Viewing a profile compiles the database as it would for an .ahlifepro and shows it, all in the browser, with no file made](./diagrams/viewing-is-compiling.svg)

## Sharing it with a friend

To show your profile to a friend, compile it into a real `.ahlifepro` file with **Profile > Compile to File**
(see [Compile to File](/guides/profiles/compile)). You can send them the file in a chat app, such as
Discord or Messenger. They open it with **Open .ahlifepro...** on
[View Shared Profile](/guides/profiles/external) and see the same profile, without a database of their
own.

You can also put the file on Google Drive or Dropbox. On its own, that is no different from sending it
in a chat: your friend would still download the file and open it. The difference is that View Shared
Profile turns the Google Drive or Dropbox link into an arkham.life share link. Whoever opens the share
link sees your profile at once, without getting the file. You can share it anywhere.

To update your profile later, replace the file behind the same Google Drive or Dropbox link. The same
share link then shows the newer profile.

![Send the .ahlifepro in a chat app and your friend opens it on arkham.life. Or upload it to Google Drive or Dropbox and create a share link: it opens the profile on arkham.life at once, for anyone](./diagrams/sharing-a-profile.svg)

## Next: record your campaigns

Your profile now has your decks and cards. [Recording Campaigns](/guides/getting-started/campaigns)
shows how to add the campaigns you played.
