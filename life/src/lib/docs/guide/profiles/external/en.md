---
title: 'External Profiles'
order: 3
---

<script>
	import { FaIconType } from '@5argon/arkham-life-ui';
	import DocButton from '$lib/docs/_components/DocButton.svelte';
</script>

<DocButton href="/p/external" label="Open External Profiles" icon={FaIconType.RightSingle} />

## Importing a profile

Press **Import .ahlifepro…** and pick a profile file someone compiled and gave you. It joins the list under **Imported Profiles**.

## Frozen when it was compiled

An imported profile shows what its owner compiled, as it was when they compiled it. It can't be customized or recompiled here. To see a newer version, import their newer file. A file of the same person replaces the old copy instead of adding a second one.

## Kept for any time

An imported profile is kept in this browser and inside your `.ahlifedb` save file. You can view it any time, offline too, and after you load your save on another device. It stays apart from the players and play groups of your database.

## Each imported profile

- **View** shows it.
- **Export .ahlifepro** saves the file again, to keep it or pass it on.
- **Remove** takes it out of this browser and your database.
