<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import {
		BackButton,
		Button,
		FaIconType,
		HelpParagraph,
		MarginFull,
		PageLead,
		TextParagraph
	} from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { databaseStore } from '$lib/database/database.svelte';
	import { storageEstimate } from '$lib/database/bootstrap';
	import { saveStatus } from '$lib/database/save-status.svelte';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import DatabaseGate from '$lib/components/DatabaseGate.svelte';
	import OpenDatabaseFile from '$lib/components/OpenDatabaseFile.svelte';
	import SectionCard from '$lib/components/SectionCard.svelte';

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

	const saveSummary = $derived(saveStatus.summary());

	let confirmDelete = $state(false);
	let deleting = $state(false);

	async function handleDelete() {
		confirmDelete = false;
		deleting = true;
		await databaseStore.deleteDatabase();
		goto('/');
	}
</script>

<svelte:head>
	<title>{m.database_page_title()}</title>
</svelte:head>

<MarginFull>
	<div class="mb-4">
		<BackButton label={m.common_home()} onClick="/" />
	</div>

	<PageLead title={m.database_title()} description={m.database_description()} />

	<DatabaseGate>
		<SectionCard title={m.database_save_action()}>
			<TextParagraph>{m.database_save_section_body()}</TextParagraph>
			<Button
				highlighted
				label={m.database_save_action()}
				icon={FaIconType.Export}
				onClick={() => databaseStore.saveToFile()}
			/>
			{#if saveSummary}
				<p class="text-primary-500 dark:text-primary-400 mt-3 text-xs">{saveSummary}</p>
			{/if}
			{#if storage}
				<p class="text-primary-500 dark:text-primary-400 mt-1 text-xs">{usageLabel}</p>
				<p class="text-primary-500 dark:text-primary-400 mt-1 text-xs">
					{m.database_storage_note()}
				</p>
			{/if}
		</SectionCard>

		<div class="mt-6">
			<SectionCard title={m.database_load_section_title()}>
				<HelpParagraph
					>{m.database_load_section_body_lead()}
					<strong>{m.database_load_section_body_strong()}</strong>
					{m.database_load_section_body_tail()}</HelpParagraph
				>
				<div class="mt-3">
					<OpenDatabaseFile then="/archive" confirmReplace />
				</div>
			</SectionCard>
		</div>

		<div class="mt-6">
			<SectionCard title={m.database_advanced_title()}>
				<HelpParagraph
					>{m.database_advanced_body_lead()}
					<strong>{m.database_advanced_body_strong()}</strong
					>{m.database_advanced_body_tail()}</HelpParagraph
				>

				<div class="mt-4">
					<h3 class="text-primary-800 dark:text-primary-200 mb-1 font-medium">
						{m.database_json_title()}
					</h3>
					<TextParagraph>{m.database_json_body()}</TextParagraph>
					<Button
						label={m.database_json_button()}
						icon={FaIconType.Export}
						onClick={() => databaseStore.exportJson()}
					/>
				</div>
			</SectionCard>
		</div>

		<div class="mt-6">
			<SectionCard title={m.database_delete_title()} danger>
				<HelpParagraph>{m.database_delete_body()}</HelpParagraph>
				<Button
					danger
					label={m.database_delete_button()}
					icon={FaIconType.Delete}
					disabled={deleting}
					onClick={() => (confirmDelete = true)}
				/>
			</SectionCard>
		</div>
	</DatabaseGate>
</MarginFull>

<ConfirmModal
	isOpen={confirmDelete}
	title={m.database_delete_title()}
	confirmLabel={m.database_delete_title()}
	danger
	onConfirm={handleDelete}
	onCancel={() => (confirmDelete = false)}
>
	{m.database_delete_confirm()}
</ConfirmModal>
