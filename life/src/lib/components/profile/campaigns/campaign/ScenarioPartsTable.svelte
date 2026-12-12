<!-- @component A scenario told in parts as one table, a row per part from that part's own scenario record: Succeed / Failed, resolutions and the reward highscore. -->
<script lang="ts">
	import { isVictoryDisplay } from '$lib/campaign/utils/scenario-reward';
	import type { WidgetContext } from '$lib/components/profile/_framework/widget-context';
	import * as m from '$lib/paraglide/messages.js';
	import VersionBreakdown from './VersionBreakdown.svelte';
	import { partRows } from './version-table';

	let {
		ctx,
		parts,
		title
	}: {
		ctx: WidgetContext;
		/** Each part's scenario id and its row label, in book order. */
		parts: readonly { scenario: string; label: string }[];
		title?: string;
	} = $props();

	const rows = $derived(partRows(ctx, parts));
</script>

{#if rows.some((r) => (r.plays?.total ?? 0) > 0)}
	<VersionBreakdown
		{rows}
		{title}
		versionLabel={m.campaign_scenario_part()}
		showSucceedFailed
		showXp
		victoryDisplay={isVictoryDisplay(ctx.family, parts[0]?.scenario ?? '')}
		logOnly={ctx.logOnly}
		versionFromLog
	/>
{/if}
