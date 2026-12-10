<!-- @component A titled table of choices, each with how many plays made it; a count hovers to its per-difficulty breakdown and opens the plays behind it. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Tally } from '$lib/campaign/utils/tally';
	import {
		SectionLabel,
		TimesCount,
		WidgetTable,
		widgetTableCell
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		heading,
		rows
	}: {
		heading: Snippet;
		rows: { id: string; label: string; tally?: Tally }[];
	} = $props();

	const columns = [
		{ label: '' },
		{ label: m.campaign_tsk_count_col_plays(), align: 'right' as const }
	];
</script>

<div>
	<SectionLabel>{@render heading()}</SectionLabel>
	<WidgetTable {columns} {rows} key={(r) => r.id}>
		{#snippet row(r)}
			<td
				class="{widgetTableCell} {r.tally?.total
					? 'text-black dark:text-white'
					: 'text-primary-400'}">{r.label}</td
			>
			<td class="{widgetTableCell} text-right tabular-nums"
				><TimesCount tally={r.tally} label={r.label} /></td
			>
		{/snippet}
	</WidgetTable>
</div>
