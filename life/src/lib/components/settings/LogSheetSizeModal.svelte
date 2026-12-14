<!-- @component Each profile's compiled file with how many campaign log sheets it carries and about how much they add to it. -->
<script lang="ts">
	import { Modal } from '@5argon/arkham-life-ui';
	import { fileSize } from '$lib/components/database/file-size';
	import SubjectName from '$lib/components/SubjectName.svelte';
	import { WidgetTable, widgetTableCell } from '$lib/components/profile/_primitives';
	import type { LogSheetSize } from '$lib/database/log-sheet-size';
	import * as m from '$lib/paraglide/messages.js';

	let {
		rows,
		onClose
	}: {
		/** Null while closed. */
		rows: LogSheetSize[] | null;
		onClose: () => void;
	} = $props();

	const columns = [
		{ label: m.settings_physical_log_sizes_profile() },
		{ label: m.settings_physical_log_sizes_campaigns(), align: 'right' as const },
		{ label: m.settings_physical_log_sizes_size(), align: 'right' as const }
	];
</script>

<Modal isOpen={rows !== null} {onClose} title={m.settings_physical_log_sizes_title()} maxWidth="md">
	<div class="flex flex-col gap-3 py-2 text-sm text-black dark:text-white">
		<p class="text-primary-500">{m.settings_physical_log_sizes_intro()}</p>
		{#if rows?.length}
			<WidgetTable {columns} {rows} key={(r) => r.subject.playerCode}>
				{#snippet row(r)}
					<td class="{widgetTableCell} align-middle! whitespace-nowrap">
						<SubjectName subject={r.subject} />
					</td>
					<td class="{widgetTableCell} text-right align-middle! tabular-nums">{r.campaigns}</td>
					<td class="{widgetTableCell} text-right align-middle! font-semibold tabular-nums">
						{r.bytes ? fileSize(r.bytes) : '–'}
					</td>
				{/snippet}
			</WidgetTable>
		{:else}
			<p>{m.settings_physical_log_sizes_none()}</p>
		{/if}
	</div>
</Modal>
