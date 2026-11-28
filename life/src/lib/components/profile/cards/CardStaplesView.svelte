<!-- @component The most-run assets, events and skills side by side, each list linking to its type's page. -->
<script lang="ts">
	import { topBy, type CardRank, type CardTypeFilter } from '$lib/campaign/decks/card-views';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import { CardLineList, SectionLabel, WidgetEmpty } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		byType,
		count = 5
	}: {
		/** The cards the decks ran, per card type. */
		byType: Record<CardTypeFilter, CardRank[]>;
		count?: number;
	} = $props();

	const ctx = getProfileContext();
	const TYPES: CardTypeFilter[] = ['asset', 'event', 'skill'];
	const columns = $derived(
		TYPES.map((type) => ({
			type,
			items: topBy(byType[type], (r) => r.stat.decks, count).map((r) => ({
				code: r.card.code,
				decks: r.stat.decks
			}))
		}))
	);
	const any = $derived(columns.some((c) => c.items.length));
</script>

{#if any}
	<div class="@container">
		<div class="grid grid-cols-1 gap-x-6 gap-y-4 @2xl:grid-cols-3">
			{#each columns as col (col.type)}
				<div class="min-w-0">
					<SectionLabel variant="heading">
						<a href="{ctx.base}/cards/{col.type}" class="hover:underline">
							{m.decks_type({ type: col.type })} →
						</a>
					</SectionLabel>
					<CardLineList items={col.items} align="right" key={(item) => item.code}>
						{#snippet trailing(item)}
							<span class="text-primary-600 dark:text-primary-300 font-semibold">×{item.decks}</span
							>
						{/snippet}
					</CardLineList>
				</div>
			{/each}
		</div>
	</div>
{:else}
	<WidgetEmpty>{m.cards_none_run()}</WidgetEmpty>
{/if}
