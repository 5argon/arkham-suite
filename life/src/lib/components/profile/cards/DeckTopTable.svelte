<!-- @component The top decks by ally or accessory count: investigator, slot-card copies, and one square per card copy, each hovering to its card line. -->
<script lang="ts">
	import { resolveCards } from '$lib/campaign/utils/card-filters';
	import type { DeckTopEntry } from '$lib/profile/profile-types';
	import {
		HoverTip,
		HoverTipState,
		SectionLabel,
		TipCardSquare,
		TimesCount,
		WidgetEmpty,
		WidgetTable,
		widgetTableCell
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		title,
		rows,
		countLabel,
		itemsLabel
	}: {
		title: string;
		rows: DeckTopEntry[];
		countLabel: string;
		itemsLabel: string;
	} = $props();

	const copies = (cards: DeckTopEntry['cards']) =>
		resolveCards(
			cards.flatMap(({ code, copies }) => Array<string>(Math.max(0, copies)).fill(code))
		);

	const tip = new HoverTipState();
</script>

<div>
	<SectionLabel>{title}</SectionLabel>
	{#if rows.length}
		<WidgetTable
			columns={[
				{ label: '' },
				{ label: m.cards_top_col_investigator() },
				{ label: countLabel },
				{ label: itemsLabel }
			]}
			{rows}
		>
			{#snippet row(r, i)}
				<td class="{widgetTableCell} text-primary-500 whitespace-nowrap"
					>{m.cards_top_rank({ n: i + 1 })}</td
				>
				<td class={widgetTableCell}>
					{#each resolveCards([r.investigator]) as inv (inv.code)}<TipCardSquare
							card={inv}
							{tip}
						/>{/each}
				</td>
				<td class="{widgetTableCell} tabular-nums"><TimesCount value={r.count} /></td>
				<td class={widgetTableCell}>
					<!-- At least four squares wide, so a narrow box stacks the table instead of a column of one. -->
					<div class="flex min-w-40 flex-wrap gap-1">
						{#each copies(r.cards) as card, j (j)}<TipCardSquare {card} {tip} />{/each}
					</div>
				</td>
			{/snippet}
		</WidgetTable>
		<HoverTip {tip} />
	{:else}
		<WidgetEmpty>{m.cards_top_empty()}</WidgetEmpty>
	{/if}
</div>
