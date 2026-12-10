<!-- @component River of Blood: its plays, resolutions, highscore and achievements. -->
<script lang="ts">
	import type { CampaignCob } from '$lib/campaign/campaigns/cob';
	import type { CampaignWidgetProps } from '$lib/components/profile/_framework/widget-context';
	import ScenarioInfo from '../ScenarioInfo.svelte';

	let { ctx }: CampaignWidgetProps<CampaignCob> = $props();
</script>

<ScenarioInfo {ctx} />
