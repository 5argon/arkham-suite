<!-- @component The deckbuilding options and parallel sides played, per investigator. -->
<script lang="ts">
	import { deckOptionsLabel } from '$lib/campaign/decks/deck-views';
	import type { InvestigatorCareer } from '$lib/profile/profile-types';
	import { Chip, InvestigatorRows } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let { careers }: { careers: InvestigatorCareer[] } = $props();

	const withVersions = $derived(careers.filter((c) => c.options.length || c.parallel));
</script>

<InvestigatorRows items={withVersions} empty={m.investigators_versions_empty()}>
	{#snippet trailing(c)}
		<span class="flex max-w-56 flex-wrap justify-end gap-1">
			{#each c.options.map(deckOptionsLabel) as label (label)}
				<Chip>{label}</Chip>
			{/each}
			{#if c.parallel}
				<Chip>{m.investigators_versions_parallel({ count: c.parallel })}</Chip>
			{/if}
		</span>
	{/snippet}
</InvestigatorRows>
