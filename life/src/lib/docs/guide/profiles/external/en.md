---
title: 'View Shared Profile'
order: 3
---

This page opens a profile someone else compiled. You don't need a database of your own. Opening a profile here never adds it to your database.

## Create a share link

Hosting an `.ahlifepro` on Google Drive or Dropbox is what gives its profile a share link. Anyone who opens the share link sees the profile on arkham.life at once, without getting the file or having a database.

Paste the Google Drive or Dropbox link of an `.ahlifepro` and press **Create**. The file must be shared with anyone who has the link. arkham.life downloads it once to check that it opens, then shows the share link and whose profile it opens. Press **Open** to see the profile, or **Copy Link** to send the share link to someone.

The share link opens the profile at `/p/gd/...` for Google Drive or `/p/dr/...` for Dropbox. A linked profile is never kept. It downloads again every time someone visits, so they always see what its owner shares now. When the owner replaces the file with a newer one, the same share link shows the newer profile.

![Upload the .ahlifepro to Google Drive or Dropbox, then create its share link on arkham.life. The share link opens the profile at /p/gd/... or /p/dr/..., which downloads the file again on every visit](./diagrams/hosted-profile.svg)

The address of any page of the profile works as a share link too. Copy it from the address bar to send someone straight to that page.

## Link bookmarks

With a database of your own, you can keep a share link to open again. Press **Bookmark** beside a share link you made on this page, or open a share link and choose **Bookmark This Profile** in the **Profile** menu. Your bookmarks are listed under **Link Bookmarks** on this page.

![A link bookmark keeps only the link, in your database. Opening it downloads the profile from Google Drive or Dropbox again](./diagrams/link-bookmarks.svg)

A bookmark keeps only the link, labelled with the name and portrait the profile showed the last time it downloaded. Opening it downloads the profile again. Bookmarks are part of your database and its `.ahlifedb` save. A visit that finds the same name and portrait changes nothing that needs saving.

## Open a file

Press **Open .ahlifepro...** and pick the file someone gave you. It isn't kept, so after a reload or in a new tab, open the file again.

![Your own profiles open at /p/private/..., compiled from the database in this browser. An .ahlifepro you open shows at /p/opened/..., read-only, and never joins your database](./diagrams/private-and-opened.svg)

## Sharing your own profile

1. Compile your profile on [Compile to File](/guides/profiles/compile).
2. Upload the `.ahlifepro` to Google Drive or Dropbox and get its link. On Google Drive, set it to **Anyone with the link**.
3. Paste that link here and press **Create**.
4. Press **Copy Link** and send the share link.

To update your profile later, replace the file behind the same Google Drive or Dropbox link, and the share link stays the same. Uploading it as a new file gives it a new link, and so a new share link. On Google Drive, upload the new file with **Manage versions**.

## Read-only

Someone else's profile shows what its owner compiled. It can't be recompiled here.

## Spoilers

A profile's campaign pages show campaign logs and endings. They can spoil campaigns you haven't played. A profile with campaigns asks before showing any of its pages, until you press **Show Campaigns** once in this browser. The warning offers **Leave**, **Hide Campaigns** and **Show Campaigns**. The profiles of your own players ask too.

Press **Hide Campaigns** to see every profile as if it was compiled without campaigns. It is offered only on a profile that shows Player Cards and Investigators, and those pages still show. **Campaigns hidden** stays in the title bar on those profiles, and **Show** beside it brings the campaigns back. To hide them again later, choose **Hide All Campaign Profiles** in the **Profile** menu. It is there while a profile page that shows campaigns is open.

A profile compiled without campaigns never asks.
