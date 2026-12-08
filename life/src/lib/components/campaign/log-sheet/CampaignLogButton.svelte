<!--
@component
A button that opens a recorded campaign written on its official campaign log, page by page. Shown
only for campaigns that have a log sheet (a Return To uses its base campaign's).
-->
<script lang="ts">
	import { Button, FaIconType, Modal } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { loadCampaignLog } from '$lib/campaign/records/campaign-log-source';
	import { fillSheet } from '$lib/campaign/log-sheet/fill';
	import { SHEET_FONT } from '$lib/campaign/log-sheet/layout';
	import { hasLogSheet, loadLogSheets } from '$lib/campaign/log-sheet/sheets';
	import type { LogSheet } from '$lib/campaign/log-sheet/types';
	import type { CampaignRecord } from '$lib/database/document';
	import { campaignName } from '$lib/database/record-names';
	import CampaignLogPage from './CampaignLogPage.svelte';

	interface Props {
		record: CampaignRecord;
		/** Only the icon, for a table row. */
		iconOnly?: boolean;
	}
	let { record, iconOnly = false }: Props = $props();

	const log = $derived(loadCampaignLog(record.campaignCode));
	const title = $derived(
		m.archive_log_sheet_title({ campaign: campaignName(record.campaignCode) || record.title })
	);

	let open = $state(false);
	let sheets = $state<LogSheet[] | null>(null);
	let page = $state(0);
	const values = $derived(log && open ? fillSheet(record, log, record.logs) : new Map());

	async function show() {
		if (!log) return;
		open = true;
		page = 0;
		// The writing is measured in the site font, so it has to be loaded first.
		const [loaded] = await Promise.all([
			loadLogSheets(log),
			document.fonts.load(`16px ${SHEET_FONT}`)
		]);
		sheets = loaded;
	}
</script>

{#if hasLogSheet(log)}
	<Button
		label={m.archive_log_sheet_open()}
		icon={FaIconType.Article}
		hideLabel={iconOnly}
		onClick={show}
	/>
	<Modal isOpen={open} onClose={() => (open = false)} {title} maxWidth="full">
		{#if sheets}
			{#if sheets.length > 1}
				<div class="mb-2 flex justify-center gap-1">
					{#each sheets as s, i (s.sheet)}
						<Button
							label={m.archive_log_sheet_page({ n: i + 1 })}
							highlighted={page === i}
							onClick={() => (page = i)}
						/>
					{/each}
				</div>
			{/if}
			<CampaignLogPage sheet={sheets[page]} {values} alt={title} />
		{/if}
	</Modal>
{/if}
