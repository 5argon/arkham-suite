<script lang="ts">
	import { page } from '$app/state';
	import { getCampaignLog } from '@5argon/arkham-campaign-data';
	import { splitStandalonePage, standaloneKey } from '$lib/campaign/standalones/define';
	import CustomizePane from '$lib/components/profile/_framework/CustomizePane.svelte';
	import { scenarioTitle } from '$lib/database/record-names';
	import * as m from '$lib/paraglide/messages.js';

	/** The scenario, or the page of its Standalone Mode plays alone. */
	const scenario = $derived((page.params as { scenario: string }).scenario);
	const split = $derived(splitStandalonePage(scenario));
	const name = $derived(scenarioTitle(getCampaignLog('side'), split.key));
	const title = $derived(split.modeOnly ? m.standalones_mode_page_title({ name }) : name);
</script>

<CustomizePane pane="standaloneDetail" standalone={standaloneKey('side', scenario)} {title} />
