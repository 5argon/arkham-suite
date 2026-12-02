<!-- @component Every player card there is to play as a small square in its class colour, filled when a deck ran it and left hollow when none did: by chapter, then by product with a row per class inside, or by class with each product inside, optionally split into level 0 and levels 1–5 first. Squares can be sized by how many decks ran them, with a legend of the sizes. Each square hovers to its card line. -->
<script lang="ts">
	import { CardLine, Checkbox, HoverTooltip, RadioButtons } from '@5argon/arkham-life-ui';
	import { ArkhamIcon, ProductIcon } from '@5argon/arkham-icon';
	import type { ArkhamInlineIcon, CardCode, Product } from '@5argon/arkham-kohaku';
	import {
		MULTICLASS,
		cardUsageChapters,
		playerCardUsage,
		usageTier,
		usageTierCut,
		type CardUsageCell,
		type CardUsageSection,
		type LevelBand,
		type UsageTier
	} from '$lib/campaign/decks/card-views';
	import {
		chapterLabel,
		isDeckGroup,
		isSingleProduct,
		productGroupLabel
	} from '$lib/campaign/decks/product-groups';
	import { cardByCode } from '$lib/card-data';
	import {
		HoverTip,
		HoverTipState,
		PANEL,
		SectionLabel,
		WidgetEmpty,
		classTone
	} from '$lib/components/profile/_primitives';
	import type { CardStat } from '$lib/profile/profile-types';
	import * as m from '$lib/paraglide/messages.js';

	let {
		cardStats,
		ownedProducts,
		cls
	}: {
		cardStats: Record<CardCode, CardStat>;
		ownedProducts: Product[] | null;
		/** The page's class, or null for every card. */
		cls: string | null;
	} = $props();

	let groupBy = $state<'product' | 'class'>('product');
	// Upgraded cards are far harder to fill in than level 0 ones, so they can be set apart.
	let splitLevels = $state(false);
	let sizeByDecks = $state(false);
	const groupChoices = [
		{ value: 'product' as const, label: m.shared_usage_by_product() },
		{ value: 'class' as const, label: m.shared_usage_by_class() }
	];

	const cells = $derived(playerCardUsage(cardStats, ownedProducts, cls));
	// A class page has one class to show, so it always goes by product.
	const outer = $derived(cls ? 'product' : groupBy);
	const chapters = $derived(cardUsageChapters(cells, outer, splitLevels));
	const played = $derived(cells.filter((c) => c.decks > 0).length);
	const byCode = $derived(new Map(cells.map((c) => [c.code, c])));
	const cut = $derived(usageTierCut(cells));

	/** A smaller square inside the same space, so the grid doesn't move: padding shrinks the paint
	 *  while the whole space still hovers. */
	const TIER_SIZE: Record<UsageTier, string> = {
		1: 'bg-clip-content p-[3px]',
		2: 'bg-clip-content p-[1.5px]',
		3: ''
	};
	const sizeOf = (decks: number): string => (sizeByDecks ? TIER_SIZE[usageTier(decks, cut)] : '');
	const legend = $derived<{ tier: UsageTier; label: string }[]>([
		{ tier: 1, label: m.cards_decks({ count: 1 }) },
		{
			tier: 2,
			label:
				cut === 2 ? m.cards_decks({ count: 2 }) : m.cards_usage_tier_range({ from: 2, to: cut })
		},
		{ tier: 3, label: m.cards_usage_tier_over({ count: cut + 1 }) }
	]);

	/** Two or three class colours split across the square. */
	function splitFill(classes: string[]): string {
		const step = 100 / classes.length;
		const stops = classes.map((c, i) => `var(--color-${c}-500) ${i * step}% ${(i + 1) * step}%`);
		return `background-image: linear-gradient(135deg, ${stops.join(', ')})`;
	}

	const BAND_LABEL: Record<Exclude<LevelBand, 'all'>, () => string> = {
		zero: m.cards_usage_level_zero,
		upgraded: m.cards_usage_level_upgraded
	};

	const runLabel = (run: string): string =>
		run === MULTICLASS ? m.shared_usage_multiclass() : m.shared_class({ class: run });

	const tip = new HoverTipState();
	// One tooltip for every square: the square under the pointer decides what it shows.
	let hovered = $state<{ cell: CardUsageCell; el: HTMLElement } | null>(null);
	const hoveredCard = $derived(hovered ? cardByCode(hovered.cell.code) : undefined);
	function hover(e: PointerEvent) {
		const el = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-card]');
		const cell = el?.dataset.card ? byCode.get(el.dataset.card) : undefined;
		hovered = el && cell ? { cell, el } : null;
	}
