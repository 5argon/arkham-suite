<script lang="ts">
	import { page } from '$app/state';
	import { getCampaignLog } from '@5argon/arkham-campaign-data';
	import { scenarioFromSlug, standaloneKey } from '$lib/campaign/standalones/define';
	import CustomizePane from '$lib/components/profile/_framework/CustomizePane.svelte';
	import { scenarioTitle } from '$lib/database/record-names';

	const params = $derived(page.params as { campaign: string; scenario: string });
	const scenario = $derived(scenarioFromSlug(params.scenario));
	const title = $derived(scenarioTitle(getCampaignLog(params.campaign), scenario));
</script>

<CustomizePane
	pane="standaloneDetail"
	standalone={standaloneKey(params.campaign, scenario)}
	{title}
/>
