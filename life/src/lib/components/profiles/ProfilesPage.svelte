<!-- @component A page about the database's profiles: its title over content that needs a database. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { BackButton, MarginFull, PageLead } from '@5argon/arkham-life-ui';
	import DatabaseGate from '$lib/components/DatabaseGate.svelte';
	import NoDatabaseNotice from '$lib/components/NoDatabaseNotice.svelte';
	import type { DatabaseDocument } from '$lib/database/document';
	import * as m from '$lib/paraglide/messages.js';

	interface Props {
		title: string;
		description: string;
		children: Snippet<[DatabaseDocument]>;
	}
	let { title, description, children }: Props = $props();
</script>

<svelte:head>
	<title>{m.common_page_title({ title })}</title>
</svelte:head>

<MarginFull>
	<div class="mb-4">
		<BackButton label={m.common_home()} onClick="/" />
	</div>

	<PageLead {title} {description} />

	<DatabaseGate {children}>
		{#snippet empty()}
			<NoDatabaseNotice message={m.framework_page_no_database_create_profile()} />
		{/snippet}
	</DatabaseGate>
</MarginFull>
