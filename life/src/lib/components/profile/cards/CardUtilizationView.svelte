<!-- @component A set of cards as a lit icon grid, with the share ever used: every owned card matching a filter, or one core set. They flow in class order or in product order, and level 0 can be set apart from levels 1–5 when they have both. With `kinds`, a choice narrows them to one kind; `apart` adds cards of another type above them. Clicking a lit card opens its decks. With `scanRows`, they show as full scans in class order while they fit in that many rows at the width they have, so a new product, more products owned or a narrower screen bring the icons back. -->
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
		type GroupingSortingSettings,
		type RecursivelyGroupedCardItem
	} from '@5argon/arkham-life-ui';
	import type { Card, CardCode } from '@5argon/arkham-kohaku';
	import { anyForm } from '$lib/campaign/utils/card-forms';
	import type { CountedDecks } from '$lib/campaign/decks/deck-views';
	import {
		CardDeckCount,
		CardScanWall,
		DecksModal,
		DecksModalState,
		UsedShare,
		WidgetEmpty,
		cardDecksContent
	} from '$lib/components/profile/_primitives';
	import { profileStarts } from '$lib/components/profile/_framework/profile-starts';
	import {
		profileAwards,
		profileCoverageIndicators
	} from '$lib/components/profile/_framework/profile-awards';
	import { coverageRing } from '$lib/components/profile/_primitives/coverage-frame.svelte';
	import * as m from '$lib/paraglide/messages.js';

	let {
		items,
		played,
		oneClass = false,
		byNumber = false,
		kinds,
		apart,
		scanRows,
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
		/** Full scans, nothing to group or split, while they fit in this many rows. */
		scanRows?: number;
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

	// CardScanWall's 120 px scans 8 px apart. Below 4 a row it lists them as card rows, counted as 4.
	let boxWidth = $state<number>();
	const scansPerRow = $derived(
		boxWidth === undefined ? 4 : Math.max(4, Math.floor((boxWidth + 8) / (120 + 8)))
	);
	const scans = $derived(
		scanRows !== undefined && !apart && shown.length > 0 && shown.length <= scanRows * scansPerRow
	);
	/** As many to a row as keep the rows even: 12 over two rows is 6 and 6. */
	const scanCols = $derived(Math.ceil(shown.length / Math.ceil(shown.length / scansPerRow)));

	// Upgraded cards are far harder to fill in than level 0 ones, so they can be set apart.
	const starts = profileStarts();
	// A player card showcase: a closer view of fewer cards, starting as the profile's settings say.
	let groupBy = $state<'class' | 'product'>(starts.showcaseGroupBy);
	/** What the checkbox was set to; null leaves it as it starts. */
	let splitPicked = $state<boolean | null>(null);
	const splitLevels = $derived(splitPicked ?? starts.showcaseSplitLevels);
	const canSplit = $derived(
		!scans && shown.some((i) => !i.card.xp) && shown.some((i) => (i.card.xp ?? 0) > 0)
	);
	const lit = (list: CardItem[]) => list.filter((i) => (i.iconCount ?? 0) > 0).length;

	const awardOf = profileAwards();
	const indicators = profileCoverageIndicators();
	/** A set-apart level's box takes the award of that level's line above it. */
	const sectionRing = (list: CardItem[]) =>
		coverageRing(awardOf({ played: lit(list), total: list.length }), indicators().border);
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
		!scans && !oneClass && !byNumber && new Set(items.map((i) => i.card.product)).size > 1
	);
	const groupChoices = [
		{ value: 'product' as const, label: m.shared_usage_by_product() },
		{ value: 'class' as const, label: m.shared_usage_by_class() }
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
	const flat = (groups: RecursivelyGroupedCardItem[]): CardItem[] =>
		groups.flatMap((g) =>
			g.items.flatMap((i) => ('card' in i ? [i] : flat([i as RecursivelyGroupedCardItem])))
		);
	const scanTiles = $derived(
		scans
			? flat(applyGroupingSorting(shown, settings)).map((i) => ({
					card: i.card,
					count: i.iconCount ?? 0
				}))
			: []
	);
</script>

{#if items.length || cardsApart.length}
	<div
		class="mb-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-2"
		bind:clientWidth={boxWidth}
	>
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
				frames
			/></span
		>
	</div>
	{#if scans}
		<CardScanWall items={scanTiles} cols={scanCols} dimUnused>
			{#snippet badge(t)}
				<span class="mt-1 text-xs">
					{#if t.count}
						<CardDeckCount code={t.card.code} text="{t.count}×" {modal} {decksRunning} />
					{:else}
						<span class="text-primary-400 font-semibold tabular-nums">{t.count}×</span>
					{/if}
				</span>
			{/snippet}
		</CardScanWall>
	{:else}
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
						boxClass={sec.label ? sectionRing(sec.list) : ''}
					/>
				</div>
			{/each}
		</div>
	{/if}
	<DecksModal {modal} />
{:else}
	<WidgetEmpty>{m.cards_none_owned()}</WidgetEmpty>
{/if}
