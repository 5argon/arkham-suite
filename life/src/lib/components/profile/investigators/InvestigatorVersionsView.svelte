<!-- @component The deckbuilding options and parallel sides played, per investigator. -->
<script lang="ts">
	import type { InvestigatorCareer } from '$lib/profile/profile-types';
	import { WidgetEmpty } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import InvestigatorRows from './InvestigatorRows.svelte';

	let { careers }: { careers: InvestigatorCareer[] } = $props();

	const withVersions = $derived(careers.filter((c) => c.options.length || c.parallel));
	const chip =
		'bg-primary-100 dark:bg-primary-800 text-primary-700 dark:text-primary-200 rounded px-1.5 py-0.5 text-xs font-medium';
</script>

{#if withVersions.length}
	<InvestigatorRows items={withVersions}>
		{#snippet trailing(c)}
			<span class="flex max-w-56 flex-wrap justify-end gap-1">
				{#each c.options as option (option)}
					<span class="{chip} capitalize">{option}</span>
				{/each}
				{#if c.parallel}
					<span class={chip}>{m.investigators_versions_parallel({ count: c.parallel })}</span>
				{/if}
			</span>
		{/snippet}
	</InvestigatorRows>
{:else}
	<WidgetEmpty>{m.investigators_versions_empty()}</WidgetEmpty>
{/if}
