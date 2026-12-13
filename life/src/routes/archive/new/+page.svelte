<script lang="ts">
	import { goto } from '$app/navigation';
	import { BackButton, MarginFull, PageLead } from '@5argon/arkham-life-ui';
	import type { Campaign } from '@5argon/arkham-kohaku';
	import * as m from '$lib/paraglide/messages.js';
	import { databaseStore } from '$lib/database/database.svelte';
	import { defaultCampaignTitle } from '$lib/database/document';
	import DatabaseGate from '$lib/components/DatabaseGate.svelte';
	import CampaignSelector from '$lib/components/archive/CampaignSelector.svelte';

	let submitting = $state(false);

	function handleSelect(campaign: Campaign | null) {
		const campaignCode = campaign ?? '';
		const created = databaseStore.createCampaign({
			campaignCode,
			title: defaultCampaignTitle(campaignCode)
		});
		if (!created) return;
		submitting = true;
		goto(`/archive/edit?id=${created.id}&created=1`);
	}
</script>

<svelte:head>
	<title>{m.archive_new_page_title()}</title>
</svelte:head>

<MarginFull>
	<div class="mb-4">
		<BackButton label={m.common_back()} onClick="/archive" />
	</div>

	<PageLead
		title={m.archive_new_title()}
		description={m.archive_new_description()}
		guide={{ href: '/guides/archive', label: m.common_read_guide() }}
	/>

	<DatabaseGate>
		{#if submitting}
			<p class="text-primary-500 dark:text-primary-400 text-sm">...</p>
		{:else}
			<CampaignSelector onSelect={handleSelect} />
		{/if}
	</DatabaseGate>
</MarginFull>
