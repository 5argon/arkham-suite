<script lang="ts">
	import { page } from '$app/state';
	import * as m from '$lib/paraglide/messages.js';
	import { resolveStatSlug, statDisplayName } from '$lib/campaign/profile/profile-slugs';
	import CustomizePane from '$lib/components/profile/_framework/CustomizePane.svelte';

	const stat = $derived(resolveStatSlug((page.params as { stat: string }).stat));
</script>

<CustomizePane
	pane="investigatorClassDetail"
	title={m.framework_customize_subpage({
		section: m.framework_page_crumb_investigators(),
		page: stat ? statDisplayName(stat) : ''
	})}
/>
