<!-- @component The Player Cards page of one class, from the class in the URL. -->
<script lang="ts">
	import { page } from '$app/state';
	import { classDisplayName, resolveClassSlug } from '$lib/campaign/profile/profile-slugs';
	import ProfileWidgets from '$lib/components/profile/_framework/ProfileWidgets.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import CardsPane from '../CardsPane.svelte';

	const cardClass = $derived(resolveClassSlug(page.params.section ?? ''));
</script>

<CardsPane
	title={cardClass
		? m.cards_class_title({ cardClass: classDisplayName(cardClass) })
		: m.cards_class_title_fallback()}
	unknown={cardClass ? null : m.cards_class_unknown()}
>
	{#snippet children(data)}
		<ProfileWidgets
			rows={data.settings.pageLayouts.cardClassDetail}
			payload={data}
			classFilter={cardClass}
		/>
	{/snippet}
</CardsPane>
