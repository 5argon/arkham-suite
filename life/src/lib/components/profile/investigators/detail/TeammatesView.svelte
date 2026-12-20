<!-- @component The investigators the page's investigator played alongside, out of every one there is to play: each square lit with how many of their plays had them, and pressed to open those decks. For the support investigators, whose career is the investigators they helped. -->
<script lang="ts">
	import type { Card, CardCode } from '@5argon/arkham-kohaku';
	import { CardSquareCount } from '@5argon/arkham-life-ui';
	import { investigatorName } from '$lib/campaign/decks/card-identity';
	import { sharePercent } from '$lib/campaign/decks/card-views';
	import { countedDecks, type CountSource } from '$lib/campaign/decks/deck-views';
	import {
		DecksModal,
		DecksModalState,
		HoverTip,
		HoverTipState,
		TipCardSquare,
		UsedShare,
		WidgetEmpty
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		investigator,
		roster,
		source
	}: {
		/** The page's investigator. */
		investigator: CardCode;
		/** The others there are to play: owned, played or played alongside. */
		roster: Card[];
		/** The page's investigator's decks. */
		source: CountSource;
	} = $props();

	/** How many of the decks each teammate played alongside. */
	const together = $derived.by(() => {
		const n = new Map<CardCode, number>();
		for (const d of source.decks)
			for (const code of d.teammates ?? []) n.set(code, (n.get(code) ?? 0) + 1);
		return n;
	});
	const share = $derived({
		played: roster.filter((card) => together.has(card.code)).length,
		total: roster.length
	});

	const tip = new HoverTipState();
	const modal = new DecksModalState();

	function openDecks(teammate: Card, count: number) {
		tip.hide();
		modal.open({
			title: m.investigators_teammates_title({
				name: investigatorName(investigator),
				teammate: investigatorName(teammate.code)
			}),
			summary: m.cards_decks({ count }),
			decks: countedDecks(source, count, (d) => !!d.teammates?.includes(teammate.code))
		});
	}
</script>

{#if share.played}
	<p class="mb-2">
		<UsedShare
			{...share}
			label={m.investigators_teammates_share()}
			text={m.investigators_teammates_share_text({ ...share, percent: sharePercent(share) })}
		/>
	</p>
	<div class="flex flex-wrap gap-1">
		{#each roster as card (card.code)}
			{@const count = together.get(card.code) ?? 0}
			<div class="flex flex-col items-center">
				<TipCardSquare
					{card}
					{tip}
					detail={count
						? m.investigators_teammates_together({ count })
						: m.investigators_teammates_never()}
					greyedOut={!count}
					onclick={count && modal.available ? () => openDecks(card, count) : undefined}
				/>
				<CardSquareCount {count} />
			</div>
		{/each}
	</div>
{:else}
	<WidgetEmpty>{m.investigators_teammates_empty()}</WidgetEmpty>
{/if}
<HoverTip {tip} />
<DecksModal {modal} />
