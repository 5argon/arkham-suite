<!-- @component The Pit of Despair: the scenario's passport under the Amalgam, and the plays that recovered all four of its memories. -->
<script lang="ts">
	import type { CampaignTic } from '$lib/campaign/campaigns/tic';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import { StatNumbers } from '$lib/components/profile/_primitives';
	import ScenarioInfo from '../ScenarioInfo.svelte';
	import { allMemoriesGroup } from './tic-tiles';

	let { blob: tic, ctx }: CampaignWidgetProps<CampaignTic> = $props();

	const AMALGAM = '07053';
</script>

<ScenarioInfo {ctx} headerCards={[{ code: AMALGAM, tone: 'danger', objectTop: true }]}>
	{#snippet stats()}
		<StatNumbers rows={[allMemoriesGroup(tic, ctx)]} />
	{/snippet}
</ScenarioInfo>
