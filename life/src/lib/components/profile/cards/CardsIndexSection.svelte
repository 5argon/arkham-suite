<!-- @component The Player Cards page: its sub-pages in the navigation band, then the page's widgets. -->
<script lang="ts">
	import ProfileWidgets from '$lib/components/profile/_framework/ProfileWidgets.svelte';
	import { cardsNav } from '$lib/components/profile/_framework/profile-nav';
	import { ProfilePane } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
</script>

<ProfilePane title={m.cards_index_title()} needs="playerCards" nav={(_, base) => cardsNav(base)}>
	{#snippet children(data)}
		<ProfileWidgets rows={data.settings.pageLayouts.cardsHome} payload={data} />
	{/snippet}
</ProfilePane>
