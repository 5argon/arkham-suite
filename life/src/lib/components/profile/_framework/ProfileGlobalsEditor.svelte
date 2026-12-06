<!-- @component The account-wide profile settings on /settings, one tab at a time: what the profile shows, campaigns, player cards and owned products. Each change goes to `onChange` as the full settings JSON. -->
<script lang="ts" module>
	export type SettingsTab = 'profile' | 'campaigns' | 'cards' | 'products';
</script>

<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import {
		Checkbox,
		GraphicButton,
		InnerHeading,
		SectionSeparator,
		TextButton
	} from '@5argon/arkham-life-ui';
	import { ProductIcon } from '@5argon/arkham-icon';
	import { awardStars } from '$lib/campaign/decks/card-views';
	import { difficultyLabel } from '$lib/campaign/utils/difficulty';
	import { isReleased } from '$lib/campaign/utils/ownership';
	import { u as stringUtils } from '@5argon/arkham-string';
	import {
		productChapterOneCampaignExpansions,
		productChapterOneInvestigatorExpansions,
		productChapterTwoCampaignExpansions,
		productChapterTwoInvestigatorExpansions,
		productCoreSetsChapterOne,
		productCoreSetsChapterTwo,
		productDeckbuildingExpansions,
		productInvestigatorDeck,
		productInvestigatorStarterDeck,
		productOther,
		productReturnTo,
		productStandaloneChapterOne,
		productChapterTwoScenarioPacks,
		color,
		Product
	} from '@5argon/arkham-kohaku';
	import {
		ALL_TIERS,
		ALL_CAMPAIGN_GROUPS,
		COVERAGE_AWARDS,
		readCoverageIndicators,
		type CampaignGroup,
		type CoverageAward,
		type DifficultyTier,
		type ProfileSettings
	} from '$lib/campaign/profile/profile-settings';
	import { untrack } from 'svelte';

	let {
		initialSettings,
		tab,
		onChange
	}: {
		initialSettings: ProfileSettings;
		/** The tab whose settings show. */
		tab: SettingsTab;
		/** Every change, as the full settings with the global switches replaced, in JSON. */
		onChange: (json: string) => void;
	} = $props();

	interface ProductGroup {
		label: string;
		products: Product[];
	}
	/** Products by chapter, then by kind; a kind with nothing out yet is left out. Parallel investigators
	 *  and promos are Chapter One's. */
	const PRODUCT_CHAPTERS: { title: string; groups: ProductGroup[] }[] = [
		{
			title: m.framework_product_chapter_one(),
			groups: [
				{ label: m.framework_product_group_core(), products: productCoreSetsChapterOne },
				{
					label: m.framework_product_group_campaign(),
					products: productChapterOneCampaignExpansions
				},
				{
					label: m.framework_product_group_investigator(),
					products: productChapterOneInvestigatorExpansions
				},
				{ label: m.framework_product_group_return_to(), products: productReturnTo },
				{
					label: m.framework_product_group_starter_decks(),
					products: productInvestigatorStarterDeck
				},
				{ label: m.framework_product_group_standalone(), products: productStandaloneChapterOne },
				{ label: m.framework_product_group_other(), products: productOther }
			]
		},
		{
			title: m.framework_product_chapter_two(),
			groups: [
				{ label: m.framework_product_group_core_one(), products: productCoreSetsChapterTwo },
				{
					label: m.framework_product_group_campaign(),
					products: productChapterTwoCampaignExpansions
				},
				{
					label: m.framework_product_group_investigator(),
					products: productChapterTwoInvestigatorExpansions
				},
				{
					label: m.framework_product_group_deckbuilding(),
					products: productDeckbuildingExpansions
				},
				{ label: m.framework_product_group_decks(), products: productInvestigatorDeck },
				{ label: m.framework_product_group_standalone(), products: productChapterTwoScenarioPacks }
			]
		}
	].map((chapter) => ({ ...chapter, groups: chapter.groups.filter((g) => g.products.length) }));
	const PRODUCT_GROUPS: ProductGroup[] = PRODUCT_CHAPTERS.flatMap((c) => c.groups);
	const ALL_PRODUCTS: Product[] = PRODUCT_GROUPS.flatMap((g) => g.products);

	const CAMPAIGN_GROUP_LABELS: Record<CampaignGroup, string> = {
		chapterOne: m.framework_campaign_group_chapter_one(),
		chapterOneReturnTo: m.framework_campaign_group_chapter_one_return_to(),
		chapterTwo: m.framework_campaign_group_chapter_two()
	};

	let trackedTiers = $state<Set<DifficultyTier>>(
		untrack(() => new Set(initialSettings.trackedTiers))
	);
	let trackedCampaignGroups = $state<Set<CampaignGroup>>(
		untrack(() => new Set(initialSettings.trackedCampaignGroups))
	);
	let hideExpert = $state(untrack(() => initialSettings.hideUntrackedDifficultyAchievements));
	let hideArchivesByDefault = $state(
		untrack(() => initialSettings.defaultArchiveDisplayInProfile === 'hidden')
	);
	let owned = $state<Set<Product>>(
		untrack(
			() =>
				new Set<Product>(initialSettings.ownedProducts ?? ALL_PRODUCTS.filter((p) => isReleased(p)))
		)
	);
	let logOnly = $state(untrack(() => initialSettings.logOnly ?? false));
	let showCampaigns = $state(untrack(() => !initialSettings.hideCampaigns));
	let showPlayerCards = $state(untrack(() => !initialSettings.hidePlayerCards));
	let showCountedDecks = $state(untrack(() => !initialSettings.hideCountedDecks));
	let stripCampaignNames = $state(untrack(() => initialSettings.stripCampaignNames ?? false));
	let stripDeckNames = $state(untrack(() => initialSettings.stripDeckNames ?? false));
	let stripDates = $state(untrack(() => initialSettings.stripDates ?? false));
	let stripPrivateToo = $state(untrack(() => initialSettings.stripPrivateToo ?? false));
	let coverageAwards = $state<Set<CoverageAward>>(
		untrack(() => new Set(initialSettings.coverageAwards))
	);
	let indicators = $state(
		untrack(() => readCoverageIndicators(initialSettings.coverageIndicators))
	);
	let splitLevels = $state(untrack(() => initialSettings.splitLevels ?? false));
	let parallelApart = $state(untrack(() => initialSettings.parallelApart ?? false));
	let chapterOneCardsOnly = $state(untrack(() => initialSettings.chapterOneCardsOnly ?? false));
	let chapterTwoCardsOnly = $state(untrack(() => initialSettings.chapterTwoCardsOnly ?? false));
	let taboo = $state(untrack(() => initialSettings.taboo ?? true));
	let combineReturnTo = $state(untrack(() => initialSettings.combineReturnTo ?? false));
	let alwaysDefaultLayouts = $state(untrack(() => initialSettings.alwaysDefaultLayouts ?? false));

	function toggleTier(t: DifficultyTier) {
		const next = new Set(trackedTiers);
		if (next.has(t)) next.delete(t);
		else next.add(t);
		trackedTiers = next;
		changed();
	}
	function toggleCampaignGroup(g: CampaignGroup) {
		const next = new Set(trackedCampaignGroups);
		if (next.has(g)) next.delete(g);
		else next.add(g);
		trackedCampaignGroups = next;
		changed();
	}
	function toggleAward(a: CoverageAward) {
		const next = new Set(coverageAwards);
		if (next.has(a)) next.delete(a);
		else next.add(a);
		coverageAwards = next;
		changed();
	}
	function toggleOwned(p: Product) {
		const next = new Set(owned);
		if (next.has(p)) next.delete(p);
		else next.add(p);
		owned = next;
		changed();
	}
	function setGroup(products: Product[], on: boolean) {
		const next = new Set(owned);
		for (const p of products) {
			if (on) next.add(p);
			else next.delete(p);
		}
		owned = next;
		changed();
	}
	function productLabel(p: Product): string {
		return stringUtils.productName(p, true);
	}
	function productAccent(p: Product): string {
		return color.getColor(color.productToColors(p), 950, false);
	}

	function changed() {
		onChange(payload());
	}

	function payload(): string {
		// Owning everything doesn't take in what isn't out yet.
		const ownAll = ALL_PRODUCTS.every((p) => owned.has(p) === isReleased(p));
		const next: ProfileSettings = {
			...initialSettings,
			ownedProducts: ownAll ? null : [...owned],
			trackedTiers: ALL_TIERS.filter((t) => trackedTiers.has(t)),
			trackedCampaignGroups: ALL_CAMPAIGN_GROUPS.filter((g) => trackedCampaignGroups.has(g)),
			hideUntrackedDifficultyAchievements: hideExpert,
			defaultArchiveDisplayInProfile: hideArchivesByDefault ? 'hidden' : 'visible',
			logOnly,
			hideCampaigns: !showCampaigns,
			hidePlayerCards: !showPlayerCards,
			hideCountedDecks: !showCountedDecks,
			splitLevels,
			parallelApart,
			chapterOneCardsOnly,
			chapterTwoCardsOnly,
			taboo,
			stripCampaignNames,
			stripDeckNames,
			stripDates,
			stripPrivateToo,
			coverageAwards: COVERAGE_AWARDS.filter((a) => coverageAwards.has(a)),
			coverageIndicators: { ...indicators },
			combineReturnTo,
			alwaysDefaultLayouts
		};
		return JSON.stringify(next);
	}
