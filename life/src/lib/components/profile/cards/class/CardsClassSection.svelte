<!-- @component The Player Cards page of one class, from the class in the URL. -->
<script lang="ts">
	import { page } from '$app/state';
	import { classDisplayName, resolveClassSlug } from '$lib/campaign/profile/profile-slugs';
	import ProfileWidgets from '$lib/components/profile/_framework/ProfileWidgets.svelte';
	import { cardsNav } from '$lib/components/profile/_framework/profile-nav';
	import { ProfilePane } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	const cardClass = $derived(resolveClassSlug(page.params.section ?? ''));
</script>

<ProfilePane
	title={cardClass
		? m.cards_class_title({ cardClass: classDisplayName(cardClass) })
		: m.cards_class_title_fallback()}
	needs="playerCards"
	unknown={cardClass ? null : m.cards_class_unknown()}
	nav={(_, base) => cardsNav(base)}
>
	{#snippet children(data)}
		<ProfileWidgets
			rows={data.settings.pageLayouts.cardClassDetail}
			payload={data}
			classFilter={cardClass}
		/>
	{/snippet}
</ProfilePane>
