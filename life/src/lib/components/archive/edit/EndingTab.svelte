<!--
@component
The Ending tab of an Ending only campaign: how it ended, picked from the campaign's endings, best
first and losses last, or not finished yet.
-->
<script lang="ts">
	import type { CampaignLog } from '@5argon/arkham-campaign-data';
	import * as m from '$lib/paraglide/messages.js';
	import { outcomeLabel } from '$lib/campaign/outcomes/outcome-label';
	import {
		endingOfEntries,
		endingOptions,
		type EndingOption
	} from '$lib/campaign/outcomes/ending-only';
	import { toSavePayload, type LocalLog } from '$lib/campaign/records/recorded-state';
	import { capitalizeFirst } from '$lib/campaign/utils/entry-text';
	import PickButton from '$lib/components/PickButton.svelte';
	import { OutcomeFace } from '$lib/components/profile/_primitives';

	interface Props {
		log: CampaignLog;
		localLogs: LocalLog[];
		/** The ending picked; null for not finished. */
		onPick: (key: string | null) => void;
	}
	let { log, localLogs, onPick }: Props = $props();

	const options = $derived(endingOptions(log));
	const current = $derived(endingOfEntries(log, toSavePayload(localLogs)));

	const chosen = (on: boolean) => (on ? 'bg-secondary-500/15 ring-secondary-500 ring-1' : '');
</script>

{#snippet option(o: EndingOption)}
	<PickButton
		class="flex items-start gap-3 {chosen(current === o.key)}"
		onclick={() => onPick(o.key)}
	>
		<span class="pt-0.5"><OutcomeFace kind={o.kind} label={outcomeLabel(o.kind)} /></span>
		<span class="flex min-w-0 flex-col">
			<span class="text-sm text-black dark:text-white">{capitalizeFirst(o.text)}</span>
			<span class="text-primary-500 dark:text-primary-400 text-xs">
				{outcomeLabel(o.kind)}
			</span>
		</span>
	</PickButton>
{/snippet}

<div class="mt-4 flex max-w-2xl flex-col gap-3">
	<p class="text-primary-600 dark:text-primary-300 text-sm">{m.archive_ending_intro()}</p>
	<div class="flex flex-col gap-1">
		{#each options as o (o.key)}
			{@render option(o)}
		{/each}
		<PickButton
			class="flex items-center gap-3 {chosen(current === null)}"
			onclick={() => onPick(null)}
		>
			<span class="pt-0.5"><OutcomeFace kind={null} label={m.archive_ending_not_finished()} /></span
			>
			<span class="text-sm text-black dark:text-white">{m.archive_ending_not_finished()}</span>
		</PickButton>
	</div>
</div>
