<!-- @component Before the Black Throne: the threat that rose at Union, how the finale ended, and the finale by Twist of Fate tally. -->
<script lang="ts">
	import type { CampaignTcu } from '$lib/campaign/campaigns/tcu';

	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { StatNumbers } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import EndingsGrid from '../EndingsGrid.svelte';
	import { labelledEndings } from '../endings';
	import ScenarioInfo from '../ScenarioInfo.svelte';
	import ScenarioVersionTable from '../ScenarioVersionTable.svelte';
	import { hasVersionTable } from '../version-table';

	let { blob: tcu, ctx }: CampaignWidgetProps<CampaignTcu> = $props();
	const u = $derived(tcu?.union);
	const LABEL: Record<string, () => string> = {
		clean: m.campaign_tcu_end_clean,
		black_book: m.campaign_tcu_end_black_book,
		pipers: m.campaign_tcu_end_pipers,
		devoured: m.campaign_tcu_end_devoured
	};
	const endings = $derived(labelledEndings(tcu?.endings, LABEL));
	const ritual = $derived([
		{ tally: u?.lodgeTrueWork, label: m.campaign_tcu_union_true_work() },
		{ tally: u?.sanfordPossesses, label: m.campaign_tcu_union_sanford() },
		{ tally: u?.anettePossessed, label: m.campaign_tcu_union_anette() }
	]);
	const hasData = $derived(
		ritual.some((s) => s.tally?.total) ||
			endings.some((e) => e.tally.total > 0) ||
			hasVersionTable(ctx)
	);
</script>

<ScenarioInfo {ctx} empty={hasData ? null : m.campaign_tcu_end_empty()}>
	{#snippet stats()}
		<StatNumbers rows={[{ heading: m.campaign_tcu_end_ritual_heading(), stats: ritual }]} />
		<EndingsGrid
			{endings}
			campaignCode={ctx.family}
			heading={m.campaign_tcu_end_finale_heading()}
		/>
		<ScenarioVersionTable
			{ctx}
			title={m.campaign_tcu_pathwinds_heading()}
			label={(tally) => m.campaign_tcu_pathwinds_row({ tally })}
			showSucceedFailed
		/>
	{/snippet}
</ScenarioInfo>
