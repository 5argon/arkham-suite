<!-- @component A core set's player cards that went into exactly one deck, with that deck's investigator, campaign, difficulty and date: the first 10, and the rest in a modal. -->
<script lang="ts">
	import type { Product } from '@5argon/arkham-kohaku';
	import { usedOnceCards } from '$lib/campaign/decks/card-views';
	import type { UsedOnceMap } from '$lib/profile/profile-types';
	import {
		CappedList,
		CardLineList,
		HoverTip,
		HoverTipState,
		PlayedIn,
		WidgetEmpty
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		product,
		usedOnce,
		title
	}: {
		product: Product;
		usedOnce: UsedOnceMap;
		/** The widget's title, over the modal of every card. */
		title: string;
	} = $props();

	const items = $derived(usedOnceCards(product, usedOnce));

	const tip = new HoverTipState();
</script>

{#if items.length}
	<CappedList {items} limit={10} modalTitle={title}>
		{#snippet list(shown)}
			<div class="overflow-x-auto">
				<CardLineList items={shown} key={(it) => it.code}>
					{#snippet trailing(it)}
						<PlayedIn
							investigator={it.use.investigator}
							campaign={{
								id: it.use.campaignId,
								campaignCode: it.use.campaignCode,
								title: it.use.campaignTitle,
								difficulty: it.use.difficulty
							}}
							date={it.use.finishDate}
							member={it.use.member}
							{tip}
						/>
					{/snippet}
				</CardLineList>
			</div>
		{/snippet}
	</CappedList>
	<HoverTip {tip} />
{:else}
	<WidgetEmpty>{m.cards_core_used_once_empty()}</WidgetEmpty>
{/if}
