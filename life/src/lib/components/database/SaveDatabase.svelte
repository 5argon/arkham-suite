<!-- @component Saving the database as a file: what it is for, the button, the latest save and the browser storage in use. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { Button, FaIconType, TextParagraph } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { storageEstimate } from '$lib/database/bootstrap';
	import { databaseStore } from '$lib/database/database.svelte';
	import { saveStatus } from '$lib/database/save-status.svelte';
	import { fileSize } from './file-size';

	interface Props {
		onSaved?: () => void;
	}
	let { onSaved }: Props = $props();

	let storage = $state<{ usage: number; quota: number; persisted: boolean } | null>(null);

	onMount(async () => {
		storage = await storageEstimate();
	});

	const usageLabel = $derived.by(() => {
		if (!storage) return '';
		const usage = m.database_storage_usage({
			megabytes: (storage.usage / 1_048_576).toFixed(0)
		});
		return storage.persisted ? `${usage} · ${m.database_storage_persisted()}` : usage;
	});

	const summary = $derived(saveStatus.summary());
	const file = $derived(saveStatus.file);

	let busy = $state(false);
	async function save() {
		busy = true;
		try {
			if (await databaseStore.saveToFile()) onSaved?.();
		} finally {
			busy = false;
		}
	}
</script>

<TextParagraph>{m.database_save_section_body()}</TextParagraph>
<Button
	highlighted
	label={m.database_save_action()}
	icon={FaIconType.Export}
	disabled={busy}
	onClick={save}
/>
{#if file}
	<p class="text-primary-500 dark:text-primary-400 mt-3 text-xs wrap-anywhere">
		{file.name} · <span class="whitespace-nowrap">{fileSize(file.bytes)}</span>
	</p>
{/if}
{#if summary}
	<p class="text-primary-500 dark:text-primary-400 text-xs {file ? 'mt-1' : 'mt-3'}">{summary}</p>
{/if}
{#if storage}
	<p class="text-primary-500 dark:text-primary-400 mt-1 text-xs">{usageLabel}</p>
	<p class="text-primary-500 dark:text-primary-400 mt-1 text-xs">
		{m.database_storage_note()}
	</p>
{/if}