</script>

{#snippet square(c: CardUsageCell)}
	{#if !c.decks}
		<span
			data-card={c.code}
			class="ring-primary-300 dark:ring-primary-700 block size-2.5 rounded-[2px] ring-1 ring-inset"
		></span>
	{:else if c.classes.length > 1}
		<span
			data-card={c.code}
			class="{sizeOf(c.decks)} block size-2.5 rounded-[2px]"
			style={splitFill(c.classes)}
		></span>
	{:else}
		<span
			data-card={c.code}
			class="{classTone(c.run).fill} {sizeOf(c.decks)} block size-2.5 rounded-[2px]"
		></span>
	{/if}
{/snippet}

{#snippet squares(list: CardUsageCell[])}
	{#each list as c (c.code)}
		{@render square(c)}
	{/each}
{/snippet}

{#snippet count(n: number, total: number)}
	<span class="text-primary-500 shrink-0 text-xs tabular-nums">{n}/{total}</span>
{/snippet}

<!-- A level band's name and count, over its squares; nothing when the levels aren't split. -->
{#snippet bandHeading(sec: CardUsageSection)}
	{#if sec.band !== 'all'}
		<p class="mb-0.5 flex items-center gap-1.5 text-xs">
			<span class="text-primary-700 dark:text-primary-200">{BAND_LABEL[sec.band]()}</span>
			{@render count(sec.played, sec.total)}
		</p>
	{/if}
{/snippet}

<div class="@container space-y-4">
	<div class="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
		<div class="flex flex-wrap items-end gap-x-4 gap-y-2">
			{#if !cls}
				<RadioButtons
					label={m.shared_usage_group_by()}
					size="text"
					choices={groupChoices}
					bind:selectedValue={groupBy}
				/>
			{/if}
			<Checkbox small label={m.cards_usage_split_levels()} bind:checked={splitLevels} />
			<div class="flex flex-wrap items-center gap-x-3 gap-y-1">
				<Checkbox small label={m.cards_usage_size_by_decks()} bind:checked={sizeByDecks} />
				{#if sizeByDecks}
					<span class="text-primary-600 dark:text-primary-300 flex flex-wrap gap-x-3 text-xs">
						{#each legend as l (l.tier)}
							<span class="inline-flex items-center gap-1">
								<span class="bg-primary-500 {TIER_SIZE[l.tier]} block size-2.5 rounded-[2px]"
								></span>
								{l.label}
							</span>
						{/each}
					</span>
				{/if}
			</div>
		</div>
		{#if cells.length}
			<p class="text-primary-600 dark:text-primary-300 text-sm tabular-nums">
				{m.cards_usage_played({ played, total: cells.length })}
			</p>
		{/if}
	</div>

	{#if chapters.length}
		<div
			role="presentation"
			class="space-y-4"
			onpointerover={hover}
			onpointerleave={() => (hovered = null)}
		>
			{#each chapters as ch (ch.chapter)}
				<section>
					<SectionLabel>{chapterLabel(ch.chapter)}</SectionLabel>
					{#if outer === 'class'}
						<div class="space-y-3">
							{#each ch.blocks as b (b.key)}
								<div class="flex flex-col gap-1.5 @xl:flex-row @xl:items-start @xl:gap-3">
									<p class="flex w-36 shrink-0 items-center gap-1.5 text-sm">
										<span class="{classTone(b.key).text} flex items-center gap-1 font-semibold">
											{#if b.key !== MULTICLASS}
												<span class="flex text-base"
													><ArkhamIcon icon={`[${b.key}]` as ArkhamInlineIcon} /></span
												>
											{/if}
											{runLabel(b.key)}
										</span>
										{@render count(b.played, b.total)}
									</p>
									<div class="min-w-0 flex-1 space-y-2">
										{#each b.sections as sec (sec.band)}
											<div>
												{@render bandHeading(sec)}
												<div class="flex flex-wrap items-center gap-x-3 gap-y-1.5">
													{#each sec.runs as r (r.key)}
														<span class="inline-flex flex-wrap items-center gap-0.5">
															{#if isSingleProduct(r.key)}
																<span
																	role="img"
																	aria-label={productGroupLabel(r.key)}
																	class="text-primary-500 dark:text-primary-400 mr-0.5 flex text-xs"
																	onmouseenter={(e) => tip.showText(productGroupLabel(r.key), e)}
																	onmouseleave={tip.hide}
																>
																	<ProductIcon product={r.key as Product} />
																</span>
															{:else}
																<span class="text-primary-500 dark:text-primary-400 mr-0.5 text-xs"
																	>{productGroupLabel(r.key)}</span
																>
															{/if}
															{@render squares(r.cells)}
														</span>
													{/each}
												</div>
											</div>
										{/each}
									</div>
								</div>
							{/each}
						</div>
					{:else}
						<!-- A group of decks takes a row: its five long runs, one per deck, fit side by
						     side. Dense flow lets the products after it fill the row before. -->
						<div class="grid grid-flow-row-dense gap-3 @xl:grid-cols-2 @3xl:grid-cols-3">
							{#each ch.blocks as b (b.key)}
								<div class="{PANEL} p-2.5 {isDeckGroup(b.key) ? 'col-span-full' : ''}">
									<p class="mb-2 flex items-center gap-1.5 text-sm">
										{#if isSingleProduct(b.key)}
											<span class="text-primary-600 dark:text-primary-300 shrink-0">
												<ProductIcon product={b.key as Product} />
											</span>
										{/if}
										<span
											class="text-primary-800 dark:text-primary-100 min-w-0 truncate font-semibold"
											>{productGroupLabel(b.key)}</span
										>
										{@render count(b.played, b.total)}
									</p>
									<!-- A run per class, unlabelled: the squares' colour names it. Short runs share a
									     line. -->
									<div class="space-y-2">
										{#each b.sections as sec (sec.band)}
											<div>
												{@render bandHeading(sec)}
												<div class="flex flex-wrap gap-x-2 gap-y-1">
													{#each sec.runs as r (r.key)}
														<span class="inline-flex max-w-full flex-wrap gap-0.5">
															{@render squares(r.cells)}
														</span>
													{/each}
												</div>
											</div>
										{/each}
									</div>
								</div>
							{/each}
						</div>
					{/if}
				</section>
			{/each}
		</div>
	{:else}
		<WidgetEmpty>{m.cards_usage_empty()}</WidgetEmpty>
	{/if}
</div>

<HoverTip {tip} />
<HoverTooltip visible={!!hoveredCard} referenceElement={hovered?.el}>
	{#if hovered && hoveredCard}
		<div class="py-1 text-xs text-neutral-900 dark:text-neutral-100">
			<CardLine card={hoveredCard} hideQuantity />
			{#if !hovered.cell.decks}
				<p class="mt-1 text-neutral-600 dark:text-neutral-300">{m.cards_usage_unplayed()}</p>
			{:else if sizeByDecks}
				<p class="mt-1 text-neutral-600 dark:text-neutral-300">
					{m.cards_usage_used_in({ count: hovered.cell.decks })}
				</p>
			{/if}
		</div>
	{/if}
</HoverTooltip>
