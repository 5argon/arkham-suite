<!-- @component Picks the player card used as a person's portrait, by search or at random. -->
<script lang="ts">
	import { Button, CardFormSingle, FaIconType } from '@5argon/arkham-life-ui';
	import type { Card } from '@5argon/arkham-kohaku';

	import { playerCards, randomPlayerCard } from '$lib/card-data';
	import * as m from '$lib/paraglide/messages.js';

	let { selectedCard = $bindable() }: { selectedCard: Card | null } = $props();
</script>

<CardFormSingle
	label={m.players_icon_label()}
	cards={playerCards()}
	placeholder={m.players_icon_search_placeholder()}
	{selectedCard}
	onSelect={(c) => (selectedCard = c)}
/>
<div class="mt-1 mb-4">
	<Button
		icon={FaIconType.Reset}
		label={selectedCard ? m.players_icon_randomize() : m.players_icon_random()}
		onClick={() => (selectedCard = randomPlayerCard())}
	/>
</div>
