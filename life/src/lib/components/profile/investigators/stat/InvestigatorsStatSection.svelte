<!-- @component The Investigators page of one stat, from the stat in the URL: those with 4 or more of it, or with 4 of none. It has the widgets of the class pages. -->
<script lang="ts">
	import { page } from '$app/state';
	import { resolveStatSlug, statDisplayName } from '$lib/campaign/profile/profile-slugs';
	import ProfileWidgets from '$lib/components/profile/_framework/ProfileWidgets.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import InvestigatorsPane from '../InvestigatorsPane.svelte';

	const stat = $derived(resolveStatSlug(page.params.stat ?? ''));
</script>

<InvestigatorsPane
	title={m.investigators_class_title({
		className: stat ? statDisplayName(stat) : m.investigators_class_fallback_name()
	})}
	unknown={stat ? null : m.investigators_stat_unknown()}
>
	{#snippet children(data)}
		<ProfileWidgets
			rows={data.settings.pageLayouts.investigatorClassDetail}
			payload={data}
			{stat}
		/>
	{/snippet}
</InvestigatorsPane>
