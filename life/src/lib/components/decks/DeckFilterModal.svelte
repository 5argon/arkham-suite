<!--
@component
Decks page filters: searchable pickers for investigators, cards used and campaigns, and checkbox
facets for class, whether the deck is in a campaign or a standalone, and that record's Draft Mode
(shown when the decks come from both). Which kind of deck to show is chosen on the page, not here. Selections stay drafts until Apply.
-->
<script module lang="ts">
	export const DECK_FACETS = ['inv', 'card', 'cls', 'src', 'camp', 'draft'] as const;
	export type DeckFacet = (typeof DECK_FACETS)[number];
</script>

<script lang="ts">
	import {
		Button,
		CardFormMultiple,
		FaIconType,
		Modal,
		SearchableDropdown,
		type SelectedCardEntry
	} from '@5argon/arkham-life-ui';
	import { campaignToProductMap, type Campaign, type Card } from '@5argon/arkham-kohaku';
	import { ProductIcon } from '@5argon/arkham-icon';
	import * as m from '$lib/paraglide/messages.js';
	import { cardByCode } from '$lib/card-data';
	import FacetCheckboxes from '$lib/components/archive/FacetCheckboxes.svelte';
	import { draftFilterOptions } from '$lib/components/archive/standalone-labels';
	import type { FilterDrafts } from '$lib/components/archive/list-url';
	import type { DeckFilterOptions, DeckSource } from '$lib/database/deck-list';

	interface Props {
		isOpen: boolean;
		options: DeckFilterOptions;
		drafts: FilterDrafts<DeckFacet>;
		onToggle: (facet: DeckFacet, value: string) => void;
		onSet: (facet: DeckFacet, values: string[]) => void;
		onClear: () => void;
		onApply: () => void;
		onClose: () => void;
	}
	let { isOpen, options, drafts, onToggle, onSet, onClear, onApply, onClose }: Props = $props();

	const SOURCE_LABEL: Partial<Record<DeckSource, () => string>> = {
		campaign: m.decks_page_source_campaign,
		standalone: m.decks_page_source_standalone
	};
	/** Where in the Campaign Archive; a detached deck is chosen with the kind on the page. */
	const archiveSources = $derived(options.sources.filter((src) => src !== 'detached'));

	const toCards = (codes: string[]) => codes.flatMap((code) => cardByCode(code) ?? []) as Card[];
	const investigatorCards = $derived(toCards(options.investigators));
	const playedCards = $derived(toCards(options.cards));
	const campaignName = $derived(new Map(options.campaigns.map((c) => [c.code, c.name])));
	const campaignProduct = (code: string) => campaignToProductMap[code as Campaign] ?? null;

	const entries = (facet: DeckFacet) =>
		[...drafts[facet]].map((code): SelectedCardEntry => ({ code }));
	const setEntries = (facet: DeckFacet, picked: SelectedCardEntry[]) =>
		onSet(
			facet,
			picked.map((e) => e.code)
		);
	const removeCampaign = (code: string) =>
		onSet(
			'camp',
			[...drafts.camp].filter((v) => v !== code)
		);
</script>

{#snippet productIcon(code: string)}
	{@const product = campaignProduct(code)}
	<span class="text-primary-600 dark:text-primary-400">
		{#if product != null}<ProductIcon {product} />{/if}
	</span>
{/snippet}

<Modal {isOpen} {onClose} title={m.decks_page_filter_title()} maxWidth="lg">
	<div class="flex flex-col gap-4 py-2">
		{#if investigatorCards.length}
			<section>
				<CardFormMultiple
					label={m.common_filter_investigators()}
					cards={investigatorCards}
					selectedEntries={entries('inv')}
					onEntriesChange={(picked) => setEntries('inv', picked)}
					allowDuplicates={false}
				/>
			</section>
		{/if}

		{#if playedCards.length}
			<section>
				<CardFormMultiple
					label={m.decks_page_filter_cards()}
					cards={playedCards}
					selectedEntries={entries('card')}
					onEntriesChange={(picked) => setEntries('card', picked)}
					allowDuplicates={false}
				/>
			</section>
		{/if}

		{#if options.campaigns.length}
			<section>
				<SearchableDropdown
					label={m.archive_filter_campaigns()}
					items={options.campaigns}
					searchKeys={['name']}
					filter={(c) => !drafts.camp.has(c.code)}
					onSelect={(c) => onSet('camp', [...drafts.camp, c.code])}
					fuzzyThreshold={0.3}
				>
					{#snippet renderItem(item)}
						{@render productIcon(item.code)}
						<span class="text-primary-900 dark:text-primary-100">{item.name}</span>
					{/snippet}
					{#snippet selectedItems()}
						<div class="mt-2 space-y-1" class:hidden={drafts.camp.size === 0}>
							{#each [...drafts.camp] as code (code)}
								<div
									class="hover:bg-primary-100 dark:hover:bg-primary-800 flex items-center gap-2 rounded p-1.5"
								>
									<Button
										label={m.common_clear()}
										onClick={() => removeCampaign(code)}
										hideLabel
										icon={FaIconType.Delete}
									/>
									{@render productIcon(code)}
									<span class="text-primary-900 dark:text-primary-100"
										>{campaignName.get(code) ?? code}</span
									>
								</div>
							{/each}
						</div>
					{/snippet}
				</SearchableDropdown>
			</section>
		{/if}

		{#if options.classes.length > 1}
			<FacetCheckboxes
				title={m.decks_page_filter_classes()}
				options={options.classes.map((cls) => ({
					value: cls,
					label: m.shared_class({ class: cls })
				}))}
				selected={drafts.cls}
				onToggle={(v) => onToggle('cls', v)}
			/>
		{/if}
		{#if archiveSources.length > 1}
			<FacetCheckboxes
				title={m.decks_page_filter_source()}
				options={archiveSources.map((src) => ({ value: src, label: SOURCE_LABEL[src]!() }))}
				selected={drafts.src}
				onToggle={(v) => onToggle('src', v)}
			/>
		{/if}
		{#if options.draftModes.length > 1}
			<FacetCheckboxes
				title={m.archive_draft()}
				options={draftFilterOptions(options.draftModes)}
				selected={drafts.draft}
				onToggle={(v) => onToggle('draft', v)}
			/>
		{/if}
	</div>

	{#snippet footer()}
		<div class="flex justify-between gap-2">
			<Button label={m.common_filter_clear()} icon={FaIconType.Clear} onClick={onClear} />
			<Button label={m.common_filter_apply()} highlighted onClick={onApply} />
		</div>
	{/snippet}
</Modal>
