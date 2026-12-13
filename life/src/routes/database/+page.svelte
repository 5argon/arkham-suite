<script lang="ts">
	import { goto } from '$app/navigation';
	import {
		BackButton,
		Button,
		FaIconType,
		HelpParagraph,
		MarginFull,
		PageLead
	} from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { playerCardsOnly } from '$lib/features';
	import { databaseStore } from '$lib/database/database.svelte';
	import ConfirmModal from '$lib/components/ConfirmModal.svelte';
	import DatabaseGate from '$lib/components/DatabaseGate.svelte';
	import DatabaseLoadError from '$lib/components/DatabaseLoadError.svelte';
	import LoadDatabase from '$lib/components/database/LoadDatabase.svelte';
	import SaveDatabase from '$lib/components/database/SaveDatabase.svelte';
	import SectionCard from '$lib/components/SectionCard.svelte';

	let confirmDelete = $state(false);
	let deleting = $state(false);

	async function handleDelete() {
		confirmDelete = false;
		deleting = true;
		// Storage that can't be opened is deleted outright; the usual delete goes through it.
		if (databaseStore.status === 'error') await databaseStore.discardUnreadable();
		else await databaseStore.deleteDatabase();
		goto('/');
	}
</script>

<svelte:head>
	<title>{m.database_page_title()}</title>
</svelte:head>

{#snippet loadCard()}
	<SectionCard title={m.database_load_section_title()}>
		<LoadDatabase onOpened={() => goto(playerCardsOnly ? '/decks' : '/archive')} />
	</SectionCard>
{/snippet}
{#snippet deleteCard()}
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
{/snippet}

<MarginFull>
	<div class="mb-4">
		<BackButton label={m.common_home()} onClick="/" />
	</div>

	<PageLead
		title={m.database_title()}
		description={m.database_description()}
		guide={{ href: '/guides/concepts/database', label: m.common_read_guide() }}
	/>

	{#if databaseStore.status === 'error'}
		<!-- The stored database can't be opened: only loading a file or deleting it can help. -->
		<DatabaseLoadError explainOnly />
		<div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
			{@render loadCard()}
			{@render deleteCard()}
		</div>
	{:else}
		<DatabaseGate>
			<!-- Saving is the main thing here: it spans the row, loading and deleting share the next. -->
			<div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
				<div class="lg:col-span-2">
					<SectionCard title={m.database_save_action()}>
						<SaveDatabase />
					</SectionCard>
				</div>

				{@render loadCard()}
				{@render deleteCard()}
			</div>
		</DatabaseGate>
	{/if}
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
