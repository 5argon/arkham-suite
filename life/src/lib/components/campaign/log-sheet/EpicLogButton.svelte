<!-- @component The log button of an epic campaign's row: it asks which of its campaigns to open, then shows that campaign written on its log sheet. Only campaigns with a log sheet are offered; with none, there is no button. -->
<script lang="ts">
	import { Button, FaIconType, Modal } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import PickButton from '$lib/components/PickButton.svelte';
	import CampaignBadge from '$lib/components/campaign/CampaignBadge.svelte';
	import { databaseStore } from '$lib/database/database.svelte';
	import { epicCampaigns, type CampaignRecord } from '$lib/database/document';
	import { campaignName } from '$lib/database/record-names';
	import { loadCampaignLog } from '$lib/campaign/records/campaign-log-source';
	import { hasLogSheet } from '$lib/campaign/log-sheet/sheets';
	import type { LogSheet } from '$lib/campaign/log-sheet/types';
	import { difficultyLabel } from '$lib/campaign/utils/difficulty';
	import { formatFinishDate } from '$lib/campaign/utils/format-date';
	import CampaignLogModal from './CampaignLogModal.svelte';
	import { openLogSheets } from './open-sheets';
	import { recordSheetValues } from './record-sheet';

	let { epicId }: { epicId: string } = $props();

	const epic = $derived(databaseStore.doc?.epics?.find((e) => e.id === epicId) ?? null);
	const campaigns = $derived(
		epic && databaseStore.doc ? epicCampaigns(databaseStore.doc, epic) : []
	);
	/** Each campaign with its place in the epic campaign, when it has a log to write on a sheet. */
	const offered = $derived(
		campaigns.flatMap((c, i) =>
			!c.endingOnly && hasLogSheet(loadCampaignLog(c.campaignCode)) ? [{ c, n: i + 1 }] : []
		)
	);

	let picking = $state(false);
	let viewing = $state<CampaignRecord | null>(null);
	let sheets = $state<LogSheet[] | null>(null);
	const log = $derived(viewing ? loadCampaignLog(viewing.campaignCode) : null);
	const values = $derived(
		viewing && log ? recordSheetValues(databaseStore.doc, viewing, log) : new Map()
	);

	async function view(record: CampaignRecord) {
		picking = false;
		const picked = loadCampaignLog(record.campaignCode);
		if (!picked) return;
		sheets = null;
		viewing = record;
		sheets = await openLogSheets(picked);
	}
</script>

{#if offered.length}
	<Button
		label={m.shared_simulate_physical_log()}
		icon={FaIconType.Article}
		hideLabel
		onClick={() => (picking = true)}
	/>
	<Modal
		isOpen={picking}
		onClose={() => (picking = false)}
		title={epic?.title || m.archive_epic_campaign()}
		maxWidth="md"
	>
		<div class="flex flex-col gap-2 py-2">
			<p class="text-primary-500 text-sm">{m.archive_epic_log_pick()}</p>
			{#each offered as { c, n } (c.id)}
				<PickButton onclick={() => view(c)}>
					<span class="flex w-full items-center gap-3 text-left">
						<CampaignBadge campaignCode={c.campaignCode} size="sm" />
						<span class="flex min-w-0 flex-1 flex-col">
							<span class="text-primary-900 dark:text-primary-100 font-semibold">
								{campaignName(c.campaignCode)}
							</span>
							<span class="text-primary-500 text-xs">
								{m.archive_epic_position({ n, count: campaigns.length })} · {difficultyLabel(
									c.difficulty
								)}{c.finishDate ? ` · ${formatFinishDate(c.finishDate)}` : ''}
							</span>
						</span>
					</span>
				</PickButton>
			{/each}
		</div>
	</Modal>
	<CampaignLogModal
		isOpen={viewing !== null}
		onClose={() => (viewing = null)}
		title={viewing
			? m.shared_physical_log_title({
					campaign: campaignName(viewing.campaignCode) || viewing.title
				})
			: ''}
		{sheets}
		{values}
	/>
{/if}
