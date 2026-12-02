<!-- @component A set of cards as a lit icon grid, with the share ever used: every owned card matching a filter, or one core set. The filtered ones flow in class order or in product order, and level 0 can be set apart from levels 1–5 when they have both. Clicking a lit card opens its decks. -->
<script lang="ts">
	import {
		Checkbox,
		FlexibleCardDisplay,
		RadioButtons,
		type CardItem,
		type GroupingSortingSettings
	} from '@5argon/arkham-life-ui';
	import type { CardCode } from '@5argon/arkham-kohaku';
	import type { CountedDecks } from '$lib/campaign/decks/deck-views';
	import {
		DecksModal,
		DecksModalState,
		UsedShare,
		WidgetEmpty,
		cardDecksContent
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';

	let {
		items,
		played,
		core = false,
		oneClass = false,
		decksRunning
	}: {
		items: CardItem[];
		/** How many of them a deck ever ran. */
		played: number;
		/** The cards are one core set, whose cards group by class. */
		core?: boolean;
		/** The page is about one class, so there is nothing to group by. */
		oneClass?: boolean;
		/** The decks behind a card's count. */
		decksRunning: (code: CardCode) => CountedDecks;
	} = $props();

	const modal = new DecksModalState();
	const openDecks = ({ card, iconCount }: CardItem) =>
		iconCount ? () => modal.open(cardDecksContent(card.code, decksRunning(card.code))) : null;

	let groupBy = $state<'class' | 'product'>('class');
	// Upgraded cards are far harder to fill in than level 0 ones, so they can be set apart.
	let splitLevels = $state(false);
	const canSplit = $derived(
		!core && items.some((i) => !i.card.xp) && items.some((i) => (i.card.xp ?? 0) > 0)
	);
	const lit = (list: CardItem[]) => list.filter((i) => (i.iconCount ?? 0) > 0).length;
	const sections = $derived(
		canSplit && splitLevels
			? [
					{ key: 'zero', label: m.cards_usage_level_zero(), list: items.filter((i) => !i.card.xp) },
					{
						key: 'upgraded',
						label: m.cards_usage_level_upgraded(),
						list: items.filter((i) => (i.card.xp ?? 0) > 0)
					}
				]
			: [{ key: 'all', label: null, list: items }]
	);
	const groupChoices = [
		{ value: 'class' as const, label: m.shared_usage_by_class() },
		{ value: 'product' as const, label: m.shared_usage_by_product() }
	];
	// One flowing grid with no group boxes. Level is left to its own checkbox, so the order is class
	// or product first, then the other, then card number.
	const settings = $derived.by((): GroupingSortingSettings => {
		if (core) return { grouping: ['class'], sortingOrder: ['level', 'position'] };
		return {
			grouping: [],
			sortingOrder:
				groupBy === 'product' ? ['set', 'class', 'position'] : ['class', 'set', 'position']
		};
	});
</script>

{#if items.length}
	<div class="mb-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
		{#if canSplit || !(core || oneClass)}
			<div class="flex flex-wrap items-end gap-x-4 gap-y-2">
				{#if !(core || oneClass)}
					<RadioButtons
						label={m.shared_usage_group_by()}
						size="text"
						choices={groupChoices}
						bind:selectedValue={groupBy}
					/>
				{/if}
				{#if canSplit}
					<Checkbox small label={m.cards_usage_split_levels()} bind:checked={splitLevels} />
				{/if}
			</div>
		{/if}
		<span class="sm:ml-auto"><UsedShare {played} total={items.length} /></span>
	</div>
	<div class="space-y-4">
		{#each sections as sec (sec.key)}
			<div>
				{#if sec.label}
					<p class="mb-1">
						<UsedShare label={sec.label} played={lit(sec.list)} total={sec.list.length} small />
					</p>
				{/if}
				<!-- The grid takes its settings once, so a new grouping draws it afresh. -->
				{#key groupBy}
					<FlexibleCardDisplay
						cards={sec.list}
						defaultSettings={settings}
						defaultViewMode="icons"
						hideChecklistMode
						hideViewMode
						hideGroupingSorting
						showIconCount
						cardAction={openDecks}
					/>
				{/key}
			</div>
		{/each}
	</div>
	<DecksModal {modal} />
{:else}
	<WidgetEmpty>{m.cards_none_owned()}</WidgetEmpty>
{/if}
