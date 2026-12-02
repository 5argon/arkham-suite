<!-- @component Every investigator there is to play, lit with the decks that ran them, by chapter and then by product or by class; a parallel investigator can count apart, with its front and back decks. Each square hovers to the investigator's card line and links to their page. -->
<script lang="ts">
	import { Checkbox, RadioButtons } from '@5argon/arkham-life-ui';
	import { ArkhamIcon, ProductIcon } from '@5argon/arkham-icon';
	import { Product, type ArkhamInlineIcon } from '@5argon/arkham-kohaku';
	import {
		investigatorUsage,
		usageByClass,
		usageByProduct,
		type UsageEntry
	} from '$lib/campaign/decks/investigator-views';
	import {
		chapterLabel,
		isSingleProduct,
		productGroupLabel
	} from '$lib/campaign/decks/product-groups';
	import { investigatorSlug } from '$lib/campaign/profile/profile-slugs';
	import { getProfileContext } from '$lib/components/profile/_framework/profile-context';
	import {
		HoverTip,
		HoverTipState,
		InvestigatorSquare,
		PANEL,
		SectionLabel,
		WidgetEmpty,
		classTone
	} from '$lib/components/profile/_primitives';
	import type { InvestigatorCareer } from '$lib/profile/profile-types';
	import * as m from '$lib/paraglide/messages.js';

	let {
		ownedProducts,
		cls,
		careers
	}: {
		ownedProducts: Product[] | null;
		/** The page's class, or null for every investigator. */
		cls: string | null;
		careers: InvestigatorCareer[];
	} = $props();

	const ctx = getProfileContext();

	let groupBy = $state<'product' | 'class'>('product');
	let parallelApart = $state(false);
	const groupChoices = [
		{ value: 'product' as const, label: m.shared_usage_by_product() },
		{ value: 'class' as const, label: m.shared_usage_by_class() }
	];

	const entries = $derived(investigatorUsage(ownedProducts, cls, careers, parallelApart));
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

	const tip = new HoverTipState();
</script>

{#snippet squares(list: UsageEntry[])}
	<div class="-mb-1.5 flex flex-wrap gap-1">
		{#each list as e (e.code)}
			<InvestigatorSquare
				code={e.code}
				href="{ctx.base}/investigators/{investigatorSlug(e.canon)}"
				count={badge(e)}
				dim={e.decks === 0}
				detail={usageLine(e)}
				{tip}
			/>
		{/each}
	</div>
{/snippet}

{#snippet count(played: number, total: number)}
	<span class="text-primary-500 text-xs tabular-nums">{played}/{total}</span>
{/snippet}

<div class="@container space-y-4">
	<div class="flex flex-wrap items-end gap-x-4 gap-y-2">
		<RadioButtons
			label={m.shared_usage_group_by()}
			size="text"
			choices={groupChoices}
			bind:selectedValue={groupBy}
		/>
		<Checkbox small label={m.investigators_usage_parallel_apart()} bind:checked={parallelApart} />
	</div>

	{#if chapters.length}
		{#each chapters as ch (ch.chapter)}
			<section>
				<SectionLabel>{chapterLabel(ch.chapter)}</SectionLabel>
				{#if groupBy === 'class'}
					<div class="space-y-3">
						{#each ch.groups as g (g.key)}
							<div class="flex flex-col gap-1.5 @xl:flex-row @xl:items-start @xl:gap-3">
								<p class="flex w-32 shrink-0 items-center gap-1.5 text-sm @xl:pt-2.5">
									<span class="{classTone(g.key).text} flex items-center gap-1 font-semibold">
										<span class="flex text-base"
											><ArkhamIcon icon={`[${g.key}]` as ArkhamInlineIcon} /></span
										>
										{groupLabel(g.key)}
									</span>
									{@render count(g.played, g.entries.length)}
								</p>
								{@render squares(g.entries)}
							</div>
						{/each}
					</div>
				{:else}
					<div class="grid gap-3 @2xl:grid-cols-2 @5xl:grid-cols-3">
						{#each ch.groups as g (g.key)}
							<!-- Every parallel investigator is one product, too many for a narrow box. -->
							<div
								class="{PANEL} p-2.5 {g.key === Product.ParallelInvestigators
									? 'col-span-full'
									: ''}"
							>
								<p class="mb-2 flex items-center gap-1.5 text-sm">
									{#if isSingleProduct(g.key)}
										<span class="text-primary-600 dark:text-primary-300 shrink-0">
											<ProductIcon product={g.key as Product} />
										</span>
									{/if}
									<span
										class="text-primary-800 dark:text-primary-100 min-w-0 truncate font-semibold"
										>{groupLabel(g.key)}</span
									>
									{@render count(g.played, g.entries.length)}
								</p>
								{@render squares(g.entries)}
							</div>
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
