<!-- @component A campaign written on its official campaign log, its pages side by side and meeting as they are printed to join, or one under the other when the window is narrow. -->
<script lang="ts">
	import { Modal } from '@5argon/arkham-life-ui';
	import type { LogSheet, SlotValue } from '$lib/campaign/log-sheet/types';
	import CampaignLogPage from './CampaignLogPage.svelte';

	let {
		isOpen,
		onClose,
		title,
		sheets,
		values
	}: {
		isOpen: boolean;
		onClose: () => void;
		title: string;
		/** Null while they load. */
		sheets: LogSheet[] | null;
		values: ReadonlyMap<string, SlotValue>;
	} = $props();
</script>

<Modal {isOpen} {onClose} {title} maxWidth="full">
	{#if sheets}
		<!-- Wide, each page is as wide as the height allows, up to its share of the row, so the
		     pages meet in the middle as the printed spread does. -->
		<div
			class="flex flex-col items-center gap-4 lg:flex-row lg:items-start lg:justify-center lg:gap-0"
		>
			{#each sheets as sheet (sheet.sheet)}
				<div
					class="w-full lg:w-(--page-width) lg:flex-none"
					style="--page-width: min(calc(100% / {sheets.length}), calc((100dvh - 11rem) * {sheet
						.size[0]} / {sheet.size[1]}))"
				>
					<CampaignLogPage {sheet} {values} alt={title} />
				</div>
			{/each}
		</div>
	{/if}
</Modal>
