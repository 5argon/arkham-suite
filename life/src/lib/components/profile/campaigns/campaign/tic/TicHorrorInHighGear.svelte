<!-- @component Horror in High Gear: the scenario's passport (before or after sunrise is its resolution). -->
<script lang="ts">
	import type { CampaignTic } from '$lib/campaign/campaigns/tic';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import ScenarioInfo from '../ScenarioInfo.svelte';

	let { ctx }: CampaignWidgetProps<CampaignTic> = $props();
</script>

<ScenarioInfo {ctx} />
