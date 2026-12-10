<!-- @component Dark Side of the Moon: its plays, resolutions and achievements; every note it records follows from its resolution. -->
<script lang="ts">
	import type { CampaignTdea } from '$lib/campaign/campaigns/tdea';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import ScenarioInfo from '../ScenarioInfo.svelte';

	let { ctx }: CampaignWidgetProps<CampaignTdea> = $props();
</script>

<ScenarioInfo {ctx} />
