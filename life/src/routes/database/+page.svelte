<script lang="ts">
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
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import DatabaseGate from '$lib/components/DatabaseGate.svelte';
	import LoadDatabase from '$lib/components/database/LoadDatabase.svelte';
	import SaveDatabase from '$lib/components/database/SaveDatabase.svelte';
	import SectionCard from '$lib/components/SectionCard.svelte';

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
			<SaveDatabase />
		</SectionCard>

		<div class="mt-6">
			<SectionCard title={m.database_load_section_title()}>
				<LoadDatabase onOpened={() => goto('/archive')} />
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
