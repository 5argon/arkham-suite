<script lang="ts">
	import { page } from '$app/state';
	import { getCampaignLog } from '@5argon/arkham-campaign-data';
	import { scenarioFromSlug, standaloneKey } from '$lib/campaign/standalones/define';
	import CustomizePane from '$lib/components/profile/_framework/CustomizePane.svelte';
	import { scenarioTitle } from '$lib/database/record-names';

	const scenario = $derived(scenarioFromSlug((page.params as { scenario: string }).scenario));
	const title = $derived(scenarioTitle(getCampaignLog('side'), scenario));
</script>

<CustomizePane pane="standaloneDetail" standalone={standaloneKey('side', scenario)} {title} />
