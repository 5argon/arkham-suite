<!--
@component
A button that opens a recorded campaign written on its official campaign log, showing the log's
blank pages as one spread. The log opens with its pages side by side and meeting, as they are
printed to join, or one under the other when the window is narrow. Shown only for campaigns that
have a log sheet (a Return To uses its base campaign's).
-->
<script lang="ts">
	import { Button, FaIconType } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { loadCampaignLog } from '$lib/campaign/records/campaign-log-source';
	import { fillSheet } from '$lib/campaign/log-sheet/fill';
	import { hasLogSheet, logSheetThumbs } from '$lib/campaign/log-sheet/sheets';
	import type { LogSheet } from '$lib/campaign/log-sheet/types';
	import type { CampaignRecord } from '$lib/database/document';
	import { campaignName } from '$lib/database/record-names';
	import { resolveProfileSettings } from '$lib/campaign/profile/profile-settings';
	import { databaseStore } from '$lib/database/database.svelte';
	import CampaignLogModal from './CampaignLogModal.svelte';
	import { openLogSheets } from './open-sheets';

	interface Props {
		record: CampaignRecord;
		/** A plain button with only the icon, for a table row. */
		iconOnly?: boolean;
		/** A plain button with the icon and its words, for a row of buttons. */
		plain?: boolean;
		/** Classes of the box around the button, not the log it opens: a sticky box would hold the log
		 *  under the page that follows it. */
		class?: string;
	}
	let { record, iconOnly = false, plain = false, class: boxClass = '' }: Props = $props();

	const log = $derived(loadCampaignLog(record.campaignCode));
	const title = $derived(
		m.shared_physical_log_title({ campaign: campaignName(record.campaignCode) || record.title })
	);

	const thumbs = $derived(logSheetThumbs(log));

	let open = $state(false);
	let sheets = $state<LogSheet[] | null>(null);
	const settings = $derived(resolveProfileSettings(databaseStore.doc?.profileSettings));
	const values = $derived(
		log && open
			? fillSheet(record, log, record.logs, {
					killedAndInsanePhotos: settings.killedAndInsanePhotos
				})
			: new Map()
	);

	async function show() {
		if (!log) return;
		open = true;
		sheets = await openLogSheets(log);
	}
</script>

<!-- An Ending only campaign has no log to write on a sheet. -->
{#if hasLogSheet(log) && !record.endingOnly}
	{#if iconOnly || plain}
		<Button
			label={m.shared_simulate_physical_log()}
			icon={FaIconType.Article}
			hideLabel={iconOnly}
			onClick={show}
		/>
	{:else}
		<div class={boxClass}>
			<button
				type="button"
				onclick={show}
				class="border-primary-300 dark:border-primary-600 bg-primary-50 dark:bg-primary-900 hover:border-secondary-400 dark:hover:border-secondary-500 hover:bg-primary-100 dark:hover:bg-primary-800 flex cursor-pointer items-center gap-3 rounded-lg border p-2 text-black lg:flex-col lg:gap-2 lg:p-3 dark:text-white"
			>
				<span class="flex shadow-md" aria-hidden="true">
					{#each thumbs as src (src)}
						<img {src} alt="" class="h-14 w-auto lg:h-32 xl:h-44" draggable="false" />
					{/each}
				</span>
				<span class="text-sm font-medium">{m.shared_simulate_physical_log()}</span>
			</button>
		</div>
	{/if}
	<CampaignLogModal isOpen={open} onClose={() => (open = false)} {title} {sheets} {values} />
{/if}
