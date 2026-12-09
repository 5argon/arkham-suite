<!-- @component A campaign or standalone count that lists the plays behind it when pressed; as it is where the profile keeps them closed or the count knows none. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Tally } from '$lib/campaign/utils/tally';
	import { getProfileContext } from '../_framework/profile-context';

	let {
		tally,
		label,
		class: klass = '',
		children
	}: {
		tally: Tally | null | undefined;
		/** What it counts: the list's title, and the button's name for a screen reader. */
		label: string;
		class?: string;
		children: Snippet;
	} = $props();

	const profile = getProfileContext();
	const plays = $derived(tally?.plays ?? []);
</script>

{#if profile?.countedPlays.available && plays.length}
	<button
		type="button"
		aria-haspopup="dialog"
		aria-label={label}
		onclick={() => profile.countedPlays.open(label, plays)}
		class="{klass} cursor-pointer tabular-nums underline decoration-dotted decoration-1 underline-offset-4 hover:opacity-70"
		>{@render children()}</button
	>
{:else}
	<span class="{klass} tabular-nums">{@render children()}</span>
{/if}
