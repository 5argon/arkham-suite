<!-- @component The most-run core set assets, events and skills as card squares, each with its deck count. -->
<script lang="ts">
	import { CARD_TYPES, type PlayerCardType } from '$lib/campaign/decks/card-identity';
	import { topBy, type CardRank } from '$lib/campaign/decks/card-views';
	import { CardSquares, SectionLabel, WidgetEmpty } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		byType,
		count
	}: {
		/** The core set cards the decks ran, per card type. */
		byType: Record<PlayerCardType, CardRank[]>;
		count: number;
	} = $props();

	const columns = $derived(
		CARD_TYPES.map((type) => ({
			type,
			items: topBy(byType[type], (r) => r.stat.decks, count).map((r) => ({
				code: r.card.code,
				count: r.stat.decks
			}))
		}))
	);
	const any = $derived(columns.some((c) => c.items.length));
</script>

{#if any}
	<div class="@container">
		<div class="grid grid-cols-1 gap-x-6 gap-y-4 @2xl:grid-cols-3">
			{#each columns as col (col.type)}
				{#if col.items.length}
					<div class="min-w-0">
						<SectionLabel variant="heading">{m.decks_type({ type: col.type })}</SectionLabel>
						<CardSquares items={col.items} />
					</div>
				{/if}
			{/each}
		</div>
	</div>
{:else}
	<WidgetEmpty>{m.decks_no_lists()}</WidgetEmpty>
{/if}
