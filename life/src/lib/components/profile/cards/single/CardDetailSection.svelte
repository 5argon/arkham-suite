<!-- @component One player card's page, from the card code in the URL. -->
<script lang="ts">
	import { page } from '$app/state';
	import { cardLabel } from '$lib/campaign/decks/card-views';
	import { resolveCardSlug } from '$lib/campaign/profile/profile-slugs';
	import ProfileWidgets from '$lib/components/profile/_framework/ProfileWidgets.svelte';
	import * as m from '$lib/paraglide/messages.js';
	import CardsPane from '../CardsPane.svelte';

	const card = $derived(resolveCardSlug(page.params.card ?? ''));
</script>

<CardsPane
	title={m.cards_detail_title({ name: card ? cardLabel(card) : m.cards_detail_fallback_name() })}
	card={card?.code ?? null}
	unknown={card ? null : m.cards_detail_unknown()}
>
	{#snippet children(data)}
		<ProfileWidgets
			rows={data.settings.pageLayouts.cardDetail}
			payload={data}
			card={card?.code ?? null}
		/>
	{/snippet}
</CardsPane>