</script>

<div class="flex flex-col gap-6">
	{#if tab === 'profile'}
		<section>
			<SectionSeparator title={m.framework_globals_shows_title()} />
			<p class="text-primary-500 mb-2 text-sm">{m.framework_globals_shows_description()}</p>
			<div class="flex flex-col items-start gap-2">
				<Checkbox
					small
					label={m.framework_globals_shows_campaigns()}
					bind:checked={showCampaigns}
					onChange={changed}
				/>
				<Checkbox
					small
					label={m.framework_globals_shows_player_cards()}
					bind:checked={showPlayerCards}
					onChange={changed}
				/>
				<Checkbox
					small
					label={m.framework_globals_shows_counted_decks()}
					bind:checked={showCountedDecks}
					onChange={changed}
				/>
			</div>
		</section>

		<section>
			<SectionSeparator title={m.framework_globals_log_only_title()} />
			<p class="text-primary-500 mb-2 text-sm">{m.framework_globals_log_only_description()}</p>
			<Checkbox
				small
				label={m.framework_globals_log_only_toggle()}
				bind:checked={logOnly}
				onChange={changed}
			/>
		</section>

		<section>
			<SectionSeparator title={m.framework_globals_names_title()} />
			<p class="text-primary-500 mb-2 text-sm">{m.framework_globals_names_description()}</p>
			<div class="flex flex-col items-start gap-2">
				<Checkbox
					small
					label={m.framework_globals_strip_campaign_names()}
					bind:checked={stripCampaignNames}
					onChange={changed}
				/>
				<Checkbox
					small
					label={m.framework_globals_strip_deck_names()}
					bind:checked={stripDeckNames}
					onChange={changed}
				/>
				<Checkbox
					small
					label={m.framework_globals_strip_dates()}
					bind:checked={stripDates}
					onChange={changed}
				/>
				{#if stripCampaignNames || stripDeckNames || stripDates}
					<Checkbox
						small
						label={m.framework_globals_strip_private_too()}
						bind:checked={stripPrivateToo}
						onChange={changed}
					/>
				{/if}
			</div>
		</section>

		<section>
			<SectionSeparator title={m.framework_globals_layouts_title()} />
			<p class="text-primary-500 mb-2 text-sm">{m.framework_globals_layouts_description()}</p>
			<Checkbox
				small
				label={m.framework_globals_always_default_layouts()}
				bind:checked={alwaysDefaultLayouts}
				onChange={changed}
			/>
		</section>
	{:else if tab === 'campaigns'}
		<section>
			<SectionSeparator title={m.framework_globals_tiers_title()} />
			<p class="text-primary-500 mb-2 text-sm">{m.framework_globals_tiers_description()}</p>
			<div class="flex flex-wrap gap-x-4 gap-y-2">
				{#each ALL_TIERS as t (t)}
					<Checkbox
						small
						label={difficultyLabel(t)}
						checked={trackedTiers.has(t)}
						onChange={() => toggleTier(t)}
					/>
				{/each}
			</div>
			<div class="mt-3">
				<Checkbox
					small
					label={m.framework_globals_hide_untracked_difficulty()}
					bind:checked={hideExpert}
					onChange={changed}
				/>
			</div>
		</section>

		<section>
			<SectionSeparator title={m.framework_globals_campaign_groups_title()} />
			<p class="text-primary-500 mb-2 text-sm">
				{m.framework_globals_campaign_groups_description()}
			</p>
			<div class="flex flex-col items-start gap-2">
				{#each ALL_CAMPAIGN_GROUPS as g (g)}
					<Checkbox
						small
						label={CAMPAIGN_GROUP_LABELS[g]}
						checked={trackedCampaignGroups.has(g)}
						onChange={() => toggleCampaignGroup(g)}
					/>
				{/each}
			</div>
		</section>

		<section>
			<SectionSeparator title={m.framework_globals_return_to_title()} />
			<p class="text-primary-500 mb-2 text-sm">{m.framework_globals_return_to_description()}</p>
			<Checkbox
				small
				label={m.framework_globals_combine_return_to_toggle()}
				bind:checked={combineReturnTo}
				onChange={changed}
			/>
		</section>

		<section>
			<SectionSeparator title={m.framework_globals_archive_title()} />
			<p class="text-primary-500 mb-2 text-sm">
				{m.framework_globals_archive_description_1()}
				<strong>{m.framework_globals_archive_display_in_profile()}</strong>
				{m.framework_globals_archive_description_2()}
				<em>{m.framework_globals_archive_default()}</em>
				{m.framework_globals_archive_description_3()}
			</p>
			<Checkbox
				small
				label={m.framework_globals_archive_hide_default()}
				bind:checked={hideArchivesByDefault}
				onChange={changed}
			/>
		</section>
	{:else if tab === 'cards'}
		<section>
			<SectionSeparator title={m.framework_globals_taboo_title()} />
			<p class="text-primary-500 mb-2 text-sm">{m.framework_globals_taboo_description()}</p>
			<Checkbox
				small
				label={m.framework_globals_taboo_toggle()}
				bind:checked={taboo}
				onChange={changed}
			/>
		</section>

		<section>
			<SectionSeparator title={m.framework_globals_chapters_title()} />
			<p class="text-primary-500 mb-2 text-sm">{m.framework_globals_chapters_description()}</p>
			<div class="flex flex-col items-start gap-2">
				<Checkbox
					small
					label={m.framework_globals_chapter_one_cards_only()}
					bind:checked={chapterOneCardsOnly}
					onChange={changed}
				/>
				<Checkbox
					small
					label={m.framework_globals_chapter_two_cards_only()}
					bind:checked={chapterTwoCardsOnly}
					onChange={changed}
				/>
			</div>
		</section>

		<section>
			<SectionSeparator title={m.framework_globals_checkboxes_title()} />
			<p class="text-primary-500 mb-2 text-sm">{m.framework_globals_checkboxes_description()}</p>
			<div class="flex flex-col items-start gap-2">
				<Checkbox
					small
					label={m.cards_usage_split_levels()}
					bind:checked={splitLevels}
					onChange={changed}
				/>
				{#if owned.has(Product.ParallelInvestigators)}
					<Checkbox
						small
						label={m.investigators_usage_parallel_apart()}
						bind:checked={parallelApart}
						onChange={changed}
					/>
				{/if}
			</div>
		</section>

		<section>
			<SectionSeparator title={m.framework_globals_awards_title()} />
			<p class="text-primary-500 mb-2 text-sm">{m.framework_globals_awards_description()}</p>
			<div class="flex flex-wrap gap-x-4 gap-y-2">
				{#each COVERAGE_AWARDS as a (a)}
					<Checkbox
						small
						label={m.framework_globals_award({ percent: a, stars: awardStars(a) })}
						checked={coverageAwards.has(a)}
						onChange={() => toggleAward(a)}
					/>
				{/each}
			</div>
			<p class="text-primary-500 mt-3 mb-2 text-sm">{m.framework_globals_awards_show()}</p>
			<div class="flex flex-wrap gap-x-4 gap-y-2">
				<Checkbox
					small
					label={m.framework_globals_awards_stars()}
					bind:checked={indicators.stars}
					onChange={changed}
				/>
				<Checkbox
					small
					label={m.framework_globals_awards_bar()}
					bind:checked={indicators.bar}
					onChange={changed}
				/>
				<Checkbox
					small
					label={m.framework_globals_awards_border()}
					bind:checked={indicators.border}
					onChange={changed}
				/>
				<Checkbox
					small
					label={m.framework_globals_awards_text()}
					bind:checked={indicators.text}
					onChange={changed}
				/>
			</div>
		</section>
	{:else}
		<p class="text-primary-500 text-sm">{m.framework_globals_owned_description()}</p>
		{#each PRODUCT_CHAPTERS as chapter (chapter.title)}
			{@const chapterProducts = chapter.groups.flatMap((g) => g.products)}
			{@const chapterOwned = chapterProducts.filter((p) => owned.has(p)).length}
			{@const chapterAllOn = chapterOwned === chapterProducts.length}
			<div class="flex flex-wrap items-baseline gap-x-2">
				<InnerHeading title={chapter.title} />
				<span class="text-primary-500 text-sm">{chapterOwned} / {chapterProducts.length}</span>
				<TextButton
					size="xs"
					label={chapterAllOn ? m.framework_clear_all() : m.framework_select_all()}
					onClick={() => setGroup(chapterProducts, !chapterAllOn)}
				/>
			</div>
			{#each chapter.groups as group (group.label)}
				{@const ownedCount = group.products.filter((p) => owned.has(p)).length}
				{@const allOn = ownedCount === group.products.length}
				<section>
					<SectionSeparator title={group.label}>
						<span class="text-primary-500 ml-1 text-sm">{ownedCount} / {group.products.length}</span
						>
						<span class="ml-2 align-middle">
							<TextButton
								size="xs"
								label={allOn ? m.framework_clear_all() : m.framework_select_all()}
								onClick={() => setGroup(group.products, !allOn)}
							/>
						</span>
					</SectionSeparator>
					<div class="product-tiles mt-2">
						{#each group.products as p (p)}
							<GraphicButton
								small
								fill
								text={productLabel(p)}
								graphic={`/image/product/${p}.webp`}
								accentColor={productAccent(p)}
								active={owned.has(p)}
								onClick={() => toggleOwned(p)}
							>
								<ProductIcon product={p} />
							</GraphicButton>
						{/each}
					</div>
				</section>
			{/each}
		{/each}
	{/if}
</div>

<style>
	/* Two columns on a phone, as many as fit from 220px up on wider screens. */
	.product-tiles {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.25rem;
	}

	@media (min-width: 640px) {
		.product-tiles {
			grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
		}
	}
</style>
