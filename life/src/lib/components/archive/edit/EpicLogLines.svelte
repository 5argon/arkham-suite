<!-- @component What Epic Campaign Mode writes in the campaign log: each carried-on investigator's total experience earned in the campaigns before, worked out from the Epic Campaign, never stored. -->
<script lang="ts">
	import { FaIcon, FaIconType, SectionSeparator } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { databaseStore } from '$lib/database/database.svelte';
	import type { CampaignRecord } from '$lib/database/document';
	import { epicLogLines } from '$lib/campaign/epic/epic';

	let { record }: { record: CampaignRecord } = $props();

	const lines = $derived(databaseStore.doc ? epicLogLines(databaseStore.doc, record) : []);
</script>

{#if lines.length}
	<div class="mt-3 max-w-xl space-y-2">
		<SectionSeparator title={m.archive_epic_campaign()} />
		{#each lines as line (line.deckId)}
			<div class="flex items-center gap-2 px-2 py-1.5">
				<span
					class="text-secondary-600 dark:text-secondary-400 shrink-0"
					role="img"
					aria-label={m.archive_epic_campaign()}
				>
					<FaIcon icon={FaIconType.EpicCampaignMode} />
				</span>
				<span class="text-sm font-semibold text-black dark:text-white">{line.text}</span>
			</div>
		{/each}
	</div>
{/if}
