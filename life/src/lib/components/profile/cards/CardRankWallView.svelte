<!-- @component The most-run cards of a ranking as scans, each with its deck count. -->
<script lang="ts">
	import { BorderedContainer } from '@5argon/arkham-life-ui';
	import { topBy, type CardRank } from '$lib/campaign/decks/card-views';
	import { CardScanWall, WidgetEmpty } from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let { ranks, count = 10 }: { ranks: CardRank[]; count?: number } = $props();

	const top = $derived(
		topBy(ranks, (r) => r.stat.decks, count).map((r) => ({ card: r.card, count: r.stat.decks }))
	);
</script>

{#if top.length}
	<BorderedContainer>
		<CardScanWall items={top} cols={5} />
	</BorderedContainer>
{:else}
	<WidgetEmpty>{m.cards_none_run()}</WidgetEmpty>
{/if}
