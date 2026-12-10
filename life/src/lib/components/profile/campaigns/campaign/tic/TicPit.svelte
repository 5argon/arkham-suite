<!-- @component The Pit of Despair: the scenario's passport under the Amalgam. -->
<script lang="ts">
	import type { CampaignTic } from '$lib/campaign/campaigns/tic';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import ScenarioInfo from '../ScenarioInfo.svelte';

	let { ctx }: CampaignWidgetProps<CampaignTic> = $props();

	const AMALGAM = '07053';
</script>

<ScenarioInfo {ctx} headerCards={[{ code: AMALGAM, tone: 'danger', objectTop: true }]} />
