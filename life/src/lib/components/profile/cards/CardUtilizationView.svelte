<!-- @component A set of cards as a lit icon grid, with the share ever used: every owned card matching a filter, or one core set. They flow in class order or in product order, and level 0 can be set apart from levels 1–5 when they have both. With `kinds`, a choice narrows them to one kind; `apart` adds cards of another type above them. Clicking a lit card opens its decks. -->
<script lang="ts" module>
	/** Parts of the cards to look at one at a time; the first shows first. */
	export interface CardKinds {
		label: string;
		/** Choices as wide as their words, for long ones. */
		flexible?: boolean;
		choices: { value: string; label: string; has: (card: Card) => boolean }[];
	}

	/** Cards of another type, in a section of their own above the rest. */
	export interface CardsApart {
		items: CardItem[];
		label: string;
		/** What the rest are called. */
		restLabel: string;
	}
</script>

<script lang="ts">
	import { untrack } from 'svelte';
	import {
		Checkbox,
		CardSquareGrid,
		RadioButtons,
		applyGroupingSorting,
		type CardItem,
		type GroupingSortingSettings
	} from '@5argon/arkham-life-ui';
	import type { Card, CardCode } from '@5argon/arkham-kohaku';
	import { anyForm } from '$lib/campaign/utils/card-forms';
	import type { CountedDecks } from '$lib/campaign/decks/deck-views';
	import {
		DecksModal,
		DecksModalState,
		UsedShare,
		WidgetEmpty,
		cardDecksContent
	} from '$lib/components/profile/_primitives';
	import { profileStarts } from '$lib/components/profile/_framework/profile-starts';
	import * as m from '$lib/paraglide/messages.js';

	let {
		items,
		played,
		oneClass = false,
		byNumber = false,
		kinds,
		apart,
		decksRunning
	}: {
		items: CardItem[];
		/** How many of them a deck ever ran, those apart left out. */
		played: number;
		/** The page is about one class, so there is nothing to group by. */
		oneClass?: boolean;
		/** In card number order, for a series of one product. */
		byNumber?: boolean;
		kinds?: CardKinds;
		apart?: CardsApart;
		/** The decks behind a card's count. */
		decksRunning: (code: CardCode) => CountedDecks;
	} = $props();

	const modal = new DecksModalState();
	const openDecks = ({ card, iconCount }: CardItem) =>
		iconCount && modal.available
			? () => modal.open(cardDecksContent(card.code, decksRunning(card.code)))
			: null;

	let kind = $state(untrack(() => kinds?.choices[0].value));
	const shown = $derived.by(() => {
		const has = kinds?.choices.find((c) => c.value === kind)?.has;
		const list = has ? items.filter((i) => anyForm(has)(i.card)) : items;
		return byNumber ? [...list].sort((a, b) => a.card.code.localeCompare(b.card.code)) : list;
	});

	let groupBy = $state<'class' | 'product'>('class');
	// Upgraded cards are far harder to fill in than level 0 ones, so they can be set apart.
	const starts = profileStarts();
	/** What the checkbox was set to; null leaves it as it starts. */
	let splitPicked = $state<boolean | null>(null);
	const splitLevels = $derived(splitPicked ?? starts.splitLevels);
	const canSplit = $derived(
		shown.some((i) => !i.card.xp) && shown.some((i) => (i.card.xp ?? 0) > 0)
	);
	const lit = (list: CardItem[]) => list.filter((i) => (i.iconCount ?? 0) > 0).length;
	// The first section stays through a change of levels, so the cards that stay in it are kept.
	const levelSections = $derived(
		canSplit && splitLevels
			? [
					{ key: 'main', label: m.cards_usage_level_zero(), list: shown.filter((i) => !i.card.xp) },
					{
						key: 'upgraded',
						label: m.cards_usage_level_upgraded(),
						list: shown.filter((i) => (i.card.xp ?? 0) > 0)
					}
				]
			: [{ key: 'main', label: null, list: shown }]
	);
	const cardsApart = $derived(apart?.items ?? []);
	const sections = $derived(
		apart && cardsApart.length
			? [
					{ key: 'apart', label: apart.label, list: cardsApart },
					...levelSections
						.filter((s) => s.list.length)
						.map((s) => ({ ...s, label: s.label ?? apart.restLabel }))
				]
			: levelSections
	);
	/** Cards of one product or one class are not grouped. */
	const groupable = $derived(
		!oneClass && !byNumber && new Set(items.map((i) => i.card.product)).size > 1
	);
	const groupChoices = [
		{ value: 'class' as const, label: m.shared_usage_by_class() },
		{ value: 'product' as const, label: m.shared_usage_by_product() }
	];
	// One flowing grid with no group boxes: a thin bar parts the products, and the squares' colour the
	// classes. Level is left to its own checkbox, so the order is class or product first, then the
	// other, then card number.
	const settings = $derived.by((): GroupingSortingSettings => {
		// Already in order. The grid's own `position` puts a product's classes before its numbers.
		if (byNumber) return { grouping: [], sortingOrder: [] };
		return (groupable && groupBy === 'product') || oneClass
			? { grouping: ['set'], sortingOrder: ['class', 'position'] }
			: { grouping: [], sortingOrder: ['class', 'set', 'position'] };
	});
</script>

{#if items.length || cardsApart.length}
	<div class="mb-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
		{#if kinds || canSplit || groupable}
			<!-- Two radios of different heights line up at the top where each is a column. -->
			<div
				class="flex flex-wrap gap-x-4 gap-y-2 {kinds ? 'items-start sm:items-end' : 'items-end'}"
			>
				{#if kinds}
					<RadioButtons
						label={kinds.label}
						size={kinds.flexible ? 'flexible' : 'text'}
						choices={kinds.choices}
						bind:selectedValue={kind}
					/>
				{/if}
				{#if groupable}
					<RadioButtons
						label={m.shared_usage_group_by()}
						size="text"
						choices={groupChoices}
						bind:selectedValue={groupBy}
					/>
				{/if}
				{#if canSplit}
					<Checkbox
						small
						label={m.cards_usage_split_levels()}
						bind:checked={() => splitLevels, (on) => (splitPicked = on)}
					/>
				{/if}
			</div>
		{/if}
		<span class="sm:ml-auto"
			><UsedShare
				played={(kinds ? lit(shown) : played) + lit(cardsApart)}
				total={shown.length + cardsApart.length}
			/></span
		>
	</div>
	<div class="space-y-4">
		{#each sections as sec (sec.key)}
			<div>
				{#if sec.label}
					<p class="mb-1">
						<UsedShare label={sec.label} played={lit(sec.list)} total={sec.list.length} small />
					</p>
				{/if}
				<CardSquareGrid
					groups={applyGroupingSorting(sec.list, settings)}
					groupBars
					showIconCount
					cardAction={openDecks}
				/>
			</div>
		{/each}
	</div>
	<DecksModal {modal} />
{:else}
	<WidgetEmpty>{m.cards_none_owned()}</WidgetEmpty>
{/if}
