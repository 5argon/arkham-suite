<!--
@component
Flexible card display with multiple rendering modes and checklist functionality.
-->
<script lang="ts">
	import type {
		CardItem,
		GroupingSortingSettings,
		RecursivelyGroupedCardItem
	} from './card-item.js';
	import {
		applyGroupingSorting,
		areGroupingSortingSettingsEqual,
		noMoreGroup
	} from './card-item.js';
	import type { Card } from '@5argon/arkham-kohaku';
	import CardSquareGrid from './CardSquareGrid.svelte';
	import CardScanFullSmallGrid from './CardScanFullSmallGrid.svelte';
	import CardLineList from './CardLineList.svelte';
	import GroupingSortingModal from './GroupingSortingModal.svelte';
	import RadioButtons from '../form/RadioButtons.svelte';
	import Checkbox from '../form/Checkbox.svelte';
	import Button from '../button/Button.svelte';
	import { SvelteMap } from 'svelte/reactivity';
	import * as m from '../paraglide/messages.js';
	import { FaIconType } from '../icon/fa-icon-type.js';
	import FormRow from '../form/FormRow.svelte';
	import type { Snippet } from 'svelte';
	import { fly } from 'svelte/transition';

	interface Prop {
		cards: CardItem[];
		defaultSettings?: GroupingSortingSettings;
		/**
		 * Starting state for currentSettings. Falls back to defaultSettings when omitted.
		 * Use this to seed state from a URL or storage without changing the modal's Reset target.
		 */
		initialSettings?: GroupingSortingSettings;
		/**
		 * If true, hide the checklist mode checkbox
		 */
		hideChecklistMode?: boolean;
		/**
		 * If true, do not render quantity counters
		 */
		hideQuantity?: boolean;
		/**
		 * Default view mode ('icons' | 'scans' | 'list')
		 */
		defaultViewMode?: 'icons' | 'scans' | 'list';

		hideIconsView?: boolean;
		/** Hide the view-mode selector (with a fixed `defaultViewMode`, locks the display to one mode). */
		hideViewMode?: boolean;
		hideGroupingSorting?: boolean;
		/** Render each card's `iconCount` as a small badge in the icons and scans views. */
		showIconCount?: boolean;
		/**
		 * In the icons view, the groups flow on as one with a thin bar where each next one starts.
		 */
		groupBars?: boolean;
		/**
		 * Fired whenever the user applies new grouping/sorting from the modal.
		 * Use this to mirror state to the URL, storage, or analytics.
		 */
		onSettingsApply?: (settings: GroupingSortingSettings) => void;
		/**
		 * What clicking a card does instead of magnifying it, null for nothing, except in checklist mode.
		 */
		cardAction?: (item: CardItem) => (() => void) | null;
		/**
		 * Makes each card a link instead of magnifying it, except in checklist mode.
		 */
		cardHref?: (item: CardItem) => string;
		/**
		 * Marks each card link for a `CardLinkArea` around this, which shows the card and its text when it is
		 * pointed at, in place of the icons' own hover.
		 */
		cardLinks?: boolean;
		/**
		 * Shown with each card, in every view.
		 */
		cardFooter?: Snippet<[CardItem]>;
		/**
		 * Shown beside a card's magnified picture, such as its text.
		 */
		magnifiedAside?: Snippet<[Card]>;
	}

	const {
		cards,
		defaultSettings = { grouping: [], sortingOrder: [] },
		initialSettings,
		hideChecklistMode = false,
		hideQuantity = false,
		defaultViewMode = 'scans',
		hideIconsView = false,
		hideViewMode = false,
		hideGroupingSorting = false,
		showIconCount = false,
		groupBars = false,
		onSettingsApply,
		cardAction,
		cardHref,
		cardLinks = false,
		cardFooter,
		magnifiedAside
	}: Prop = $props();

	type DisplayMode = 'icons' | 'scans' | 'list';
	let displayMode = $derived<DisplayMode>('scans');
	let checklistMode = $state(false);
	let showGroupingSortingModal = $state(false);
	// svelte-ignore state_referenced_locally
	let currentSettings = $state<GroupingSortingSettings>({
		...(initialSettings ?? defaultSettings)
	});

	$effect(() => {
		displayMode = defaultViewMode;
	});

	let checklistState = new SvelteMap<string, number>();
	const rowKey = (item: CardItem) => item.id ?? item.card.code;
	let isChecklistInitialized = $state(false);

	const groupedCards = $derived(applyGroupingSorting(cards, currentSettings));

	const settingsDifferFromDefaults = $derived(
		!areGroupingSortingSettingsEqual(currentSettings, defaultSettings)
	);

	const displayGroups = $derived.by(() => {
		if (!checklistMode || !isChecklistInitialized) {
			return groupedCards;
		}
		function applyGreyedOut(group: RecursivelyGroupedCardItem): RecursivelyGroupedCardItem {
			const newItems = group.items.map((item) => {
				if (noMoreGroup(item)) {
					return {
						...item,
						greyedOutQuantity: checklistState.get(rowKey(item)) ?? 0
					};
				} else {
					return applyGreyedOut(item);
				}
			});

			return {
				...group,
				items: newItems as RecursivelyGroupedCardItem[] | CardItem[]
			};
		}

		return groupedCards.map(applyGreyedOut);
	});

	const viewModeChoices = $derived.by(() => {
		const allChoices = [
			{
				value: 'scans' as const,
				label: m.form_view_mode_scans(),
				icon: FaIconType.CardViewModeScans
			},
			{ value: 'list' as const, label: m.form_view_mode_list(), icon: FaIconType.CardViewModeList },
			{
				value: 'icons' as const,
				label: m.form_view_mode_icons(),
				icon: FaIconType.CardViewModeIcons
			}
		];
		return hideIconsView ? allChoices.filter((c) => c.value !== 'icons') : allChoices;
	});

	function handleIconsOrListClick(_card: Card, cardItem: CardItem) {
		if (!checklistMode) return;
		const key = rowKey(cardItem);
		const currentGreyed = checklistState.get(key) ?? 0;
		const quantity = cardItem.quantity;

		if (currentGreyed < quantity) {
			checklistState.set(key, quantity);
		} else {
			checklistState.set(key, 0);
		}
		checklistState = new SvelteMap(checklistState);
	}

	const handleAction = $derived(
		cardAction ? (_card: Card, item: CardItem) => cardAction(item)?.() : undefined
	);

	function handleChecklistModeChange() {
		checklistMode = !checklistMode;
		if (checklistMode && !isChecklistInitialized) {
			checklistState = new SvelteMap(cards.map((item) => [rowKey(item), 0]));
			isChecklistInitialized = true;
		}
	}

	function handleScansClick(_card: Card, cardItem: CardItem) {
		if (!checklistMode) return;
		const key = rowKey(cardItem);
		const currentGreyed = checklistState.get(key) ?? 0;
		const quantity = cardItem.quantity;

		if (currentGreyed >= quantity) {
			checklistState.set(key, 0);
		} else {
			checklistState.set(key, currentGreyed + 1);
		}
		checklistState = new SvelteMap(checklistState);
	}
