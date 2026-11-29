<script lang="ts">
	import { goto } from '$app/navigation';
	import { BackButton, MarginFull, PageLead } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import { databaseStore } from '$lib/database/database.svelte';
	import { ensureDatabaseLoaded } from '$lib/database/bootstrap';
	import StandaloneSelector, {
		type StandaloneSelection
	} from '$lib/components/archive/StandaloneSelector.svelte';

	let submitting = $state(false);

	async function handleSelect(selection: StandaloneSelection) {
		submitting = true;
		await ensureDatabaseLoaded();
		const created = databaseStore.createStandalone(selection);
		goto(created ? `/archive/edit?id=${created.id}&created=1` : '/new');
	}
</script>

<svelte:head>
	<title>{m.common_page_title({ title: m.archive_new_standalone() })}</title>
</svelte:head>

<MarginFull>
	<div class="mb-4">
		<BackButton label={m.common_back()} onClick="/archive" />
	</div>

	<PageLead
		title={m.archive_new_standalone()}
		description={m.archive_new_standalone_description()}
	/>

	{#if submitting}
		<p class="text-primary-500 dark:text-primary-400 text-sm">…</p>
	{:else}
		<StandaloneSelector onSelect={handleSelect} />
	{/if}
</MarginFull>
