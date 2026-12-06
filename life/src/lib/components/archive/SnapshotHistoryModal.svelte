<!--
@component
A record's autosave history, newest first; picking one asks the page to restore it.
-->
<script lang="ts">
	import { Modal, Button, FaIconType } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import type { SnapshotMeta } from '$lib/database/snapshots';
	import ListRow from '$lib/components/ListRow.svelte';

	interface Props {
		isOpen: boolean;
		snapshots: SnapshotMeta[];
		onRestore: (id: string) => void;
		onClose: () => void;
		/** The record is a standalone, not a campaign. */
		standalone?: boolean;
	}
	let { isOpen, snapshots, onRestore, onClose, standalone = false }: Props = $props();

	const fmt = (ms: number) =>
		new Date(ms).toLocaleString(undefined, {
			year: 'numeric',
			month: 'short',
			day: 'numeric',
			hour: '2-digit',
			minute: '2-digit'
		});
</script>

<Modal {isOpen} {onClose} title={m.archive_history_title()} maxWidth="sm">
	<div class="py-2">
		<p class="text-primary-500 dark:text-primary-400 mb-3 text-xs">
			{standalone ? m.archive_history_help_standalone() : m.archive_history_help()}
		</p>
		{#if snapshots.length === 0}
			<p class="text-primary-500 dark:text-primary-400 text-sm">{m.archive_history_empty()}</p>
		{:else}
			<div class="flex flex-col gap-2">
				{#each snapshots as s (s.id)}
					<ListRow dense class="justify-between">
						<span class="text-sm text-black dark:text-white">{fmt(s.takenAt)}</span>
						<Button
							label={m.archive_history_restore()}
							icon={FaIconType.Reset}
							onClick={() => onRestore(s.id)}
						/>
					</ListRow>
				{/each}
			</div>
		{/if}
	</div>
</Modal>
