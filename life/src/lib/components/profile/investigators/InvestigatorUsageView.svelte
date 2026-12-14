<!-- @component Every investigator there is to play, lit with the decks that ran them (or, to choose one, just their squares), by chapter and then by product or by class (always by class on a class or by-stat page), with the share played of each and of all; a parallel investigator can count apart, with its front and back decks. Each square hovers to the investigator's card line and links to their page. -->
<script lang="ts">
	import { Checkbox, RadioButtons } from '@5argon/arkham-life-ui';
	import { ArkhamIcon, ProductIcon } from '@5argon/arkham-icon';
	import { Product, type ArkhamInlineIcon, type CardCode } from '@5argon/arkham-kohaku';
	import type { CardBack } from '$lib/campaign/decks/deck-access';
	import { sharePercent, type UsageShare } from '$lib/campaign/decks/card-views';
	import {
		investigatorUsage,
		usageByClass,
		usageByProduct,
		type InvestigatorFilter,
		type UsageCounts,
		type UsageEntry
	} from '$lib/campaign/decks/investigator-views';
	import {
		chapterLabel,
		isSingleProduct,
		productGroupLabel
	} from '$lib/campaign/decks/product-groups';
	import { isCardTracked } from '$lib/campaign/utils/ownership';
	import { investigatorSlug } from '$lib/campaign/profile/profile-slugs';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import { profileStarts } from '$lib/components/profile/_framework/profile-starts';
	import {
		DecksModal,
		DecksModalState,
		HoverTip,
		CoverageBox,
		HoverTipState,
		InvestigatorSquare,
		SectionLabel,
		UsedShare,
		WidgetEmpty,
		classTone
	} from '$lib/components/profile/_primitives';
	import * as m from '$lib/paraglide/messages.js';
	import { investigatorName } from '$lib/campaign/decks/card-identity';
	import type { DeckHistoryEntry } from '$lib/profile/profile-types';

	let {
		trackedProducts,
		filter,
		takes = null,
		careers,
		decks = null,
		campaigns = true,
		onpick,
		chooser = false
	}: {
		trackedProducts: Product[] | null;
		/** Those of the page's class or stat, which are always by class; null for every investigator. */
		filter: InvestigatorFilter | null;
		/** Keeps an investigator who can take a card on the back each square stands for: the regular
		 *  back, or with parallels apart the parallel back on the parallel's square. One whose decks are
		 *  counted stays anyway. The grouping stays a choice (a card's page). */
		takes?: ((investigator: CardCode, back: CardBack) => boolean) | null;
		/** Each investigator's decks to count; on a card's page, those that ran it. */
		careers: readonly UsageCounts[];
		/** The decks behind the counts, newest first: given, a played square opens its decks (a
		 *  parallel square those on a parallel side), and no square links to the investigator's page. */
		decks?: DeckHistoryEntry[] | null;
		/** Whether the profile shows campaigns, for the decks' rows. */
		campaigns?: boolean;
		/** An investigator's link was clicked. */
		onpick?: () => void;
		/** Only to choose an investigator's page: no decks counted, no share played, nothing dimmed, and
		 *  parallels together since they have no page of their own. */
		chooser?: boolean;
	} = $props();

	const ctx = getProfileContext();

	const starts = profileStarts();
	let picked = $state<'product' | 'class'>(starts.investigatorsGroupBy);
	const groupBy = $derived(filter ? 'class' : picked);
	/** What the checkbox was set to; null leaves it as it starts. */
	let apartPicked = $state<boolean | null>(null);
	const parallelApart = $derived(!chooser && (apartPicked ?? starts.parallelApart));
	const groupChoices = [
		{ value: 'product' as const, label: m.shared_usage_by_product() },
		{ value: 'class' as const, label: m.shared_usage_by_class() }
	];

	const ownsParallels = $derived(isCardTracked(Product.ParallelInvestigators, trackedProducts));
	const entries = $derived(
		investigatorUsage(trackedProducts, filter, careers, ownsParallels && parallelApart).filter(
			(e) => !takes || e.decks > 0 || takes(e.canon, e.code === e.canon ? 'regular' : 'parallel')
		)
	);
	const chapters = $derived(groupBy === 'class' ? usageByClass(entries) : usageByProduct(entries));

	const groupLabel = (key: string): string =>
		groupBy === 'class' ? m.shared_class({ class: key }) : productGroupLabel(key);

	function badge(e: UsageEntry): string | number | null {
		if (!e.decks) return null;
		return e.sides ? m.investigators_usage_sides_badge(e.sides) : e.decks;
	}
	/** Under the card line: "Not played yet", or which number of a parallel badge is which side. */
	function usageLine(e: UsageEntry): string {
		if (!e.decks) return m.investigators_usage_unplayed();
		return e.sides ? m.investigators_versions_parallel_sides(e.sides) : '';
	}

	/** As a UsedShare shows it. */
	const share = (s: UsageShare) => ({
		...s,
		text: m.investigators_usage_share({ ...s, percent: sharePercent(s) })
	});
	const all = $derived.by((): UsageShare => {
		const groups = chapters.flatMap((ch) => ch.groups);
		return {
			played: groups.reduce((n, g) => n + g.played, 0),
			total: groups.reduce((n, g) => n + g.entries.length, 0)
		};
	});

	const tip = new HoverTipState();

	const modal = new DecksModalState();
	/** The decks a square counts: a parallel square's on a parallel side, and an original's without
	 *  them when its parallel has a square of its own. */
	function squareDecks(e: UsageEntry): DeckHistoryEntry[] {
		const own = (decks ?? []).filter((d) => d.investigator === e.canon);
		if (e.code !== e.canon) return own.filter((d) => d.parallel);
		const apart = entries.some((x) => x.canon === e.canon && x.code !== x.canon);
		return apart ? own.filter((d) => !d.parallel) : own;
	}
	function openDecks(e: UsageEntry) {
		const list = squareDecks(e);
		modal.open({
			title: investigatorName(e.code),
			summary: m.cards_single_decks_count({ count: list.length }),
			decks: {
				listed: list,
				hidden: Math.max(0, e.decks - list.length),
				campaigns,
				investigatorLinks: false
			}
		});
	}
	/** Squares open their decks rather than the investigator's page. */
	const opensDecks = $derived(decks !== null && !chooser && modal.available);
