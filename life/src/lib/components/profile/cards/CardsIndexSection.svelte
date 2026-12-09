<!-- @component The Player Cards page: its sub-pages in the navigation band, then the page's widgets. -->
<script lang="ts">
	import ProfileWidgets from '$lib/components/profile/_framework/ProfileWidgets.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import CardsPane from './CardsPane.svelte';
</script>

<CardsPane title={m.cards_index_title()}>
	{#snippet children(data)}
		<ProfileWidgets rows={data.settings.pageLayouts.cardsHome} payload={data} soloSwitch />
	{/snippet}
</CardsPane>
