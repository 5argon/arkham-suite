---
title: "View Someone's Profile"
order: 3
---

<script>
	import { FaIconType } from '@5argon/arkham-life-ui';
	import DocButton from '$lib/docs/_components/DocButton.svelte';
</script>

<DocButton href="/p/view" label="Open View Someone's Profile" icon={FaIconType.RightSingle} />

This page opens a profile someone else compiled. You don't need a database of your own. It never adds anything to your database.

## Open a file

Press **Open .ahlifepro…** and pick the file someone gave you. It stays in this browser until you unload it, with **Unload** on this page or in the **Profile** menu. Opening another file replaces it.

## Open a link

Paste a Google Drive or Dropbox share link to an `.ahlifepro` and press **Open**. The file must be shared with anyone who has the link.

A linked profile is never kept. It downloads again every time you visit, so you always see what its owner shares now. When they replace the file with a newer one, the same link shows the newer profile.

The address of the profile's pages works as a link too. Copy it from any page to send someone straight there.

## Bookmarks

With a database of your own, you can keep a link to open again. Open the link, then choose **Bookmark This Profile** in the **Profile** menu. Your bookmarks are listed at the top of this page.

A bookmark keeps only the link, labelled with the name and portrait the profile showed the last time it downloaded. Opening it downloads the profile again. Bookmarks are part of your database and its `.ahlifedb` save. A visit that finds the same name and portrait changes nothing that needs saving.

## Sharing your own profile

1. Compile your profile on [Compile Profile](/guides/profiles/compile).
2. Upload the `.ahlifepro` to Google Drive or Dropbox and get its share link. On Google Drive, set it to **Anyone with the link**.
3. Paste the share link here and press **Open**.
4. Copy the address of the page that opens and share it.

To update your profile later, replace the file behind the same share link. Uploading it as a new file gives it a new link. On Google Drive, upload the new file with **Manage versions**.

## Read-only

Someone else's profile shows what its owner compiled. It can't be customized or recompiled here.
