<!-- @component A standalone scenario's encounter icon in a circle of its product's colour, as `CampaignBadge` draws a campaign. -->
<script lang="ts">
	import { EncounterSetIcon } from '@5argon/arkham-life-ui';
	import { scenarioRepresentativeSet } from '$lib/campaign/utils/standalone-scenarios';
	import { standalonePaletteStyle } from './standalone-identity';

	let {
		catalogue,
		scenario,
		size = 'sm'
	}: {
		/** `side` for a Scenario Pack, else the campaign the scenario comes from. */
		catalogue: string;
		scenario: string;
		size?: 'sm' | 'md';
	} = $props();

	const style = $derived(standalonePaletteStyle(catalogue, scenario));
	const iconSet = $derived(scenarioRepresentativeSet(scenario));
	const sizeClass = { sm: 'size-6 text-sm', md: 'size-7 text-base shadow-md' };
</script>

<span
	{style}
	class="flex shrink-0 items-center justify-center rounded-full text-white ring-1 ring-white/40 ring-inset {sizeClass[
		size
	]} {style ? 'bg-(--campaign-badge)' : 'bg-black/60'}"
>
	{#if iconSet}<EncounterSetIcon encounterSet={iconSet} />{/if}
</span>
