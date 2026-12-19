<script lang="ts">
	import { BackButton, MarginFull, PageLead } from '@5argon/arkham-life-ui';
	import * as m from '$lib/paraglide/messages.js';
	import DatabaseGate from '$lib/components/DatabaseGate.svelte';
	import PhotoWall from '$lib/components/archive/PhotoWall.svelte';
</script>

<svelte:head>
	<title>{m.archive_photos_page_title()}</title>
</svelte:head>

<MarginFull>
	<div class="mb-4">
		<BackButton label={m.archive_title()} onClick="/archive" />
	</div>
	<PageLead
		title={m.archive_photos_title()}
		description={m.archive_photos_description()}
		guide={{ href: '/guides/archive/general#photo-private', label: m.common_read_guide() }}
	/>
	<DatabaseGate>
		{#snippet children(doc)}<PhotoWall {doc} />{/snippet}
	</DatabaseGate>
</MarginFull>
