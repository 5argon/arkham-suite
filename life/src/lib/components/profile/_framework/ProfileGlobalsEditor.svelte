<!-- @component The account-wide profile settings on /settings, one tab at a time: what the profile shows, campaigns, player cards and tracked products. Each change goes to `onChange` as the full settings JSON. -->
<script lang="ts" module>
	export type SettingsTab = 'profile' | 'campaigns' | 'cards' | 'products';
</script>

<script lang="ts">
	import * as m from '$lib/paraglide/messages.js';
	import { playerCardsOnly, widgetEditing } from '$lib/features';
	import {
		Button,
		Checkbox,
		GraphicButton,
		InnerHeading,
		RadioButtons,
		SectionSeparator,
		TextButton
	} from '@5argon/arkham-life-ui';
	import { ProductIcon } from '@5argon/arkham-icon';
	import { awardStars } from '$lib/campaign/decks/card-views';
	import { difficultyLabel } from '$lib/campaign/utils/difficulty';
	import { u as stringUtils } from '@5argon/arkham-string';
	import {
		productChapterOneCampaignExpansions,
		productChapterOneInvestigatorExpansions,
		productChapterTwoCampaignExpansions,
		productChapterTwoInvestigatorExpansions,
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
		ALL_DIFFICULTIES,
		DATE_DETAILS,
		COVERAGE_AWARDS,
		type CoverageAward,
		type CoverageIndicators,
		type DateDetail,
		type Difficulty,
		type ProfileSettings
	} from '$lib/campaign/profile/profile-settings';
	import { untrack } from 'svelte';
	import { cardByCode } from '$lib/card-data';
	import LogSheetSizeModal from '$lib/components/settings/LogSheetSizeModal.svelte';
	import SettingPreview from '$lib/components/settings/SettingPreview.svelte';
	import { databaseStore } from '$lib/database/database.svelte';
	import { logSheetSizes, type LogSheetSize } from '$lib/database/log-sheet-size';
	import SettingPreviews from '$lib/components/settings/SettingPreviews.svelte';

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
				// The old Core Set has no box of its own: it goes with the Revised one.
				{ label: m.framework_product_group_core_one(), products: [Product.RevisedCoreSet] },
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

	let trackedDifficulties = $state<Set<Difficulty>>(
		untrack(() => new Set(initialSettings.trackedDifficulties))
	);
	let playerCounts = $state<Set<number>>(untrack(() => new Set(initialSettings.playerCounts)));
	let showStandalones = $state(untrack(() => initialSettings.showStandalones));
	let separateStandaloneMode = $state(untrack(() => initialSettings.separateStandaloneMode));
	let trackChallenges = $state(untrack(() => initialSettings.trackChallenges));
	let separateSolo = $state(untrack(() => initialSettings.separateSolo));
	let excludeSoloFromMain = $state(untrack(() => initialSettings.excludeSoloFromMain));
	let separateTrueSolo = $state(untrack(() => initialSettings.separateTrueSolo));
	let showAchievements = $state(untrack(() => initialSettings.showAchievements));
	let hideExpert = $state(untrack(() => initialSettings.hideUntrackedDifficultyAchievements));
	let trackLineInTheSand = $state(untrack(() => initialSettings.trackLineInTheSand));
	let trackExpertise = $state(untrack(() => initialSettings.trackExpertise));
	let showTrauma = $state(untrack(() => initialSettings.showTrauma));
	let showLogSheets = $state(untrack(() => initialSettings.showLogSheets));
	/** Each profile's log sheet size, worked out when asked for; null while the list is closed. */
	let sheetSizes = $state<LogSheetSize[] | null>(null);
	function showSheetSizes() {
		if (databaseStore.doc) sheetSizes = logSheetSizes(databaseStore.doc);
	}
	let killedAndInsanePhotos = $state(untrack(() => initialSettings.killedAndInsanePhotos));
	let showScenarioOutcomes = $state(untrack(() => initialSettings.showScenarioOutcomes));
	let showCampaignOutcomes = $state(untrack(() => initialSettings.showCampaignOutcomes));
	/** A product not out yet shows ticked: it is tracked from its release unless unticked. */
	let tracked = $state<Set<Product>>(
		untrack(
			() =>
				new Set<Product>(ALL_PRODUCTS.filter((p) => !initialSettings.untrackedProducts.includes(p)))
		)
	);
	let logOnly = $state(untrack(() => initialSettings.logOnly));
	let showCampaigns = $state(untrack(() => initialSettings.showCampaigns));
	let showPlayerCards = $state(untrack(() => initialSettings.showPlayerCards));
	let showCountedDecks = $state(untrack(() => initialSettings.showCountedDecks));
	let showCountedPlays = $state(untrack(() => initialSettings.showCountedPlays));
	let stripCampaignNames = $state(untrack(() => initialSettings.stripCampaignNames));
	let stripDeckNames = $state(untrack(() => initialSettings.stripDeckNames));
	let dateDetail = $state<DateDetail>(untrack(() => initialSettings.dateDetail));
	const DATE_CHOICES: { value: DateDetail; label: string }[] = [
		{ value: 'day', label: m.settings_dates_day() },
		{ value: 'month', label: m.settings_dates_month() },
		{ value: 'year', label: m.settings_dates_year() },
		{ value: 'none', label: m.settings_dates_none() }
	];
	let stripInPrivate = $state(untrack(() => initialSettings.stripInPrivate));
	let coverageAwards = $state<Set<CoverageAward>>(
		untrack(() => new Set(initialSettings.coverageAwards))
	);
	let indicators = $state(untrack(() => ({ ...initialSettings.coverageIndicators })));
	let splitLevels = $state(untrack(() => initialSettings.checkboxes.splitLevels));
	let parallelApart = $state(untrack(() => initialSettings.checkboxes.parallelApart));
	let chapterOneCardsOnly = $state(untrack(() => initialSettings.chapterOneCardsOnly));
	let chapterTwoCardsOnly = $state(untrack(() => initialSettings.chapterTwoCardsOnly));
	let countLatestTaboo = $state(untrack(() => initialSettings.countLatestTaboo));
	let combineReturnTo = $state(untrack(() => initialSettings.combineReturnTo));
	let alwaysDefaultLayouts = $state(untrack(() => initialSettings.alwaysDefaultLayouts));

	/* Screenshots of a sample profile (static/image/settings), one per combination of a section's
	 * options. */
	const shot = (name: string) => `/image/settings/${name}.webp`;
	const bit = (on: boolean) => (on ? 1 : 0);
	const onOff = (on: boolean) => (on ? 'on' : 'off');
	const BOTH = [false, true];

	const SHOWS_SHOTS = BOTH.flatMap((c) => BOTH.map((p) => shot(`shows-c${bit(c)}p${bit(p)}`)));
	const COUNTED_SHOTS = BOTH.map((on) => shot(`counted-decks-${onOff(on)}`));
	const COUNTED_PLAYS_SHOTS = BOTH.map((on) => shot(`counted-plays-${onOff(on)}`));
	const LOG_ONLY_SHOTS = BOTH.map((on) => shot(`logonly-${onOff(on)}`));
	const LOG_SHEET_SHOTS = BOTH.map((on) => shot(`log-sheets-${onOff(on)}`));
	const KILLED_SHOTS = BOTH.map((on) => shot(`killed-insane-${onOff(on)}`));
	/** `d0` keeps the whole date and `d1` none of it, `dm` its month and `dy` its year. */
	const DATE_SHOT: Record<DateDetail, string> = { day: '0', none: '1', month: 'm', year: 'y' };
	const namesShot = (where: 'cal' | 'deck', names: boolean, dates: DateDetail) =>
		shot(`names-${where}-n${bit(names)}d${DATE_SHOT[dates]}`);
	const NAMES_SHOTS = (where: 'cal' | 'deck') =>
		BOTH.flatMap((n) => DATE_DETAILS.map((d) => namesShot(where, n, d)));
	/** No tier ticked counts every tier, as all four do. */
	const tiersShot = (tiers: readonly Difficulty[]) =>
		shot(`tiers-${(tiers.length ? tiers : ALL_DIFFICULTIES).join('-')}`);
	const TIER_SHOTS = Array.from({ length: 15 }, (_, i) =>
		tiersShot(ALL_DIFFICULTIES.filter((_, t) => (i + 1) & (1 << t)))
	);
	/** Campaign Overview with Return-to plays apart, then combined. */
	const returnToShot = (combine: boolean) => shot(`return-to-${combine ? 'combined' : 'apart'}`);
	const RETURN_TO_SHOTS = BOTH.map(returnToShot);
	/** The Standalones link on the profile's home page, and the reward a standalone earns. */
	const STANDALONE_SHOTS = BOTH.map((on) => shot(`standalones-${onOff(on)}`));
	const SOLO_SHOTS = BOTH.map((on) => shot(`solo-${onOff(on)}`));
	const TRUE_SOLO_SHOTS = BOTH.map((on) => shot(`true-solo-${onOff(on)}`));
	const standalonesPageShot = (separate: boolean, challenges: boolean) =>
		shot(`standalones-page-s${bit(separate)}c${bit(challenges)}`);
	const STANDALONES_PAGE_SHOTS = BOTH.flatMap((s) => BOTH.map((c) => standalonesPageShot(s, c)));
	/** The foot of the Investigators page, with and without Trauma and Death and Insanity. */
	const TRAUMA_SHOTS = BOTH.map((on) => shot(`trauma-${onOff(on)}`));
	/** One investigator's page (Calvin Wright), with and without the same two widgets. */
	const TRAUMA_INVESTIGATOR_SHOTS = BOTH.map((on) => shot(`trauma-inv-${onOff(on)}`));
	/** A campaign page's widgets with their achievements, then with none. */
	const ACHIEVEMENT_SHOTS = BOTH.map((on) => shot(`achievements-${onOff(on)}`));
	/** A scenario widget with Succeed and Failed, then with plays in their place. */
	const SCENARIO_OUTCOME_SHOTS = BOTH.map((on) => shot(`scenario-outcomes-${onOff(on)}`));
	/** Campaign Overview and the Calendar with ending faces, then with ending numbers. */
	const CAMPAIGN_OUTCOME_SHOTS = BOTH.map((on) => shot(`campaign-outcomes-${onOff(on)}`));
	/** The taboo list adds bless and curse to some cards (Winchester, Wither). */
	const TABOO_SHOTS = BOTH.map((on) => shot(`taboo-bc-${onOff(on)}`));
	const CHAPTER_SHOTS = (chapter: 1 | 2) => BOTH.map((on) => shot(`ch${chapter}-${onOff(on)}`));
	const SPLIT_SHOTS = BOTH.map((on) => shot(`split-${onOff(on)}`));
	const PARALLEL_SHOTS = BOTH.map((on) => shot(`parallel-${onOff(on)}`));
	/** Coverage awards on the Player Cards page (levels split) and the Investigators page: the awards
	 *  given shown with stars only, then how every award shows. */
	const STARS_ONLY: CoverageIndicators = { stars: true, bar: false, border: false, text: false };
	const coverageShot = (
		where: 'cards' | 'inv',
		awards: ReadonlySet<CoverageAward>,
		i: CoverageIndicators
	) =>
		shot(
			`coverage-${where}-a${COVERAGE_AWARDS.reduce((mask, a, b) => (awards.has(a) ? mask | (1 << b) : mask), 0)}-s${bit(i.stars)}b${bit(i.bar)}r${bit(i.border)}t${bit(i.text)}`
		);
	const ALL_AWARDS = new Set(COVERAGE_AWARDS);
	const AWARD_SHOTS = (where: 'cards' | 'inv') =>
		Array.from({ length: 8 }, (_, a) =>
			coverageShot(where, new Set(COVERAGE_AWARDS.filter((_, b) => a & (1 << b))), STARS_ONLY)
		);
	const INDICATOR_SHOTS = (where: 'cards' | 'inv') =>
		Array.from({ length: 16 }, (_, i) =>
			coverageShot(where, ALL_AWARDS, {
				stars: !!(i & 1),
				bar: !!(i & 2),
				border: !!(i & 4),
				text: !!(i & 8)
			})
		);
	/** The investigators whose pages the chapter screenshots are of. */
	const pageOf = (code: string) => m.settings_preview_page({ name: cardByCode(code)?.name ?? '' });

	function toggleTier(t: Difficulty) {
		const next = new Set(trackedDifficulties);
		if (next.has(t)) next.delete(t);
		else next.add(t);
		trackedDifficulties = next;
		changed();
	}
	function togglePlayerCount(n: number) {
		const next = new Set(playerCounts);
		if (next.has(n)) next.delete(n);
		else next.add(n);
		playerCounts = next;
		changed();
	}
	function toggleAward(a: CoverageAward) {
		const next = new Set(coverageAwards);
		if (next.has(a)) next.delete(a);
		else next.add(a);
		coverageAwards = next;
		changed();
	}
	function toggleTracked(p: Product) {
		const next = new Set(tracked);
		if (next.has(p)) next.delete(p);
		else next.add(p);
		tracked = next;
		changed();
	}
	function setGroup(products: Product[], on: boolean) {
		const next = new Set(tracked);
		for (const p of products) {
			if (on) next.add(p);
			else next.delete(p);
		}
		tracked = next;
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
		const next: ProfileSettings = {
			...initialSettings,
			untrackedProducts: ALL_PRODUCTS.filter((p) => !tracked.has(p)),
			trackedDifficulties: ALL_DIFFICULTIES.filter((t) => trackedDifficulties.has(t)),
			playerCounts: [1, 2, 3, 4].filter((n) => playerCounts.has(n)),
			showStandalones,
			separateStandaloneMode,
			trackChallenges,
			separateSolo,
			excludeSoloFromMain,
			separateTrueSolo,
			showAchievements,
			hideUntrackedDifficultyAchievements: hideExpert,
			trackLineInTheSand,
			trackExpertise,
			showTrauma,
			showLogSheets,
			killedAndInsanePhotos,
			showScenarioOutcomes,
			showCampaignOutcomes,
			logOnly,
			showCampaigns,
			showPlayerCards,
			showCountedDecks,
			showCountedPlays,
			checkboxes: { splitLevels, parallelApart },
			chapterOneCardsOnly,
			chapterTwoCardsOnly,
			countLatestTaboo,
			stripCampaignNames,
			stripDeckNames,
			dateDetail,
			stripInPrivate,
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
		{#if !playerCardsOnly}
			<section>
				<SectionSeparator title={m.settings_shows_title()} />
				<p class="text-primary-500 mb-2 text-sm">{m.settings_shows_description()}</p>
				<SettingPreviews>
					<SettingPreview
						src={shot(`shows-c${bit(showCampaigns)}p${bit(showPlayerCards)}`)}
						variants={SHOWS_SHOTS}
					/>
				</SettingPreviews>
				<div class="flex flex-col items-start gap-2">
					<Checkbox
						small
						label={m.settings_shows_campaigns()}
						bind:checked={showCampaigns}
						onChange={changed}
					/>
					<Checkbox
						small
						label={m.settings_shows_player_cards()}
						bind:checked={showPlayerCards}
						onChange={changed}
					/>
				</div>
			</section>
		{/if}

		<section>
			<SectionSeparator title={m.settings_counted_title()} />
			<!-- A player-cards-only build has no campaigns behind its counts. -->
			<p class="text-primary-500 mb-2 text-sm">
				{playerCardsOnly
					? m.settings_counted_description_player_cards()
					: m.settings_counted_description()}
			</p>
			<SettingPreviews>
				<SettingPreview
					src={shot(`counted-decks-${onOff(showCountedDecks)}`)}
					variants={COUNTED_SHOTS}
					caption={m.settings_shows_counted_decks()}
				/>
				{#if !playerCardsOnly}
					<SettingPreview
						src={shot(`counted-plays-${onOff(showCountedPlays)}`)}
						variants={COUNTED_PLAYS_SHOTS}
						caption={m.settings_shows_counted_plays()}
					/>
				{/if}
			</SettingPreviews>
			<div class="flex flex-col items-start gap-2">
				<Checkbox
					small
					label={m.settings_shows_counted_decks()}
					bind:checked={showCountedDecks}
					onChange={changed}
				/>
				{#if !playerCardsOnly}
					<Checkbox
						small
						label={m.settings_shows_counted_plays()}
						bind:checked={showCountedPlays}
						onChange={changed}
					/>
				{/if}
			</div>
		</section>

		{#if !playerCardsOnly}
			<section>
				<SectionSeparator title={m.settings_log_only_title()} />
				<p class="text-primary-500 mb-2 text-sm">{m.settings_log_only_description()}</p>
				<SettingPreviews>
					<SettingPreview src={shot(`logonly-${onOff(logOnly)}`)} variants={LOG_ONLY_SHOTS} />
				</SettingPreviews>
				<Checkbox
					small
					label={m.settings_log_only_toggle()}
					bind:checked={logOnly}
					onChange={changed}
				/>
			</section>
		{/if}

		<section>
			<SectionSeparator title={m.settings_solo_title()} />
			<p class="text-primary-500 mb-2 text-sm">{m.settings_solo_description()}</p>
			<SettingPreviews>
				<SettingPreview src={shot(`solo-${onOff(separateSolo)}`)} variants={SOLO_SHOTS} />
				{#if separateSolo && !playerCardsOnly}
					<SettingPreview
						src={shot(`true-solo-${onOff(separateTrueSolo)}`)}
						variants={TRUE_SOLO_SHOTS}
						caption={m.settings_solo_view_preview()}
					/>
				{/if}
			</SettingPreviews>
			<Checkbox
				small
				label={m.settings_separate_solo()}
				bind:checked={separateSolo}
				onChange={changed}
			/>
			{#if separateSolo}
				<div class="mt-2">
					<Checkbox
						small
						label={m.settings_exclude_solo()}
						bind:checked={excludeSoloFromMain}
						onChange={changed}
					/>
					<p class="text-primary-500 mt-1 text-xs">{m.settings_exclude_solo_description()}</p>
				</div>
				{#if !playerCardsOnly}
					<div class="mt-2">
						<Checkbox
							small
							label={m.settings_separate_true_solo()}
							bind:checked={separateTrueSolo}
							onChange={changed}
						/>
						<p class="text-primary-500 mt-1 text-xs">
							{m.settings_separate_true_solo_description()}
						</p>
					</div>
				{/if}
			{/if}
		</section>

		<section>
			<SectionSeparator title={m.settings_names_title()} />
			<p class="text-primary-500 mb-2 text-sm">
				{playerCardsOnly
					? m.settings_names_description_player_cards()
					: m.settings_names_description()}
			</p>
			<SettingPreviews>
				{#if !playerCardsOnly}
					<SettingPreview
						src={namesShot('cal', stripCampaignNames, dateDetail)}
						variants={NAMES_SHOTS('cal')}
					/>
				{/if}
				<SettingPreview
					src={namesShot('deck', stripDeckNames, dateDetail)}
					variants={NAMES_SHOTS('deck')}
				/>
			</SettingPreviews>
			<div class="flex flex-col items-start gap-2">
				{#if !playerCardsOnly}
					<Checkbox
						small
						label={m.settings_strip_campaign_names()}
						bind:checked={stripCampaignNames}
						onChange={changed}
					/>
				{/if}
				<Checkbox
					small
					label={m.settings_strip_deck_names()}
					bind:checked={stripDeckNames}
					onChange={changed}
				/>
				<div class="mt-1">
					<RadioButtons
						label={m.settings_dates_label()}
						choices={DATE_CHOICES}
						bind:selectedValue={dateDetail}
						onChange={changed}
					/>
				</div>
				{#if stripCampaignNames || stripDeckNames || dateDetail !== 'day'}
					<Checkbox
						small
						label={m.settings_strip_private_too()}
						bind:checked={stripInPrivate}
						onChange={changed}
					/>
				{/if}
			</div>
		</section>

		{#if widgetEditing}
			<section>
				<SectionSeparator title={m.settings_layouts_title()} />
				<p class="text-primary-500 mb-2 text-sm">{m.settings_layouts_description()}</p>
				<Checkbox
					small
					label={m.settings_always_default_layouts()}
					bind:checked={alwaysDefaultLayouts}
					onChange={changed}
				/>
			</section>
		{/if}
	{:else if tab === 'campaigns'}
		<section>
			<SectionSeparator title={m.settings_tiers_title()} />
			<p class="text-primary-500 mb-2 text-sm">{m.settings_tiers_description()}</p>
			<SettingPreviews>
				<SettingPreview
					src={tiersShot(ALL_DIFFICULTIES.filter((t) => trackedDifficulties.has(t)))}
					variants={TIER_SHOTS}
				/>
			</SettingPreviews>
			<div class="flex flex-wrap gap-x-4 gap-y-2">
				{#each ALL_DIFFICULTIES as t (t)}
					<Checkbox
						small
						label={difficultyLabel(t)}
						checked={trackedDifficulties.has(t)}
						onChange={() => toggleTier(t)}
					/>
				{/each}
			</div>
		</section>

		<section>
			<SectionSeparator title={m.settings_player_counts_title()} />
			<p class="text-primary-500 mb-2 text-sm">{m.settings_player_counts_description()}</p>
			<div class="flex flex-wrap gap-x-4 gap-y-2">
				{#each [1, 2, 3, 4] as n (n)}
					<Checkbox
						small
						label={m.settings_player_count({ count: n })}
						checked={playerCounts.has(n)}
						onChange={() => togglePlayerCount(n)}
					/>
				{/each}
			</div>
		</section>

		<section>
			<SectionSeparator title={m.settings_return_to_title()} />
			<p class="text-primary-500 mb-2 text-sm">{m.settings_return_to_description()}</p>
			<SettingPreviews>
				<SettingPreview src={returnToShot(combineReturnTo)} variants={RETURN_TO_SHOTS} />
			</SettingPreviews>
			<Checkbox
				small
				label={m.settings_combine_return_to_toggle()}
				bind:checked={combineReturnTo}
				onChange={changed}
			/>
		</section>

		<section>
			<SectionSeparator title={m.settings_standalones_title()} />
			<p class="text-primary-500 mb-2 text-sm">{m.settings_standalones_description()}</p>
			<SettingPreviews>
				<SettingPreview
					src={shot(`standalones-${onOff(showStandalones)}`)}
					variants={STANDALONE_SHOTS}
				/>
				{#if showStandalones}
					<SettingPreview
						src={standalonesPageShot(separateStandaloneMode, trackChallenges)}
						variants={STANDALONES_PAGE_SHOTS}
						caption={m.settings_standalones_page_preview()}
					/>
				{/if}
			</SettingPreviews>
			<Checkbox
				small
				label={m.settings_track_standalones()}
				bind:checked={showStandalones}
				onChange={changed}
			/>
			{#if showStandalones}
				<div class="mt-2">
					<Checkbox
						small
						label={m.settings_separate_standalone_mode()}
						bind:checked={separateStandaloneMode}
						onChange={changed}
					/>
					<p class="text-primary-500 mt-1 text-xs">
						{m.settings_separate_standalone_mode_description()}
					</p>
				</div>
				<div class="mt-2">
					<Checkbox
						small
						label={m.settings_track_challenges()}
						bind:checked={trackChallenges}
						onChange={changed}
					/>
				</div>
			{/if}
		</section>
		<section>
			<SectionSeparator title={m.settings_trauma_death_insanity_title()} />
			<p class="text-primary-500 mb-2 text-sm">{m.settings_trauma_death_insanity_description()}</p>
			<SettingPreviews>
				<SettingPreview src={shot(`trauma-${onOff(showTrauma)}`)} variants={TRAUMA_SHOTS} />
				<SettingPreview
					src={shot(`trauma-inv-${onOff(showTrauma)}`)}
					variants={TRAUMA_INVESTIGATOR_SHOTS}
					caption={m.settings_trauma_investigator_preview()}
				/>
			</SettingPreviews>
			<Checkbox
				small
				label={m.settings_trauma_death_insanity_toggle()}
				bind:checked={showTrauma}
				onChange={changed}
			/>
		</section>
		<section>
			<SectionSeparator title={m.settings_log_sheets_title()} />
			<p class="text-primary-500 mb-2 text-sm">{m.settings_log_sheets_description()}</p>
			<SettingPreviews>
				<SettingPreview
					src={shot(`log-sheets-${onOff(showLogSheets)}`)}
					variants={LOG_SHEET_SHOTS}
				/>
			</SettingPreviews>
			<div class="flex flex-wrap items-center gap-x-4 gap-y-2">
				<Checkbox
					small
					label={m.settings_log_sheets_toggle()}
					bind:checked={showLogSheets}
					onChange={changed}
				/>
				<Button label={m.settings_log_sheets_sizes()} onClick={showSheetSizes} />
			</div>
			<LogSheetSizeModal rows={sheetSizes} onClose={() => (sheetSizes = null)} />
		</section>
		<section>
			<SectionSeparator title={m.settings_killed_insane_photos_title()} />
			<p class="text-primary-500 mb-2 text-sm">{m.settings_killed_insane_photos_description()}</p>
			<SettingPreviews>
				<SettingPreview
					src={shot(`killed-insane-${onOff(killedAndInsanePhotos)}`)}
					variants={KILLED_SHOTS}
				/>
			</SettingPreviews>
			<Checkbox
				small
				label={m.settings_killed_insane_photos_toggle()}
				bind:checked={killedAndInsanePhotos}
				onChange={changed}
			/>
		</section>
		<section>
			<SectionSeparator title={m.settings_outcomes_title()} />
			<p class="text-primary-500 mb-2 text-sm">{m.settings_outcomes_description()}</p>
			<SettingPreviews>
				<SettingPreview
					src={shot(`scenario-outcomes-${onOff(showScenarioOutcomes)}`)}
					variants={SCENARIO_OUTCOME_SHOTS}
					caption={m.settings_scenario_outcomes_caption()}
				/>
				<SettingPreview
					src={shot(`campaign-outcomes-${onOff(showCampaignOutcomes)}`)}
					variants={CAMPAIGN_OUTCOME_SHOTS}
					caption={m.settings_campaign_outcomes_caption()}
				/>
			</SettingPreviews>
			<div class="flex flex-col items-start gap-2">
				<Checkbox
					small
					label={m.settings_scenario_outcomes_toggle()}
					bind:checked={showScenarioOutcomes}
					onChange={changed}
				/>
				<Checkbox
					small
					label={m.settings_campaign_outcomes_toggle()}
					bind:checked={showCampaignOutcomes}
					onChange={changed}
				/>
			</div>
		</section>
		<section>
			<SectionSeparator title={m.settings_achievements_title()} />
			<p class="text-primary-500 mb-2 text-sm">{m.settings_achievements_description()}</p>
			<SettingPreviews>
				<SettingPreview
					src={shot(`achievements-${onOff(showAchievements)}`)}
					variants={ACHIEVEMENT_SHOTS}
				/>
			</SettingPreviews>
			<Checkbox
				small
				label={m.settings_achievements_toggle()}
				bind:checked={showAchievements}
				onChange={changed}
			/>
			{#if showAchievements}
				<div class="mt-3 flex flex-col gap-2">
					<Checkbox
						small
						label={m.settings_hide_untracked_difficulty()}
						bind:checked={hideExpert}
						onChange={changed}
					/>
					<Checkbox
						small
						label={m.settings_line_in_the_sand_toggle()}
						bind:checked={trackLineInTheSand}
						onChange={changed}
					/>
					<Checkbox
						small
						label={m.settings_expertise_toggle()}
						bind:checked={trackExpertise}
						onChange={changed}
					/>
				</div>
			{/if}
		</section>
	{:else if tab === 'cards'}
		<section>
			<SectionSeparator title={m.settings_taboo_title()} />
			<p class="text-primary-500 mb-2 text-sm">{m.settings_taboo_description()}</p>
			<SettingPreviews>
				<SettingPreview src={shot(`taboo-bc-${onOff(countLatestTaboo)}`)} variants={TABOO_SHOTS} />
			</SettingPreviews>
			<Checkbox
				small
				label={m.settings_taboo_toggle()}
				bind:checked={countLatestTaboo}
				onChange={changed}
			/>
		</section>

		<section>
			<SectionSeparator title={m.settings_chapters_title()} />
			<p class="text-primary-500 mb-2 text-sm">{m.settings_chapters_description()}</p>
			<SettingPreviews>
				<SettingPreview
					src={shot(`ch1-${onOff(chapterOneCardsOnly)}`)}
					variants={CHAPTER_SHOTS(1)}
					caption={pageOf('04005')}
				/>
				<SettingPreview
					src={shot(`ch2-${onOff(chapterTwoCardsOnly)}`)}
					variants={CHAPTER_SHOTS(2)}
					caption={pageOf('12001')}
				/>
			</SettingPreviews>
			<div class="flex flex-col items-start gap-2">
				<Checkbox
					small
					label={m.settings_chapter_one_cards_only()}
					bind:checked={chapterOneCardsOnly}
					onChange={changed}
				/>
				<Checkbox
					small
					label={m.settings_chapter_two_cards_only()}
					bind:checked={chapterTwoCardsOnly}
					onChange={changed}
				/>
			</div>
		</section>

		<section>
			<SectionSeparator title={m.settings_checkboxes_title()} />
			<p class="text-primary-500 mb-2 text-sm">{m.settings_checkboxes_description()}</p>
			<SettingPreviews>
				<SettingPreview src={shot(`split-${onOff(splitLevels)}`)} variants={SPLIT_SHOTS} />
				{#if tracked.has(Product.ParallelInvestigators)}
					<SettingPreview
						src={shot(`parallel-${onOff(parallelApart)}`)}
						variants={PARALLEL_SHOTS}
					/>
				{/if}
			</SettingPreviews>
			<div class="flex flex-col items-start gap-2">
				<Checkbox
					small
					label={m.cards_usage_split_levels()}
					bind:checked={splitLevels}
					onChange={changed}
				/>
				{#if tracked.has(Product.ParallelInvestigators)}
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
			<SectionSeparator title={m.settings_awards_title()} />
			<p class="text-primary-500 mb-2 text-sm">{m.settings_awards_description()}</p>
			<SettingPreviews>
				<SettingPreview
					src={coverageShot('cards', coverageAwards, STARS_ONLY)}
					variants={AWARD_SHOTS('cards')}
				/>
				<SettingPreview
					src={coverageShot('inv', coverageAwards, STARS_ONLY)}
					variants={AWARD_SHOTS('inv')}
				/>
			</SettingPreviews>
			<div class="flex flex-wrap gap-x-4 gap-y-2">
				{#each COVERAGE_AWARDS as a (a)}
					<Checkbox
						small
						label={m.settings_award({ percent: a, stars: awardStars(a) })}
						checked={coverageAwards.has(a)}
						onChange={() => toggleAward(a)}
					/>
				{/each}
			</div>
			<p class="text-primary-500 mt-3 mb-2 text-sm">{m.settings_awards_show()}</p>
			<SettingPreviews>
				<SettingPreview
					src={coverageShot('cards', ALL_AWARDS, indicators)}
					variants={INDICATOR_SHOTS('cards')}
				/>
				<SettingPreview
					src={coverageShot('inv', ALL_AWARDS, indicators)}
					variants={INDICATOR_SHOTS('inv')}
				/>
			</SettingPreviews>
			<div class="flex flex-wrap gap-x-4 gap-y-2">
				<Checkbox
					small
					label={m.settings_awards_stars()}
					bind:checked={indicators.stars}
					onChange={changed}
				/>
				<Checkbox
					small
					label={m.settings_awards_bar()}
					bind:checked={indicators.bar}
					onChange={changed}
				/>
				<Checkbox
					small
					label={m.settings_awards_border()}
					bind:checked={indicators.border}
					onChange={changed}
				/>
				<Checkbox
					small
					label={m.settings_awards_text()}
					bind:checked={indicators.text}
					onChange={changed}
				/>
			</div>
		</section>
	{:else}
		<p class="text-primary-500 text-sm">{m.settings_tracked_products_description()}</p>
		{#each PRODUCT_CHAPTERS as chapter (chapter.title)}
			{@const chapterProducts = chapter.groups.flatMap((g) => g.products)}
			{@const chapterTracked = chapterProducts.filter((p) => tracked.has(p)).length}
			{@const chapterAllOn = chapterTracked === chapterProducts.length}
			<div class="flex flex-wrap items-baseline gap-x-2">
				<InnerHeading title={chapter.title} />
				<span class="text-primary-500 text-sm">{chapterTracked} / {chapterProducts.length}</span>
				<TextButton
					size="xs"
					label={chapterAllOn ? m.framework_clear_all() : m.framework_select_all()}
					onClick={() => setGroup(chapterProducts, !chapterAllOn)}
				/>
			</div>
			{#each chapter.groups as group (group.label)}
				{@const trackedCount = group.products.filter((p) => tracked.has(p)).length}
				{@const allOn = trackedCount === group.products.length}
				<section>
					<SectionSeparator title={group.label}>
						<span class="text-primary-500 ml-1 text-sm"
							>{trackedCount} / {group.products.length}</span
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
								active={tracked.has(p)}
								onClick={() => toggleTracked(p)}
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
