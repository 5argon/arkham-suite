---
title: 'Viewing'
order: 1
---

## Viewing a profile

When you want to view your own profiles that you are maintaining in the currently loaded database, you can use **Profile > View** on the top menu, or **View Profile** on the home page. The **Compile and View** button there will silently compile an `.ahlifepro` without actually outputting a file, then immediately view it. You will be at the URL `/p/private/[code]`, denoting that you are doing it 'hot' from the database, privately.

When you get an `.ahlifepro` from others, or you just made one yourself with the **Compile to File** feature, that profile is considered "shared" with you. Therefore, you can view it with **Profile > View Shared Profile** on the top menu, or the **View Shared Profile** button on the regular **View Profile** page. Inside you'll see the **Open .ahlifepro...** button. The URL will be in this format: `/p/opened/[code]`, denoting that you are viewing a profile loaded from a standalone local file.

![Difference between private profile viewing and opened profile](./diagrams/private-and-opened.svg)

## "Download and view" with the Share Link feature

One can upload an `.ahlifepro` to web hosting services and then share that link for others to download the file, who then use the **View Shared Profile** page mentioned above to view the downloaded file.

This site has a special shortcut feature inside the **View Shared Profile** page to turn those regular hosting links, such as `https://drive.google.com/file/d/...` or `https://www.dropbox.com/scl/fi/...`, into a **Share Link** in this format: `https://arkham.life/p/gd/...` or `https://arkham.life/p/dr/...` (depending on the hosting provider). When you visit one of these, the site downloads the destination file **for you** and then you immediately view it.

![Share Link feature](./diagrams/hosted-profile.svg)

The file downloads again on every visit, so replacing it at the same Google Drive or Dropbox link updates the profile for everyone who has the **Share Link**.

## Spoiler protection feature

When any visitor views a profile, if that profile was compiled with the **Campaigns** or **Standalones** main section, a modal automatically appears asking whether they want to hide all such sections or not. (This decision is remembered per browser.) The top menu **Profile > Hide All Campaign Profiles** can do this again even if the modal was dismissed. Viewers can voluntarily change back to show spoilery content at any time.
