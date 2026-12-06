---
title: 'View Profile'
order: 1
---

<script>
	import { FaIconType } from '@5argon/arkham-life-ui';
	import DocButton from '$lib/docs/_components/DocButton.svelte';
</script>

<DocButton href="/p" label="Open View Profile" icon={FaIconType.RightSingle} />

## What it lists

You first, then the other players, then the play groups. Each has a **View** button that opens its profile.

## Fresh from your database

A profile you view here is made in this browser from the database you have open. Change a campaign (coming soon), a deck or a player and the profile shows it the next time you open it. Nothing is uploaded anywhere.

The settings on **Compile Settings** apply to every profile, such as the products you own and the difficulties you track.

<!-- Widget editing is off in every build for now (PUBLIC_WIDGET_EDITING). Bring this back with it.

## Customizing a page

Each page of a profile can be customized: which widgets it shows and in what order. The layout is saved in your database, so it comes back with your save file.
-->

## Sub-profiles

A player can carry the profiles of play groups and other players. Pick them with **Sub-profiles** on **Players & Play Groups**. A profile with sub-profiles can switch between them at the top right of its pages.

## Other people's profiles

The **View Shared Profile** button at the top of the page opens a profile other people compiled. See [View Shared Profile](/guides/profiles/external).
