<!--
@component
Every pack with a tagged card, and a way to go straight to one card.
-->
<script lang="ts">
	import { card as cardUtil, type Card } from '@5argon/arkham-kohaku';
	import { Button, CardFormSingle, SectionSeparator } from '@5argon/arkham-life-ui';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { getAllCards } from '$lib/card-data';
	import * as m from '$lib/paraglide/messages.js';
	import { packHref, taggedPacks } from '$lib/tag-explorer';

	const allCards = getAllCards();
	const packs = taggedPacks();
</script>

<div class="mb-6">
	<CardFormSingle
		cards={allCards}
		filter={cardUtil.playerCardsNonCampaignFilter}
		label={m.tool_tag_explorer_jump_label()}
		onSelect={(card: Card) => goto(resolve('/tool/tag-explorer/card/[code]', { code: card.code }))}
		placeholder={m.tool_tag_explorer_jump_placeholder()}
	/>
</div>

<SectionSeparator title={m.tool_tag_explorer_browse_pack()} />
<div class="mt-2 flex flex-wrap gap-2">
	{#each packs as { code, name, count } (code)}
		<Button label={`${name} (${count})`} onClick={packHref(code)} />
	{/each}
</div>
