<!-- @component Before the Black Throne: the threat that rose at Union, how the finale ended with the achievements each ending earns, the finale by Twist of Fate tally, and the plays that arrived with the most tally marks per difficulty. -->
<script lang="ts">
	import type { CampaignTcu } from '$lib/campaign/campaigns/tcu';

	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { StatNumbers } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import EndingsGrid from '../EndingsGrid.svelte';
	import { labelledEndings } from '../endings';
	import RankedPlaysTable from '../RankedPlaysTable.svelte';
	import ScenarioInfo from '../ScenarioInfo.svelte';
	import WidgetAchievements, { achievementsOf } from '../WidgetAchievements.svelte';
	import ScenarioVersionTable from '../ScenarioVersionTable.svelte';
	import { hasVersionTable } from '../version-table';

	let { blob: tcu, ctx }: CampaignWidgetProps<CampaignTcu> = $props();
	/** The achievements each ending earns, by the endings (Return To's incantation too). */
	const ENDING_ACHIEVEMENTS = [
		'weaver_of_shadow_and_mist',
		'speak_the_words_aloud',
		'fine_print',
		'music_of_the_outer_gods'
	];
	const u = $derived(tcu?.union);
	/** The one ending the log words with the investigator's name. */
	const LABEL: Record<string, () => string> = { pipers: m.campaign_tcu_end_pipers };
	const endings = $derived(labelledEndings(tcu?.endings, ctx.family, LABEL));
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
		<WidgetAchievements achievements={achievementsOf(ctx, ENDING_ACHIEVEMENTS)} />
		<ScenarioVersionTable
			{ctx}
			title={m.campaign_tcu_pathwinds_heading()}
			label={(tally) => m.campaign_tcu_pathwinds_row({ tally })}
			showSucceedFailed
		/>
	{/snippet}
	<!-- Every tracked difficulty's 3 ranks, empty ones included, even before the first play. -->
	<RankedPlaysTable
		top={tcu?.mostPathWinds ?? []}
		heading={m.campaign_tcu_pathwinds_most()}
		scoreLabel={m.campaign_tcu_pathwinds_col()}
	/>
</ScenarioInfo>