</script>

<div class="space-y-4">
	{#if !hideViewMode || !hideGroupingSorting || !hideChecklistMode}
		<FormRow>
			{#if !hideViewMode}
				<div in:fly={{ y: -10, duration: 200 }}>
					<RadioButtons
						label={m.form_view_mode()}
						bind:selectedValue={displayMode}
						choices={viewModeChoices}
					/>
				</div>
			{/if}
			{#if !hideGroupingSorting}
				<div in:fly={{ y: -10, duration: 200, delay: 50 }}>
					<Button
						icon={FaIconType.GroupingSorting}
						label={settingsDifferFromDefaults
							? m.button_grouping_sorting() + ' *'
							: m.button_grouping_sorting()}
						onClick={() => (showGroupingSortingModal = true)}
					/>
				</div>
			{/if}
			{#if !hideChecklistMode}
				<div in:fly={{ y: -10, duration: 200, delay: 100 }}>
					<Checkbox
						label={m.form_checklist_mode()}
						checked={checklistMode}
						onChange={handleChecklistModeChange}
					/>
				</div>
			{/if}
		</FormRow>
	{/if}

	{#if displayMode === 'icons'}
		<div in:fly={{ x: -20, duration: 200 }}>
			<CardSquareGrid
				groups={displayGroups}
				{showIconCount}
				{groupBars}
				onClick={checklistMode ? handleIconsOrListClick : undefined}
				{cardAction}
				cardHref={checklistMode ? undefined : cardHref}
				{cardLinks}
				{cardFooter}
				{magnifiedAside}
			/>
		</div>
	{:else if displayMode === 'scans'}
		<div in:fly={{ x: -20, duration: 200 }}>
			<CardScanFullSmallGrid
				groups={displayGroups}
				onClick={checklistMode ? handleScansClick : handleAction}
				cardHref={checklistMode ? undefined : cardHref}
				{cardLinks}
				{cardFooter}
				{magnifiedAside}
				showCardName
				{hideQuantity}
				{showIconCount}
			/>
		</div>
	{:else if displayMode === 'list'}
		<div in:fly={{ x: -20, duration: 200 }}>
			<CardLineList
				groups={displayGroups}
				onClick={checklistMode ? handleIconsOrListClick : handleAction}
				cardHref={checklistMode ? undefined : cardHref}
				{cardLinks}
				{cardFooter}
				{magnifiedAside}
				{hideQuantity}
			/>
		</div>
	{/if}
</div>

<GroupingSortingModal
	isOpen={showGroupingSortingModal}
	settings={currentSettings}
	{defaultSettings}
	onClose={() => (showGroupingSortingModal = false)}
	onApply={(newSettings) => {
		currentSettings = newSettings;
		onSettingsApply?.(newSettings);
		showGroupingSortingModal = false;
	}}
/>
