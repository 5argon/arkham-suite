<!-- @component An Epic Campaign's campaigns in order, each opening in the editor; the one open now is marked. -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { Modal } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import PickButton from '$lib/components/PickButton.svelte';
	import CampaignBadge from '$lib/components/campaign/CampaignBadge.svelte';
	import { databaseStore } from '$lib/database/database.svelte';
	import { epicCampaigns } from '$lib/database/document';
	import { campaignName } from '$lib/database/record-names';
	import { difficultyLabel } from '$lib/campaign/utils/difficulty';
	import { formatFinishDate } from '$lib/campaign/utils/format-date';

	let {
		epicId,
		currentId = null,
		onClose
	}: {
		/** The Epic Campaign shown; null keeps the modal closed. */
		epicId: string | null;
		/** The campaign open in the editor. */
		currentId?: string | null;
		onClose: () => void;
	} = $props();

	const epic = $derived(databaseStore.doc?.epics?.find((e) => e.id === epicId) ?? null);
	const campaigns = $derived(
		epic && databaseStore.doc ? epicCampaigns(databaseStore.doc, epic) : []
	);

	function open(id: string) {
		onClose();
		if (id !== currentId) goto(`/archive/edit?id=${id}`);
	}
</script>

<Modal
	isOpen={epic !== null}
	{onClose}
	title={epic?.title || m.archive_epic_campaign()}
	maxWidth="md"
>
	<div class="flex flex-col gap-2 py-2">
		<p class="text-primary-500 text-sm">{m.archive_epic_campaigns()}</p>
		{#each campaigns as c, i (c.id)}
			<PickButton onclick={() => open(c.id)}>
				<span class="flex w-full items-center gap-3 text-left">
					<CampaignBadge campaignCode={c.campaignCode} size="sm" />
					<span class="flex min-w-0 flex-1 flex-col">
						<span class="text-primary-900 dark:text-primary-100 font-semibold">
							{c.campaignCode ? campaignName(c.campaignCode) : m.archive_campaign_unspecified()}
						</span>
						<span class="text-primary-500 text-xs">
							{m.archive_epic_position({ n: i + 1, count: campaigns.length })} · {difficultyLabel(
								c.difficulty
							)}{c.finishDate ? ` · ${formatFinishDate(c.finishDate)}` : ''}
						</span>
					</span>
					{#if c.id === currentId}
						<span class="text-secondary-700 dark:text-secondary-300 text-xs font-semibold"
							>{m.archive_epic_open_here()}</span
						>
					{/if}
				</span>
			</PickButton>
		{/each}
	</div>
</Modal>
