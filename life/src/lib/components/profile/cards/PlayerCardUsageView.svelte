<!-- @component Every player card there is to play as a small square in its class colour, filled when a deck ran it and left hollow when none did: by chapter, then by product with a row per class inside, or by class with each product inside, optionally split into level 0 and levels 1–5 first. Squares can show how many decks ran them, a cross for one, half filled for a few and full for more, with a legend. Each square hovers to its card line, and a filled one opens its decks. -->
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
	import type { CountedDecks } from '$lib/campaign/decks/deck-views';
	import { cardByCode } from '$lib/card-data';
	import {
		CoverageBox,
		DecksModal,
		DecksModalState,
		HoverTip,
		HoverTipState,
		SectionLabel,
		UsedShare,
		WidgetEmpty,
		cardDecksContent,
		classTone
	} from '$lib/components/profile/_primitives';
	import type { CardStat } from '$lib/profile/profile-types';
	import { profileStarts } from '$lib/components/profile/_framework/profile-starts';
	import * as m from '$lib/paraglide/messages.js';

	let {
		cardStats,
		trackedProducts,
		cls,
		usable = null,
		decksRunning
	}: {
		cardStats: Record<CardCode, CardStat>;
		trackedProducts: Product[] | null;
		/** The page's class, or null for every card. */
		cls: string | null;
		/** On an investigator's page, the cards they can build with. */
		usable?: ReadonlySet<CardCode> | null;
		/** The decks behind a card's count. */
		decksRunning: (code: CardCode) => CountedDecks;
	} = $props();

	// Upgraded cards are far harder to fill in than level 0 ones, so they can be set apart.
	const starts = profileStarts();
	let groupBy = $state<'product' | 'class'>(starts.cardsGroupBy);
	/** What the checkbox was set to; null leaves it as it starts. */
	let splitPicked = $state<boolean | null>(null);
	const splitLevels = $derived(splitPicked ?? starts.splitLevels);
	let sizeByDecks = $state(false);
	const groupChoices = [
		{ value: 'product' as const, label: m.shared_usage_by_product() },
		{ value: 'class' as const, label: m.shared_usage_by_class() }
	];

	const cells = $derived(playerCardUsage(cardStats, trackedProducts, cls, usable));
	// A class page has one class to show, so it always goes by product.
	const outer = $derived(cls ? 'product' : groupBy);
	const canSplit = $derived(cells.some((c) => !c.level) && cells.some((c) => c.level > 0));
	const split = $derived(canSplit && splitLevels);
	const chapters = $derived(cardUsageChapters(cells, outer, split));
	const share = (list: CardUsageCell[]) => ({
		played: list.filter((c) => c.decks > 0).length,
		total: list.length
	});
	/** The whole, then its level bands when they are split. */
	const bandShares = $derived(
		split
			? [
					{ band: 'zero' as const, ...share(cells.filter((c) => !c.level)) },
					{ band: 'upgraded' as const, ...share(cells.filter((c) => c.level > 0)) }
				].filter((b) => b.total)
			: []
	);
	const byCode = $derived(new Map(cells.map((c) => [c.code, c])));
	const cut = $derived(usageTierCut(cells));

	/** Whole pixels, and whole pixel gaps between, so every square rounds alike. */
	const SQUARE = 'block size-[11px] rounded-[2px]';
	/** The frame colour, for the empty half of a half-filled square. */
	const FRAME = '[--frame:var(--color-primary-200)] dark:[--frame:var(--color-primary-700)]';
	/** A small cross in the middle of the square, its lines about 1.5px. */
	const CROSS =
		'linear-gradient(45deg, transparent 40%, #000 40% 60%, transparent 60%), linear-gradient(-45deg, transparent 40%, #000 40% 60%, transparent 60%)';
	const CROSS_PLACE = '6px 6px';
	const EMPTY_TOP = 'linear-gradient(to bottom, var(--frame) 50%, transparent 50%)';
	/** How a square shows its tier in the same space, so the grid doesn't move: one deck is a cross cut
	 *  out of its colour, a few fill its lower half, more fill it all. `colours` is a multi-class card's
	 *  gradient, which the square's own colour class can't give. */
	function tierStyle(tier: UsageTier, colours?: string): string | undefined {
		const look = [tier === 2 ? EMPTY_TOP : '', colours ? colours : ''].filter(Boolean);
		const style = look.length ? [`background-image: ${look.join(', ')}`] : [];
		if (tier === 1)
			for (const prefix of ['', '-webkit-'])
				style.push(
					`${prefix}mask-image: ${CROSS}`,
					`${prefix}mask-size: ${CROSS_PLACE}`,
					`${prefix}mask-position: center`,
					`${prefix}mask-repeat: no-repeat`
				);
		return style.length ? style.join('; ') : undefined;
	}
	const tierOf = (decks: number): UsageTier => (sizeByDecks ? usageTier(decks, cut) : 3);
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
		return `linear-gradient(135deg, ${stops.join(', ')})`;
	}

	const BAND_LABEL: Record<Exclude<LevelBand, 'all'>, () => string> = {
		zero: m.cards_usage_level_zero,
		upgraded: m.cards_usage_level_upgraded
	};

	const runLabel = (run: string): string =>
		run === MULTICLASS ? m.shared_usage_multiclass() : m.shared_class({ class: run });

	const tip = new HoverTipState();
	const modal = new DecksModalState();
	// One tooltip for every square: the square under the pointer decides what it shows.
	let hovered = $state<{ cell: CardUsageCell; el: HTMLElement } | null>(null);
	const hoveredCard = $derived(hovered ? cardByCode(hovered.cell.code) : undefined);
	function hover(e: PointerEvent) {
		const el = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-card]');
		const cell = el?.dataset.card ? byCode.get(el.dataset.card) : undefined;
		hovered = el && cell ? { cell, el } : null;
	}
	// One click handler too: a filled square is a button, so a key press arrives as its click.
	function openDecks(e: MouseEvent) {
		const el = (e.target as HTMLElement | null)?.closest<HTMLElement>('button[data-card]');
		const code = el?.dataset.card;
		if (!code) return;
		hovered = null;
		modal.open(cardDecksContent(code, decksRunning(code)));
	}
