<!-- @component Where the XP went: the total spent, the average per deck, and the purchases by card level. -->
<script lang="ts">
	import { purchasesByLevel, type CardRank } from '$lib/campaign/decks/card-views';
	import { perList } from '$lib/campaign/decks/deck-views';
	import type { DeckSums } from '$lib/profile/profile-types';
	import {
		ColumnChart,
		SectionLabel,
		StatNumbers,
		WidgetEmpty
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let { sums, ranks }: { sums: DeckSums; ranks: CardRank[] } = $props();

	const byLevel = $derived(purchasesByLevel(ranks));
</script>

{#if sums.totals.lists}
	<div class="space-y-4">
		<StatNumbers
			rows={[
				[
					{ value: sums.xp, label: m.investigators_career_xp() },
					{ value: perList(sums.xp, sums.totals), label: m.cards_xp_per_deck() },
					{ value: perList(sums.upgrades, sums.totals), label: m.cards_xp_upgrades_per_deck() }
				]
			]}
		/>
		<div>
			<SectionLabel variant="heading" align="center">{m.cards_xp_by_level()}</SectionLabel>
			<ColumnChart
				columns={byLevel.map((n, i) => ({
					id: String(i + 1),
					label: m.cards_insights_level({ lv: i + 1 }),
					value: n,
					detail: m.cards_xp_by_level_detail({ count: n })
				}))}
			/>
		</div>
	</div>
{:else}
	<WidgetEmpty>{m.decks_no_lists()}</WidgetEmpty>
{/if}
