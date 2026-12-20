<!-- @component The Investigators page of one class, from the class in the URL. -->
<script lang="ts">
	import { page } from '$app/state';
	import { classDisplayName, resolveClassSlug } from '$lib/campaign/profile/profile-slugs';
	import ProfileWidgets from '$lib/components/profile/_framework/ProfileWidgets.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import InvestigatorsPane from '../InvestigatorsPane.svelte';

	const cardClass = $derived(resolveClassSlug(page.params.class ?? ''));
</script>

<InvestigatorsPane
	title={m.investigators_class_title({
		className: cardClass ? classDisplayName(cardClass) : m.investigators_class_fallback_name()
	})}
	unknown={cardClass ? null : m.investigators_class_unknown()}
>
	{#snippet children(data)}
		<ProfileWidgets
			rows={data.settings.pageLayouts.investigatorClassDetail}
			payload={data}
			classFilter={cardClass}
		/>
	{/snippet}
</InvestigatorsPane>