</script>

{#snippet square(c: CardUsageCell)}
	{#if !c.decks}
		<span
			data-card={c.code}
			class="ring-primary-300 dark:ring-primary-700 {SQUARE} ring-1 ring-inset"
		></span>
	{:else}
		{@const fill = `${c.classes.length > 1 ? '' : classTone(c.run).fill} ${FRAME} ${SQUARE}`}
		{@const style = tierStyle(
			tierOf(c.decks),
			c.classes.length > 1 ? splitFill(c.classes) : undefined
		)}
		{#if modal.available}
			<button
				type="button"
				data-card={c.code}
				aria-haspopup="dialog"
				aria-label={cardByCode(c.code)?.name}
				class="{fill} cursor-pointer"
				{style}
			></button>
		{:else}
			<span data-card={c.code} class={fill} {style}></span>
		{/if}
	{/if}
{/snippet}

{#snippet squares(list: CardUsageCell[])}
	{#each list as c (c.code)}
		{@render square(c)}
	{/each}
{/snippet}

<!-- A level band's name and share, over its squares; nothing when the levels aren't split. -->
{#snippet bandHeading(sec: CardUsageSection)}
	{#if sec.band !== 'all'}
		<p class="mb-0.5">
			<UsedShare label={BAND_LABEL[sec.band]()} played={sec.played} total={sec.total} small />
		</p>
	{/if}
{/snippet}

<div class="@container space-y-4">
	<div class="space-y-3">
		<div class="flex flex-wrap items-end gap-x-4 gap-y-2">
			{#if !cls}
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
			<div class="flex flex-wrap items-center gap-x-3 gap-y-1">
				<Checkbox small label={m.cards_usage_size_by_decks()} bind:checked={sizeByDecks} />
				{#if sizeByDecks}
					<span class="text-primary-600 dark:text-primary-300 flex flex-wrap gap-x-3 text-xs">
						{#each legend as l (l.tier)}
							<span class="inline-flex items-center gap-1">
								<span class="bg-primary-500 {FRAME} {SQUARE}" style={tierStyle(l.tier)}></span>
								{l.label}
							</span>
						{/each}
					</span>
				{/if}
			</div>
		</div>
		{#if cells.length}
			<div class="flex flex-wrap items-center gap-x-6 gap-y-1">
				<UsedShare {...share(cells)} frames />
				{#each bandShares as b (b.band)}
					<UsedShare label={BAND_LABEL[b.band]()} played={b.played} total={b.total} small />
				{/each}
			</div>
		{/if}
	</div>

	{#if chapters.length}
		<div
			role="presentation"
			class="space-y-4"
			onclick={openDecks}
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
									<div class="shrink-0 @xl:w-44">
										<UsedShare played={b.played} total={b.total} small brief under>
											{#snippet lead()}
												<span class="{classTone(b.key).text} flex items-center gap-1 font-semibold">
													{#if b.key !== MULTICLASS}
														<span class="flex text-base"
															><ArkhamIcon icon={`[${b.key}]` as ArkhamInlineIcon} /></span
														>
													{/if}
													{runLabel(b.key)}
												</span>
											{/snippet}
										</UsedShare>
									</div>
									<div class="min-w-0 flex-1 space-y-2">
										{#each b.sections as sec (sec.band)}
											<div>
												{@render bandHeading(sec)}
												<div class="flex flex-wrap items-center gap-x-3 gap-y-1.5">
													{#each sec.runs as r (r.key)}
														<span class="inline-flex flex-wrap items-center gap-[2px]">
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
								<CoverageBox class="p-2.5 {isDeckGroup(b.key) ? 'col-span-full' : ''}">
									<div class="mb-2">
										<UsedShare played={b.played} total={b.total} small brief under frames>
											{#snippet lead()}
												<span
													class="text-primary-800 dark:text-primary-100 flex items-center gap-1.5 font-semibold"
												>
													{#if isSingleProduct(b.key)}
														<span class="text-primary-600 dark:text-primary-300 shrink-0">
															<ProductIcon product={b.key as Product} />
														</span>
													{/if}
													<span class="min-w-0 truncate">{productGroupLabel(b.key)}</span>
												</span>
											{/snippet}
										</UsedShare>
									</div>
									<!-- A run per class, unlabelled: the squares' colour names it. Short runs share a
									     line. -->
									<div class="space-y-2">
										{#each b.sections as sec (sec.band)}
											<div>
												{@render bandHeading(sec)}
												<div class="flex flex-wrap gap-x-2 gap-y-1">
													{#each sec.runs as r (r.key)}
														<span class="inline-flex max-w-full flex-wrap gap-[2px]">
															{@render squares(r.cells)}
														</span>
													{/each}
												</div>
											</div>
										{/each}
									</div>
								</CoverageBox>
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
<DecksModal {modal} />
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