</script>

{#snippet squares(list: UsageEntry[])}
	<div class="{chooser ? '' : '-mb-1.5'} flex flex-wrap gap-1">
		{#each list as e (e.code)}
			<InvestigatorSquare
				code={e.code}
				href={decks !== null ? undefined : `${ctx.base}/investigators/${investigatorSlug(e.canon)}`}
				count={chooser ? undefined : badge(e)}
				dim={!chooser && e.decks === 0}
				detail={chooser ? undefined : usageLine(e)}
				{tip}
				onclick={opensDecks ? (e.decks > 0 ? () => openDecks(e) : undefined) : onpick}
			/>
		{/each}
	</div>
{/snippet}

<div class="@container space-y-4">
	<div class="flex flex-wrap items-end gap-x-4 gap-y-2">
		{#if !filter}
			<RadioButtons
				label={m.shared_usage_group_by()}
				size="text"
				choices={groupChoices}
				bind:selectedValue={picked}
			/>
		{/if}
		<!-- The Parallel Investigators icon says it, as on their portraits; hovering spells it out. -->
		{#if ownsParallels && !chooser}<span
				role="presentation"
				class="inline-flex"
				onmouseenter={(e) => tip.showText(m.investigators_usage_parallel_apart(), e)}
				onmouseleave={tip.hide}
			>
				<Checkbox
					small
					hideLabel
					label={m.investigators_usage_parallel_apart()}
					bind:checked={() => parallelApart, (on) => (apartPicked = on)}
				>
					{#snippet mark()}
						<span class="flex text-lg leading-none"
							><ProductIcon product={Product.ParallelInvestigators} /></span
						>
					{/snippet}
				</Checkbox>
			</span>{/if}
		{#if all.total && !chooser}
			<span class="sm:ml-auto"><UsedShare {...share(all)} frames /></span>
		{/if}
	</div>

	{#if chapters.length}
		{#each chapters as ch (ch.chapter)}
			<section>
				<SectionLabel>{chapterLabel(ch.chapter)}</SectionLabel>
				{#if groupBy === 'class'}
					<div class="space-y-3">
						{#each ch.groups as g (g.key)}
							<div class="flex flex-col gap-1.5 @xl:flex-row @xl:items-start @xl:gap-3">
								<div class="w-44 shrink-0 @xl:pt-2">
									{#snippet classLead()}
										<span class="{classTone(g.key).text} flex items-center gap-1 font-semibold">
											<span class="flex text-base"
												><ArkhamIcon icon={`[${g.key}]` as ArkhamInlineIcon} /></span
											>
											{groupLabel(g.key)}
										</span>
									{/snippet}
									{#if chooser}
										<span class="text-sm">{@render classLead()}</span>
									{:else}
										<UsedShare
											{...share({ played: g.played, total: g.entries.length })}
											small
											brief
											under
											lead={classLead}
										/>
									{/if}
								</div>
								{@render squares(g.entries)}
							</div>
						{/each}
					</div>
				{:else}
					<div class="grid grid-cols-1 gap-3 @2xl:grid-cols-2 @5xl:grid-cols-3">
						{#each ch.groups as g (g.key)}
							<!-- Every parallel investigator is one product, too many for a narrow box. -->
							<CoverageBox
								class="p-2.5 {g.key === Product.ParallelInvestigators ? 'col-span-full' : ''}"
							>
								<div class="mb-2">
									{#snippet productLead()}
										<span
											class="text-primary-800 dark:text-primary-100 flex items-center gap-1.5 font-semibold"
										>
											{#if isSingleProduct(g.key)}
												<span class="text-primary-600 dark:text-primary-300 shrink-0">
													<ProductIcon product={g.key as Product} />
												</span>
											{/if}
											<span class="min-w-0 truncate">{groupLabel(g.key)}</span>
										</span>
									{/snippet}
									{#if chooser}
										<span class="text-sm">{@render productLead()}</span>
									{:else}
										<UsedShare
											{...share({ played: g.played, total: g.entries.length })}
											small
											brief
											under
											lead={productLead}
											frames
										/>
									{/if}
								</div>
								{@render squares(g.entries)}
							</CoverageBox>
						{/each}
					</div>
				{/if}
			</section>
		{/each}
	{:else}
		<WidgetEmpty>{m.investigators_roster_empty()}</WidgetEmpty>
	{/if}
</div>

<HoverTip {tip} />
{#if decks !== null}<DecksModal {modal} />{/if}
