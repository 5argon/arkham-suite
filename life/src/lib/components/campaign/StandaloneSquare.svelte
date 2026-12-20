<!-- @component A standalone scenario as a square of its product's art (its campaign's, for a campaign scenario played standalone), its encounter icon (or its name, without one) on a bar in the product's colour along the bottom, a challenge scenario's followed by the dimmer icon of the scenario it remixes. Fills its box; the parent sets the size, corners and border. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { EncounterSetIcon } from '@5argon/arkham-life-ui';
	import { challengeRemixSet } from '$lib/campaign/standalones/standalone-product';
	import { scenarioRepresentativeSet } from '$lib/campaign/utils/standalone-scenarios';
	import { standaloneArtUrl, standalonePaletteStyle } from './standalone-identity';

	let {
		catalogue,
		scenario,
		name = '',
		dimmed = false,
		compact = false,
		children
	}: {
		/** `side` for a Scenario Pack, else the campaign the scenario comes from. */
		catalogue: string;
		scenario: string;
		/** Written on the bar in place of an encounter icon the scenario doesn't have. */
		name?: string;
		/** Darkened and greyed, for a scenario not reached yet. */
		dimmed?: boolean;
		/** A thinner bar and icon, for small squares. */
		compact?: boolean;
		/** Drawn over the art, e.g. a corner mark. */
		children?: Snippet;
	} = $props();

	const iconSet = $derived(scenarioRepresentativeSet(scenario));
	const remixSet = $derived(challengeRemixSet(catalogue, scenario));
</script>

<span style={standalonePaletteStyle(catalogue, scenario)} class="relative block aspect-square">
	<img
		src={standaloneArtUrl(catalogue, scenario)}
		alt=""
		loading="lazy"
		class="size-full object-cover {dimmed ? 'brightness-[.35] grayscale' : ''}"
	/>
	<span
		class="absolute inset-x-0 bottom-0 flex items-center bg-(--campaign-badge) text-white {compact
			? 'h-4 gap-1 px-1 text-[10px]'
			: 'h-6 gap-1.5 px-1.5 text-sm'} {dimmed ? 'brightness-50 grayscale' : ''}"
	>
		{#if iconSet}<EncounterSetIcon encounterSet={iconSet} />{:else if name && !compact}<span
				class="truncate text-[0.65rem] leading-none font-semibold">{name}</span
			>{/if}
		{#if remixSet}<span class="opacity-40"><EncounterSetIcon encounterSet={remixSet} /></span>{/if}
	</span>
	{@render children?.()}
</span>
