---
title: 'Compile Profile'
order: 2
---

<script>
	import { FaIconType } from '@5argon/arkham-life-ui';
	import DocButton from '$lib/docs/_components/DocButton.svelte';
</script>

<DocButton href="/p/compile" label="Open Compile Profile" icon={FaIconType.RightSingle} />

## What compiling makes

Compiling turns one player's or one play group's profile into a single `.ahlifepro` file. The file holds what the profile shows, ready to display. It holds no campaigns and no decks, and none can be taken back out of it.

Use it to keep a snapshot of a profile, or to give your profile to someone without giving them your whole database.

## Compiling

Press **Compile .ahlifepro** beside a player or play group to save their profile as a file.

## Before compiling

The profile is compiled with the settings on **Compile Settings** and the sub-profiles picked on **Players & Play Groups**. Set those first.

## Who can open it

Anyone can open a `.ahlifepro` on [View Shared Profile](/guides/profiles/external) and view it, on any browser, without a database. Host it on Google Drive or Dropbox to share it as a link. See [Exporting File Types](/guides/concepts/file-types) for how it differs from the other files.
