<script lang="ts">
	import { PageLead } from '@5argon/arkham-life-ui';
	import CampaignMenu from '$lib/design/components/campaign/CampaignMenu.svelte';
	import OpenGraph from '$lib/components/OpenGraph.svelte';
	import * as m from '$lib/paraglide/messages.js';
</script>

<OpenGraph
	description={m.resource_campaign_references_description()}
	image="image/resource/campaign.webp"
	title={m.campaign_title()}
	url="/campaign"
/>

<PageLead description={m.resource_campaign_references_description()} title={m.campaign_title()} />

<CampaignMenu />
