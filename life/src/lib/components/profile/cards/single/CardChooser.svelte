<!-- @component Pick a player card for its page: a search by name over the tracked player cards other than investigators, weaknesses and signature cards; with nothing typed, the most used ones. The search stays on top while the list scrolls, at a fixed height. -->
<script lang="ts">
	import { CardLine, TextInput } from '@5argon/arkham-life-ui';
	import type { Card } from '@5argon/arkham-kohaku';
	import { canonPlayerCards, cardPrintings } from '$lib/campaign/decks/card-identity';
	import { cardSlug } from '$lib/campaign/profile/profile-slugs';
	import { isCardTracked, trackedProductList } from '$lib/campaign/utils/ownership';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import { SectionLabel, WidgetEmpty } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let { onpick }: { onpick: () => void } = $props();

	const ctx = getProfileContext();
	/** How many results the list holds. */
	const SHOWN = 200;

	const pool = $derived.by((): Card[] => {
		const tracked = ctx.payload ? trackedProductList(ctx.payload.settings.untrackedProducts) : null;
		return canonPlayerCards().filter((c) =>
			cardPrintings(c.code).some((p) => isCardTracked(p.product, tracked))
		);
	});
	const decksOf = (c: Card): number => ctx.payload?.cardStats[c.code]?.decks ?? 0;

	let query = $state('');
	const needle = $derived(query.trim().toLowerCase());
	const results = $derived.by((): Card[] => {
		if (!needle)
			return pool
				.filter((c) => decksOf(c) > 0)
				.sort((a, b) => decksOf(b) - decksOf(a))
				.slice(0, SHOWN);
		return pool
			.filter((c) => [c.name, c.subname ?? ''].some((s) => s.toLowerCase().includes(needle)))
			.sort((a, b) => a.name.localeCompare(b.name) || (a.xp ?? 0) - (b.xp ?? 0))
			.slice(0, SHOWN);
	});
</script>

<!-- A fixed height, so typing never resizes the dialog. -->
<div class="flex h-[70vh] flex-col gap-3 py-2">
	<TextInput label={m.cards_choose_search()} value={query} oninput={(v) => (query = v)} />
	{#if !needle}
		<SectionLabel>{m.cards_choose_most_used()}</SectionLabel>
	{/if}
	{#if results.length}
		<ul class="-mx-1 flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-1">
			{#each results as card (card.code)}
				<li>
					<a
						href="{ctx.base}/cards/{cardSlug(card.code)}"
						onclick={onpick}
						class="hover:bg-primary-200 dark:hover:bg-primary-700 flex items-center gap-2 rounded px-1 py-0.5 no-underline"
					>
						<span class="min-w-0 flex-1"><CardLine {card} hideQuantity /></span>
						{#if decksOf(card)}
							<span class="text-primary-500 dark:text-primary-400 shrink-0 text-sm tabular-nums"
								>×{decksOf(card)}</span
							>
						{/if}
					</a>
				</li>
			{/each}
		</ul>
	{:else}
		<WidgetEmpty>{m.cards_choose_none()}</WidgetEmpty>
	{/if}
</div>
