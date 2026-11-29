<!-- @component How much of each owned product's player cards the decks ever ran. -->
<script lang="ts">
	import { u } from '@5argon/arkham-string';
	import { sharePercent, type ProductUse } from '$lib/campaign/decks/card-views';
	import { BarList, WidgetEmpty } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let { products }: { products: ProductUse[] } = $props();
</script>

{#if products.length}
	<BarList
		rows={products.map((p) => ({
			id: p.product,
			label: u.productName(p.product, true),
			value: p.played,
			max: p.total,
			text: `${p.played}/${p.total}`,
			detail: m.cards_insights_share({ percent: sharePercent(p) })
		}))}
	/>
{:else}
	<WidgetEmpty>{m.cards_none_owned()}</WidgetEmpty>
{/if}
