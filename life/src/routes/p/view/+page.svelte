<!-- @component Shared Profiles: someone else's profile from a file or a link, and the bookmarks. Needs no database of one's own. -->
<script lang="ts">
	import { BackButton, MarginFull, PageLead } from '@5argon/arkham-life-ui';
	import ViewSomeoneProfile from '$lib/components/profiles/ViewSomeoneProfile.svelte';
	import { databaseStore } from '$lib/database/database.svelte';
	import * as m from '$lib/paraglide/messages.js';

	const back = $derived(
		databaseStore.hasDatabase
			? { label: m.profiles_view_title(), href: '/p' }
			: { label: m.common_home(), href: '/' }
	);
</script>

<svelte:head>
	<title>{m.common_page_title({ title: m.viewer_page_title() })}</title>
</svelte:head>

<MarginFull>
	<div class="mb-4">
		<BackButton label={back.label} onClick={back.href} />
	</div>
	<PageLead
		title={m.viewer_page_title()}
		description={m.viewer_page_description()}
		guide={{ href: '/guides/profiles/external', label: m.common_read_guide() }}
	/>
	<ViewSomeoneProfile />
</MarginFull>
