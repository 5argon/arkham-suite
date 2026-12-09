<!-- @component A page of the Player Cards section: the section's navigation, with any player card to choose from. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { cardsNav } from '$lib/components/profile/_framework/profile-nav';
	import { ProfilePane } from '$lib/components/profile/_primitives';
	import type { ProfilePayload } from '$lib/profile/profile-types';
	import CardChooser from './single/CardChooser.svelte';

	let {
		title,
		unknown = null,
		card = null,
		children
	}: {
		title: string;
		/** Shown instead of the page, e.g. for a slug that resolves to nothing. */
		unknown?: string | null;
		/** Set on a player card's page: its canonical code. */
		card?: string | null;
		children: Snippet<[ProfilePayload]>;
	} = $props();
</script>

<ProfilePane
	{title}
	needs="playerCards"
	{unknown}
	nav={(_, base) => cardsNav(base, card)}
	{children}
>
	{#snippet chooser(close)}
		<CardChooser onpick={close} />
	{/snippet}
</ProfilePane>
