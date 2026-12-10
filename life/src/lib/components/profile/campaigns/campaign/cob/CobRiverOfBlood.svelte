<!-- @component River of Blood: its plays, resolutions, highscore and achievements, split by difficulty and player count. -->
<script lang="ts">
	import type { CampaignCob } from '$lib/campaign/campaigns/cob';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import ScenarioInfo from '../ScenarioInfo.svelte';
	import CobVersionTables from './CobVersionTables.svelte';

	let { ctx }: CampaignWidgetProps<CampaignCob> = $props();
</script>

<ScenarioInfo {ctx}>
	<CobVersionTables {ctx} />
</ScenarioInfo>
