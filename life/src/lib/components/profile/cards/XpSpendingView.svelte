<!-- @component Where the XP went: the total spent and the purchases by card level. -->
<script lang="ts">
	import { purchasesByLevel, type CardRank } from '$lib/campaign/decks/card-views';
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

{#if sums.totals.withList}
	<div class="space-y-4">
		<StatNumbers rows={[[{ value: sums.xp, label: m.investigators_career_xp() }]]} />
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
	<WidgetEmpty>{m.cards_decks_no_lists()}</WidgetEmpty>
{/if}
