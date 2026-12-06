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
		/** This page's guide, `/guides/...`, linked from the header. */
		guide?: string;
		/** Where Back goes; home by default. */
		back?: { label: string; href: string };
		children: Snippet<[DatabaseDocument]>;
	}
	let { title, description, guide, back, children }: Props = $props();
</script>

<svelte:head>
	<title>{m.common_page_title({ title })}</title>
</svelte:head>

<MarginFull>
	<div class="mb-4">
		<BackButton label={back?.label ?? m.common_home()} onClick={back?.href ?? '/'} />
	</div>

	<PageLead
		{title}
		{description}
		guide={guide ? { href: guide, label: m.common_read_guide() } : undefined}
	/>

	<DatabaseGate {children}>
		{#snippet empty()}
			<NoDatabaseNotice message={m.framework_page_no_database_create_profile()} />
		{/snippet}
	</DatabaseGate>
</MarginFull>
