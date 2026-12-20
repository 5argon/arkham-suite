<!-- @component The account-wide profile settings on /settings, one tab at a time: what the profile shows, campaigns, player cards and tracked products. Each change goes to `onChange` as the full settings JSON. -->
<script lang="ts" module>
	export type SettingsTab = 'profile' | 'campaigns' | 'cards' | 'products';
</script>

<script lang="ts">
	import { ArkhamIcon } from '@5argon/arkham-icon';
	import * as m from '$lib/paraglide/messages.js';
	import { majorLeagueArkham, playerCardsOnly, widgetEditing } from '$lib/features';
	import {
		BorderedContainer,
		Button,
		ButtonGroup,
		Checkbox,
		FaIconType,
		GraphicButton,
		InnerHeading,
		RadioButtons,
		SectionSeparator,
		TextButton,
		HelpParagraph
	} from '@5argon/arkham-life-ui';
	import { ProductIcon } from '@5argon/arkham-icon';
	import { awardStars } from '$lib/campaign/decks/card-views';
	import { MLA_LINKS } from '$lib/campaign/mla/mla-rounds';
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
		TABOO_VERSIONS,
		type CoverageAward,
		type CoverageIndicators,
		type DateDetail,
		type Difficulty,
		type OrthodoxyMode,
		type ProfileSettings,
		type UsageGroupBy
	} from '$lib/campaign/profile/profile-settings';
	import type { TabooVersions } from '$lib/campaign/utils/card-forms';
	import { untrack } from 'svelte';
	import { cardByCode } from '$lib/card-data';
	import LogSheetSizeModal from '$lib/components/settings/LogSheetSizeModal.svelte';
	import WaitModal, { waitModalShown } from '$lib/components/WaitModal.svelte';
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
	let showMajorLeagueArkham = $state(untrack(() => initialSettings.showMajorLeagueArkham));
	let showMajorLeagueArkhamTeams = $state(
		untrack(() => initialSettings.showMajorLeagueArkhamTeams)
	);
	let separateSolo = $state(untrack(() => initialSettings.separateSolo));
	let excludeSoloFromMain = $state(untrack(() => initialSettings.excludeSoloFromMain));
	let separateTrueSolo = $state(untrack(() => initialSettings.separateTrueSolo));
	let showAchievements = $state(untrack(() => initialSettings.showAchievements));
	let hideExpert = $state(untrack(() => initialSettings.hideUntrackedDifficultyAchievements));
	// Stored as what is tracked, ticked as what is ignored.
	let ignoreLineInTheSand = $state(untrack(() => !initialSettings.trackLineInTheSand));
	let ignoreExpertise = $state(untrack(() => !initialSettings.trackExpertise));
	let orthodoxyWithoutTabooCards = $state(
		untrack(() => initialSettings.orthodoxyWithoutTabooCards)
	);
	let orthodoxyMode = $state<OrthodoxyMode>(untrack(() => initialSettings.orthodoxyMode));
	const ORTHODOXY_CHOICES: { value: OrthodoxyMode; label: string }[] = [
		{ value: 'auto', label: m.settings_orthodoxy_auto() },
		{ value: 'always', label: m.settings_orthodoxy_always() },
		{ value: 'explicit', label: m.settings_orthodoxy_do_nothing() }
	];
	/** The chosen one's description, shown under the choices. */
	const ORTHODOXY_DESCRIPTION: Record<OrthodoxyMode, () => string> = {
		auto: m.settings_orthodoxy_auto_description,
		always: m.settings_orthodoxy_always_description,
		explicit: m.settings_orthodoxy_do_nothing_description
	};
	let epicCampaignMode = $state(untrack(() => initialSettings.epicCampaignMode));
	let showUltimatums = $state(untrack(() => initialSettings.showUltimatums));
	let showBoons = $state(untrack(() => initialSettings.showBoons));
	let showRefractions = $state(untrack(() => initialSettings.showRefractions));
	let showUltimatumRefractionResolutions = $state(
		untrack(() => initialSettings.showUltimatumRefractionResolutions)
	);
	let showBoonRefractionResolutions = $state(
		untrack(() => initialSettings.showBoonRefractionResolutions)
	);
	let showUltimatumRefractionOutcomes = $state(
		untrack(() => initialSettings.showUltimatumRefractionOutcomes)
	);
	let showBoonRefractionOutcomes = $state(
		untrack(() => initialSettings.showBoonRefractionOutcomes)
	);
	/** Refractions need Ultimatums or Boons shown; the resolutions and endings under them need
	 *  Refractions. */
	const refractionsOn = $derived(showRefractions && (showUltimatums || showBoons));
	const ultimatumRefractionResolutionsOn = $derived(
		showUltimatumRefractionResolutions && refractionsOn
	);
	const boonRefractionResolutionsOn = $derived(showBoonRefractionResolutions && refractionsOn);
	const ultimatumRefractionOutcomesOn = $derived(showUltimatumRefractionOutcomes && refractionsOn);
	const boonRefractionOutcomesOn = $derived(showBoonRefractionOutcomes && refractionsOn);
	let showTrauma = $state(untrack(() => initialSettings.showTrauma));
	let showLogSheets = $state(untrack(() => initialSettings.showLogSheets));
	/** Each profile's log sheet size, worked out when asked for; null while the list is closed. */
	let sheetSizes = $state<LogSheetSize[] | null>(null);
	let measuringSizes = $state(false);
	async function showSheetSizes() {
		const doc = databaseStore.doc;
		if (!doc) return;
		measuringSizes = true;
		await waitModalShown();
		sheetSizes = logSheetSizes(doc);
		measuringSizes = false;
	}
	let killedAndInsanePhotos = $state(untrack(() => initialSettings.killedAndInsanePhotos));
	let showScenarioOutcomes = $state(untrack(() => initialSettings.showScenarioOutcomes));
	let showScenarioResolutions = $state(untrack(() => initialSettings.showScenarioResolutions));
	let showCampaignOutcomes = $state(untrack(() => initialSettings.showCampaignOutcomes));
	let showBestEndings = $state(untrack(() => initialSettings.showBestEndings));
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
	let showInvestigators = $state(untrack(() => initialSettings.showInvestigators));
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
	let stripOnlyOnCompile = $state(untrack(() => initialSettings.stripOnlyOnCompile));
	/** Some names or dates are stripped, so stripping only on compile means something. */
	const stripsAny = $derived(stripCampaignNames || stripDeckNames || dateDetail !== 'day');
	const parallelTracked = $derived(tracked.has(Product.ParallelInvestigators));
	let coverageAwards = $state<Set<CoverageAward>>(
		untrack(() => new Set(initialSettings.coverageAwards))
	);
	let indicators = $state(untrack(() => ({ ...initialSettings.coverageIndicators })));
	let splitLevels = $state(untrack(() => initialSettings.checkboxes.splitLevels));
	let parallelApart = $state(untrack(() => initialSettings.checkboxes.parallelApart));
	let cardsGroupBy = $state<UsageGroupBy>(untrack(() => initialSettings.checkboxes.cardsGroupBy));
	let investigatorsGroupBy = $state<UsageGroupBy>(
		untrack(() => initialSettings.checkboxes.investigatorsGroupBy)
	);
	let showcaseSplitLevels = $state(untrack(() => initialSettings.checkboxes.showcaseSplitLevels));
	let showcaseGroupBy = $state<UsageGroupBy>(
		untrack(() => initialSettings.checkboxes.showcaseGroupBy)
	);
	const GROUP_BY_CHOICES: { value: UsageGroupBy; label: string }[] = [
		{ value: 'product', label: m.settings_group_by_product() },
		{ value: 'class', label: m.settings_group_by_class() }
	];
	let chapterOneCardsOnly = $state(untrack(() => initialSettings.chapterOneCardsOnly));
	let chapterTwoCardsOnly = $state(untrack(() => initialSettings.chapterTwoCardsOnly));
	let tabooVersions = $state<TabooVersions>(untrack(() => initialSettings.tabooVersions));
	/** Stored as `respectDeckTaboo`. */
	let deckTaboo = $state<'ignore' | 'strict'>(
		untrack(() => (initialSettings.respectDeckTaboo ? 'strict' : 'ignore'))
	);
	const DECK_TABOO_CHOICES: { value: 'ignore' | 'strict'; label: string }[] = [
		{ value: 'ignore', label: m.settings_deck_taboo_ignore() },
		{ value: 'strict', label: m.settings_deck_taboo_strict() }
	];
	const TABOO_LABEL: Record<TabooVersions, () => string> = {
		regular: m.settings_taboo_regular_only,
		taboo: m.settings_taboo_latest_only,
		both: m.settings_taboo_both_at_once
	};
	const TABOO_CHOICES = TABOO_VERSIONS.map((value) => ({ value, label: TABOO_LABEL[value]() }));
	let combineReturnTo = $state(untrack(() => initialSettings.combineReturnTo));
	let alwaysDefaultLayouts = $state(untrack(() => initialSettings.alwaysDefaultLayouts));

	/* Screenshots of a sample profile (static/image/settings), one per combination of a section's
	 * options. */
	const shot = (name: string) => `/image/settings/${name}.webp`;
	const bit = (on: boolean) => (on ? 1 : 0);
	const onOff = (on: boolean) => (on ? 'on' : 'off');
	const BOTH = [false, true];

	const SHOWS_SHOTS = BOTH.flatMap((c) =>
		BOTH.flatMap((p) => BOTH.map((i) => shot(`shows-c${bit(c)}p${bit(p)}i${bit(i)}`)))
	);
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
	/** The Campaigns page's Ultimatums and Boons widget, by which of the two it shows. */
	const UB_SHOTS = BOTH.flatMap((u) => BOTH.map((b) => shot(`ub-u${bit(u)}b${bit(b)}`)));
	/** A scenario's widget without its Refractions, with them, and with the resolutions under them:
	 *  The Doom of Arkham's Ultimatum Refraction (`refractions-scenario-*`), Fate of the Vale's Boon
	 *  Refraction (`refractions-boon-scenario-*`). */
	const refractionScenarioShot = (kind: '' | 'boon-', on: boolean, resolutions: boolean) =>
		shot(`refractions-${kind}scenario-${!on ? 'off' : resolutions ? 'resolutions' : 'on'}`);
	const REFRACTION_SCENARIO_SHOTS = ['off', 'on', 'resolutions'].map((v) =>
		shot(`refractions-scenario-${v}`)
	);
	const BOON_REFRACTION_SCENARIO_SHOTS = ['off', 'on', 'resolutions'].map((v) =>
		shot(`refractions-boon-scenario-${v}`)
	);
	/** A campaign's page without its Refractions widget, with it, and with the outcomes under them:
	 *  The Drowned City's Ultimatum Refractions (`refractions-widget-*`), The Feast of Hemlock Vale's
	 *  Boon Refractions (`refractions-boon-widget-*`). */
	const refractionWidgetShot = (kind: '' | 'boon-', on: boolean, outcomes: boolean) =>
		shot(`refractions-${kind}widget-${!on ? 'off' : outcomes ? 'outcomes' : 'on'}`);
	const REFRACTION_WIDGET_SHOTS = ['off', 'on', 'outcomes'].map((v) =>
		shot(`refractions-widget-${v}`)
	);
	const BOON_REFRACTION_WIDGET_SHOTS = ['off', 'on', 'outcomes'].map((v) =>
		shot(`refractions-boon-widget-${v}`)
	);
	/** The Standalones page's links without and with the seasons, then a season's page without and
	 *  with the ghost scores. */
	const MLA_SHOTS = BOTH.map((on) => shot(`mla-${onOff(on)}`));
	const mlaPageShot = (teams: boolean) => shot(`mla-page-t${bit(teams)}`);
	const MLA_PAGE_SHOTS = BOTH.map(mlaPageShot);
	/** The foot of the Investigators page, with and without Trauma and Death and Insanity. */
	const TRAUMA_SHOTS = BOTH.map((on) => shot(`trauma-${onOff(on)}`));
	/** One investigator's page (Calvin Wright), with and without the same two widgets. */
	const TRAUMA_INVESTIGATOR_SHOTS = BOTH.map((on) => shot(`trauma-inv-${onOff(on)}`));
	/** A campaign page's widgets with their achievements, then with none. */
	const ACHIEVEMENT_SHOTS = BOTH.map((on) => shot(`achievements-${onOff(on)}`));
	/** A scenario widget with Succeed and Failed, then with plays in their place. */
	const SCENARIO_OUTCOME_SHOTS = BOTH.map((on) => shot(`scenario-outcomes-${onOff(on)}`));
	/** Scenario widgets with each scenario's resolutions, then without; and the Resolution Coverage
	 *  widget, then its row without it. */
	const SCENARIO_RESOLUTION_SHOTS = BOTH.map((on) => shot(`scenario-resolutions-${onOff(on)}`));
	const RESOLUTION_COVERAGE_SHOTS = BOTH.map((on) => shot(`resolution-coverage-${onOff(on)}`));
	/** Campaign Overview and the Calendar with ending faces, then with ending numbers. */
	const CAMPAIGN_OUTCOME_SHOTS = BOTH.map((on) => shot(`campaign-outcomes-${onOff(on)}`));
	/** The taboo list adds bless and curse to some cards (Winchester, Wither). */
	const CHAPTER_SHOTS = (chapter: 1 | 2) => BOTH.map((on) => shot(`ch${chapter}-${onOff(on)}`));
	const GROUP_BYS: UsageGroupBy[] = ['product', 'class'];
	const splitShot = (on: boolean, by: UsageGroupBy) => shot(`split-${onOff(on)}-${by}`);
	const parallelShot = (on: boolean, by: UsageGroupBy) => shot(`parallel-${onOff(on)}-${by}`);
	const showcaseShot = (on: boolean, by: UsageGroupBy) => shot(`showcase-${onOff(on)}-${by}`);
	const SPLIT_SHOTS = BOTH.flatMap((on) => GROUP_BYS.map((by) => splitShot(on, by)));
	const SHOWCASE_SHOTS = BOTH.flatMap((on) => GROUP_BYS.map((by) => showcaseShot(on, by)));
	const PARALLEL_SHOTS = BOTH.flatMap((on) => GROUP_BYS.map((by) => parallelShot(on, by)));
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
			showMajorLeagueArkham,
			showMajorLeagueArkhamTeams,
			separateSolo,
			excludeSoloFromMain,
			separateTrueSolo,
			showAchievements,
			hideUntrackedDifficultyAchievements: hideExpert,
			trackLineInTheSand: !ignoreLineInTheSand,
			trackExpertise: !ignoreExpertise,
			orthodoxyWithoutTabooCards,
			orthodoxyMode,
			epicCampaignMode,
			showUltimatums,
			showBoons,
			showRefractions,
			showUltimatumRefractionResolutions,
			showBoonRefractionResolutions,
			showUltimatumRefractionOutcomes,
			showBoonRefractionOutcomes,
			showTrauma,
			showLogSheets,
			killedAndInsanePhotos,
			showScenarioOutcomes,
			showScenarioResolutions,
			showCampaignOutcomes,
			showBestEndings,
			logOnly,
			showCampaigns,
			showPlayerCards,
			showInvestigators,
			showCountedDecks,
			showCountedPlays,
			checkboxes: {
				splitLevels,
				parallelApart,
				cardsGroupBy,
				investigatorsGroupBy,
				showcaseSplitLevels,
				showcaseGroupBy
			},
			chapterOneCardsOnly,
			chapterTwoCardsOnly,
			tabooVersions,
			respectDeckTaboo: deckTaboo === 'strict',
			stripCampaignNames,
			stripDeckNames,
			dateDetail,
			stripOnlyOnCompile,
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
			<SectionSeparator title={m.settings_shows_title()} />
			<HelpParagraph>{m.settings_shows_description()}</HelpParagraph>
			<SettingPreviews>
				<SettingPreview
					src={shot(
						`shows-c${bit(showCampaigns)}p${bit(showPlayerCards)}i${bit(showInvestigators)}`
					)}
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
				<Checkbox
					small
					label={m.settings_shows_investigators()}
					bind:checked={showInvestigators}
					onChange={changed}
				/>
			</div>
		</section>

		<section>
			<SectionSeparator title={m.settings_counted_title()} />
			<!-- A player-cards-only build has no campaigns behind its counts. -->
			<HelpParagraph>
				{m.settings_counted_description()}
			</HelpParagraph>
			<SettingPreviews>
				<SettingPreview
					src={shot(`counted-decks-${onOff(showCountedDecks)}`)}
					variants={COUNTED_SHOTS}
					caption={m.settings_shows_counted_decks()}
				/>
				<SettingPreview
					src={shot(`counted-plays-${onOff(showCountedPlays)}`)}
					variants={COUNTED_PLAYS_SHOTS}
					caption={m.settings_shows_counted_plays()}
				/>
			</SettingPreviews>
			<div class="flex flex-col items-start gap-2">
				<Checkbox
					small
					label={m.settings_shows_counted_decks()}
					bind:checked={showCountedDecks}
					onChange={changed}
				/>
				<Checkbox
					small
					label={m.settings_shows_counted_plays()}
					bind:checked={showCountedPlays}
					onChange={changed}
				/>
			</div>
		</section>

		<section>
			<SectionSeparator title={m.settings_names_title()} />
			<HelpParagraph>
				{m.settings_names_description()}
			</HelpParagraph>
			<HelpParagraph>{m.settings_names_keep_relative_ordering()}</HelpParagraph>
			<SettingPreviews>
				<SettingPreview
					src={namesShot('cal', stripCampaignNames, dateDetail)}
					variants={NAMES_SHOTS('cal')}
				/>
				<SettingPreview
					src={namesShot('deck', stripDeckNames, dateDetail)}
					variants={NAMES_SHOTS('deck')}
				/>
			</SettingPreviews>
			<div class="flex flex-col items-start gap-2">
				<Checkbox
					small
					label={m.settings_strip_campaign_names()}
					bind:checked={stripCampaignNames}
					onChange={changed}
				/>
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
				<Checkbox
					small
					label={m.settings_strip_only_on_compile()}
					checked={stripsAny && stripOnlyOnCompile}
					disabled={!stripsAny}
					onChange={() => {
						stripOnlyOnCompile = !stripOnlyOnCompile;
						changed();
					}}
				/>
			</div>
		</section>

		{#if widgetEditing}
			<section>
				<SectionSeparator title={m.settings_layouts_title()} />
				<HelpParagraph>{m.settings_layouts_description()}</HelpParagraph>
				<Checkbox
					small
					label={m.settings_always_default_layouts()}
					bind:checked={alwaysDefaultLayouts}
					onChange={changed}
				/>
			</section>
		{/if}

		<section>
			<SectionSeparator title={m.settings_solo_title()} />
			<HelpParagraph>{m.settings_solo_description()}</HelpParagraph>
			<SettingPreviews>
				<SettingPreview src={shot(`solo-${onOff(separateSolo)}`)} variants={SOLO_SHOTS} />
				<SettingPreview
					src={shot(`true-solo-${onOff(separateSolo && separateTrueSolo)}`)}
					variants={TRUE_SOLO_SHOTS}
					caption={m.settings_solo_view_preview()}
					dim={!separateSolo}
				/>
			</SettingPreviews>
			<Checkbox
				small
				label={m.settings_separate_solo()}
				bind:checked={separateSolo}
				onChange={changed}
			/>
			<div class="mt-2">
				<Checkbox
					small
					label={m.settings_exclude_solo()}
					checked={separateSolo && excludeSoloFromMain}
					disabled={!separateSolo}
					onChange={() => {
						excludeSoloFromMain = !excludeSoloFromMain;
						changed();
					}}
				/>
				<p class="text-primary-500 mt-1 text-xs">{m.settings_exclude_solo_description()}</p>
			</div>
			<div class="mt-2">
				<Checkbox
					small
					label={m.settings_separate_true_solo()}
					checked={separateSolo && separateTrueSolo}
					disabled={!separateSolo}
					onChange={() => {
						separateTrueSolo = !separateTrueSolo;
						changed();
					}}
				/>
				<p class="text-primary-500 mt-1 text-xs">
					{m.settings_separate_true_solo_description()}
				</p>
			</div>
		</section>
	{:else if tab === 'campaigns'}
		{#if playerCardsOnly}
			<BorderedContainer>
				<HelpParagraph>{m.settings_campaigns_coming_soon()}</HelpParagraph>
			</BorderedContainer>
		{/if}
		<section>
			<SectionSeparator title={m.settings_tiers_title()} />
			<HelpParagraph>{m.settings_tiers_description()}</HelpParagraph>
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
			<HelpParagraph>{m.settings_player_counts_description()}</HelpParagraph>
			<div class="flex flex-wrap gap-x-4 gap-y-2">
				{#each [1, 2, 3, 4] as n (n)}
					<!-- The count as the profile writes it, the number and the per-investigator icon. -->
					<Checkbox
						small
						label={m.shared_players({ count: n })}
						hideLabel
						checked={playerCounts.has(n)}
						onChange={() => togglePlayerCount(n)}
					>
						{#snippet mark()}
							<span class="inline-flex items-center gap-0.5 select-none">
								<span class="tabular-nums">{n}</span>
								<ArkhamIcon icon="[per_investigator]" />
							</span>
						{/snippet}
					</Checkbox>
				{/each}
			</div>
		</section>

		<section>
			<SectionSeparator title={m.settings_return_to_title()} />
			<HelpParagraph>{m.settings_return_to_description()}</HelpParagraph>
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
			<HelpParagraph>{m.settings_standalones_description()}</HelpParagraph>
			<HelpParagraph>{m.settings_standalones_make_disappear()}</HelpParagraph>
			<SettingPreviews>
				<SettingPreview
					src={shot(`standalones-${onOff(showStandalones)}`)}
					variants={STANDALONE_SHOTS}
				/>
				<SettingPreview
					src={standalonesPageShot(separateStandaloneMode, trackChallenges)}
					variants={STANDALONES_PAGE_SHOTS}
					caption={m.settings_standalones_page_preview()}
					dim={!showStandalones}
				/>
			</SettingPreviews>
			<Checkbox
				small
				label={m.settings_track_standalones()}
				bind:checked={showStandalones}
				onChange={changed}
			/>
			<div class="mt-2">
				<Checkbox
					small
					label={m.settings_separate_standalone_mode()}
					checked={showStandalones && separateStandaloneMode}
					disabled={!showStandalones}
					onChange={() => {
						separateStandaloneMode = !separateStandaloneMode;
						changed();
					}}
				/>
				<p class="text-primary-500 mt-1 text-xs">
					{m.settings_separate_standalone_mode_description()}
				</p>
				<p class="text-primary-500 mt-1 text-xs">
					{m.settings_separate_standalone_mode_filter_side_story()}
				</p>
			</div>
			<div class="mt-2">
				<Checkbox
					small
					label={m.settings_track_challenges()}
					checked={showStandalones && trackChallenges}
					disabled={!showStandalones}
					onChange={() => {
						trackChallenges = !trackChallenges;
						changed();
					}}
				/>
				<p class="text-primary-500 mt-1 text-xs">
					{m.settings_track_challenges_description()}
				</p>
			</div>
			<div class="mt-2">
				<Checkbox
					small
					disabled
					label={m.settings_track_campaign_scenarios_as_standalone()}
					checked={false}
				/>
				<p class="text-primary-500 mt-1 text-xs">
					{m.settings_track_campaign_scenarios_as_standalone_description()}
				</p>
			</div>
		</section>
		{#if majorLeagueArkham}<section>
				<SectionSeparator title={m.settings_mla_title()} />
				<HelpParagraph>{m.settings_mla_description()}</HelpParagraph>
				<HelpParagraph>{m.settings_mla_description_archive()}</HelpParagraph>
				<div class="mb-3">
					<ButtonGroup>
						<Button
							icon={FaIconType.ExternalLink}
							label={m.settings_mla_site()}
							onClick={MLA_LINKS.site}
						/>
						<Button
							icon={FaIconType.ExternalLink}
							label={m.settings_mla_channel()}
							onClick={MLA_LINKS.channel}
						/>
					</ButtonGroup>
				</div>
				<SettingPreviews>
					<SettingPreview
						src={shot(`mla-${onOff(showStandalones && showMajorLeagueArkham)}`)}
						variants={MLA_SHOTS}
					/>
					{#if showStandalones && showMajorLeagueArkham}
						<SettingPreview
							src={mlaPageShot(showMajorLeagueArkhamTeams)}
							variants={MLA_PAGE_SHOTS}
							caption={m.settings_mla_page_preview()}
						/>
					{/if}
				</SettingPreviews>
				<Checkbox
					small
					label={m.settings_show_mla()}
					disabled={!showStandalones}
					bind:checked={showMajorLeagueArkham}
					onChange={changed}
				/>
				{#if !showStandalones}
					<p class="text-primary-500 mt-1 text-xs">{m.settings_mla_needs_standalones()}</p>
				{:else if showMajorLeagueArkham}
					<div class="mt-2">
						<Checkbox
							small
							label={m.settings_show_mla_teams()}
							bind:checked={showMajorLeagueArkhamTeams}
							onChange={changed}
						/>
						<p class="text-primary-500 mt-1 text-xs">
							{m.settings_show_mla_teams_description()}
						</p>
					</div>
				{/if}
			</section>{/if}
		<section>
			<SectionSeparator title={m.settings_physical_log_title()} />
			<HelpParagraph>{m.settings_physical_log_description()}</HelpParagraph>
			<SettingPreviews>
				<SettingPreview
					src={shot(`log-sheets-${onOff(showLogSheets)}`)}
					variants={LOG_SHEET_SHOTS}
				/>
				<SettingPreview
					src={shot(`killed-insane-${onOff(killedAndInsanePhotos)}`)}
					variants={KILLED_SHOTS}
					caption={m.settings_killed_insane_photos_caption()}
				/>
			</SettingPreviews>
			<div class="flex flex-wrap items-center gap-x-4 gap-y-2">
				<Checkbox
					small
					label={m.settings_physical_log_toggle()}
					bind:checked={showLogSheets}
					onChange={changed}
				/>
				<Button label={m.settings_physical_log_sizes()} onClick={() => void showSheetSizes()} />
			</div>
			<div class="mt-2">
				<Checkbox
					small
					label={m.settings_killed_insane_photos_toggle()}
					bind:checked={killedAndInsanePhotos}
					onChange={changed}
				/>
			</div>
			<LogSheetSizeModal rows={sheetSizes} onClose={() => (sheetSizes = null)} />
			<WaitModal
				isOpen={measuringSizes}
				title={m.settings_physical_log_sizes_title()}
				message={m.settings_physical_log_sizes_measuring()}
			/>
		</section>

		<section>
			<SectionSeparator title={m.settings_log_only_title()} />
			<HelpParagraph>{m.settings_log_only_description()}</HelpParagraph>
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
		<section>
			<SectionSeparator title={m.settings_outcomes_title()} />
			<HelpParagraph>{m.settings_outcomes_description()}</HelpParagraph>
			<HelpParagraph>{m.settings_outcomes_fail_forward()}</HelpParagraph>
			<SettingPreviews>
				<SettingPreview
					src={shot(`scenario-outcomes-${onOff(showScenarioOutcomes)}`)}
					variants={SCENARIO_OUTCOME_SHOTS}
					caption={m.settings_scenario_outcomes_caption()}
				/>
				<SettingPreview
					src={shot(`scenario-resolutions-${onOff(showScenarioResolutions)}`)}
					variants={SCENARIO_RESOLUTION_SHOTS}
					caption={m.settings_scenario_resolutions_caption()}
				/>
				<SettingPreview
					src={shot(`resolution-coverage-${onOff(showScenarioResolutions)}`)}
					variants={RESOLUTION_COVERAGE_SHOTS}
					caption={m.settings_resolution_coverage_caption()}
				/>
				<SettingPreview
					src={shot(`campaign-outcomes-${onOff(showCampaignOutcomes)}`)}
					variants={CAMPAIGN_OUTCOME_SHOTS}
					caption={m.settings_campaign_outcomes_caption()}
				/>
			</SettingPreviews>
			<div class="flex flex-col gap-2">
				<div>
					<Checkbox
						small
						label={m.settings_scenario_outcomes_toggle()}
						bind:checked={showScenarioOutcomes}
						onChange={changed}
					/>
					<p class="text-primary-500 mt-1 text-xs">{m.settings_scenario_outcomes_description()}</p>
				</div>
				<div>
					<Checkbox
						small
						label={m.settings_scenario_resolutions_toggle()}
						bind:checked={showScenarioResolutions}
						onChange={changed}
					/>
					<p class="text-primary-500 mt-1 text-xs">
						{m.settings_scenario_resolutions_description()}
					</p>
				</div>
				<div>
					<Checkbox
						small
						label={m.settings_campaign_outcomes_toggle()}
						bind:checked={showCampaignOutcomes}
						onChange={changed}
					/>
					<p class="text-primary-500 mt-1 text-xs">{m.settings_campaign_outcomes_description()}</p>
				</div>
				<div>
					<Checkbox
						small
						label={m.settings_best_endings_toggle()}
						checked={showCampaignOutcomes && showBestEndings}
						disabled={!showCampaignOutcomes}
						onChange={() => {
							showBestEndings = !showBestEndings;
							changed();
						}}
					/>
					<p class="text-primary-500 mt-1 text-xs">{m.settings_best_endings_description()}</p>
				</div>
			</div>
		</section>
		<section>
			<SectionSeparator title={m.settings_achievements_title()} />
			<HelpParagraph>{m.settings_achievements_description()}</HelpParagraph>
			<HelpParagraph>{m.settings_achievements_auto_marking()}</HelpParagraph>
			<HelpParagraph>{m.settings_achievements_one_place()}</HelpParagraph>
			<HelpParagraph>{m.settings_achievements_devs_enthusiastic()}</HelpParagraph>
			<SettingPreviews>
				<SettingPreview
					src={shot(`achievements-${onOff(showAchievements)}`)}
					variants={ACHIEVEMENT_SHOTS}
				/>
				<!-- What the achievements look like; it doesn't follow the checkbox. -->
				<SettingPreview
					src={shot('achievements-widget')}
					caption={m.settings_achievements_widget_caption()}
				/>
			</SettingPreviews>
			<Checkbox
				small
				label={m.settings_achievements_toggle()}
				bind:checked={showAchievements}
				onChange={changed}
			/>
			<div class="mt-3 flex flex-col gap-2">
				<div>
					<Checkbox
						small
						label={m.settings_hide_untracked_difficulty()}
						checked={showAchievements && hideExpert}
						disabled={!showAchievements}
						onChange={() => {
							hideExpert = !hideExpert;
							changed();
						}}
					/>
					<p class="text-primary-500 mt-1 text-xs">
						{m.settings_hide_untracked_difficulty_description()}
					</p>
				</div>
				<div>
					<Checkbox
						small
						label={m.settings_ignore_line_in_the_sand()}
						checked={showAchievements && ignoreLineInTheSand}
						disabled={!showAchievements}
						onChange={() => {
							ignoreLineInTheSand = !ignoreLineInTheSand;
							changed();
						}}
					/>
					<p class="text-primary-500 mt-1 text-xs">{m.settings_line_in_the_sand_description()}</p>
				</div>
				<div>
					<Checkbox
						small
						label={m.settings_ignore_expertise()}
						checked={showAchievements && ignoreExpertise}
						disabled={!showAchievements}
						onChange={() => {
							ignoreExpertise = !ignoreExpertise;
							changed();
						}}
					/>
					<p class="text-primary-500 mt-1 text-xs">{m.settings_expertise_description()}</p>
				</div>
			</div>
		</section>

		<section>
			<SectionSeparator title={m.settings_orthodoxy_title()} />
			<HelpParagraph>{m.settings_orthodoxy_description()}</HelpParagraph>
			<HelpParagraph>{m.settings_orthodoxy_exception()}</HelpParagraph>
			<div class="flex flex-col items-start gap-3">
				<div>
					<Checkbox
						small
						label={m.settings_orthodoxy_without_taboo_cards()}
						bind:checked={orthodoxyWithoutTabooCards}
						onChange={changed}
					/>
					<p class="text-primary-500 mt-1 text-xs">
						{m.settings_orthodoxy_without_taboo_cards_description()}
					</p>
				</div>
				<div>
					<RadioButtons
						label={m.settings_orthodoxy_otherwise()}
						choices={ORTHODOXY_CHOICES}
						bind:selectedValue={orthodoxyMode}
						onChange={changed}
					/>
					<p class="text-primary-500 mt-1 text-xs">{ORTHODOXY_DESCRIPTION[orthodoxyMode]()}</p>
				</div>
			</div>
		</section>

		<section>
			<SectionSeparator title={m.settings_ultimatums_boons_title()} />
			<HelpParagraph>{m.settings_ultimatums_boons_description()}</HelpParagraph>
			<SettingPreviews>
				<SettingPreview
					src={shot(`ub-u${bit(showUltimatums)}b${bit(showBoons)}`)}
					variants={UB_SHOTS}
					caption={m.settings_ultimatums_boons_preview_campaigns()}
				/>
				<SettingPreview
					src={refractionScenarioShot('', refractionsOn, ultimatumRefractionResolutionsOn)}
					variants={REFRACTION_SCENARIO_SHOTS}
					caption={m.settings_ultimatums_boons_preview_scenario_ultimatum_refraction()}
				/>
				<SettingPreview
					src={refractionWidgetShot('', refractionsOn, ultimatumRefractionOutcomesOn)}
					variants={REFRACTION_WIDGET_SHOTS}
					caption={m.settings_ultimatums_boons_preview_ultimatum_refractions()}
				/>
				<SettingPreview
					src={refractionScenarioShot('boon-', refractionsOn, boonRefractionResolutionsOn)}
					variants={BOON_REFRACTION_SCENARIO_SHOTS}
					caption={m.settings_ultimatums_boons_preview_scenario_boon_refraction()}
				/>
				<SettingPreview
					src={refractionWidgetShot('boon-', refractionsOn, boonRefractionOutcomesOn)}
					variants={BOON_REFRACTION_WIDGET_SHOTS}
					caption={m.settings_ultimatums_boons_preview_boon_refractions()}
				/>
			</SettingPreviews>
			<div class="flex flex-col items-start gap-3">
				<Checkbox
					small
					label={m.settings_show_ultimatums()}
					bind:checked={showUltimatums}
					onChange={changed}
				/>
				<Checkbox
					small
					label={m.settings_show_boons()}
					bind:checked={showBoons}
					onChange={changed}
				/>
				<Checkbox
					small
					label={m.settings_show_refractions()}
					checked={refractionsOn}
					disabled={!showUltimatums && !showBoons}
					onChange={() => {
						showRefractions = !refractionsOn;
						changed();
					}}
				/>
				<Checkbox
					small
					label={m.settings_show_ultimatum_refraction_resolutions()}
					checked={ultimatumRefractionResolutionsOn}
					disabled={!refractionsOn}
					onChange={() => {
						showUltimatumRefractionResolutions = !ultimatumRefractionResolutionsOn;
						changed();
					}}
				/>
				<Checkbox
					small
					label={m.settings_show_boon_refraction_resolutions()}
					checked={boonRefractionResolutionsOn}
					disabled={!refractionsOn}
					onChange={() => {
						showBoonRefractionResolutions = !boonRefractionResolutionsOn;
						changed();
					}}
				/>
				<Checkbox
					small
					label={m.settings_show_ultimatum_refraction_outcomes()}
					checked={ultimatumRefractionOutcomesOn}
					disabled={!refractionsOn}
					onChange={() => {
						showUltimatumRefractionOutcomes = !ultimatumRefractionOutcomesOn;
						changed();
					}}
				/>
				<div>
					<Checkbox
						small
						label={m.settings_show_boon_refraction_outcomes()}
						checked={boonRefractionOutcomesOn}
						disabled={!refractionsOn}
						onChange={() => {
							showBoonRefractionOutcomes = !boonRefractionOutcomesOn;
							changed();
						}}
					/>
					<p class="text-primary-500 mt-1 text-xs">
						{m.settings_refractions_correction_or_challenge()}
					</p>
				</div>
			</div>
		</section>

		<section>
			<SectionSeparator title={m.settings_epic_campaign_mode_title()} />
			<HelpParagraph>{m.settings_epic_campaign_mode_description()}</HelpParagraph>
			<HelpParagraph>{m.settings_epic_campaign_mode_new_archive()}</HelpParagraph>
			<Checkbox
				small
				label={m.settings_epic_campaign_mode_toggle()}
				bind:checked={epicCampaignMode}
				onChange={changed}
			/>
		</section>
	{:else if tab === 'cards'}
		<section>
			<SectionSeparator title={m.settings_taboo_title()} />
			<HelpParagraph>{m.settings_taboo_description()}</HelpParagraph>
			<HelpParagraph>{m.settings_taboo_two_versions()}</HelpParagraph>
			<HelpParagraph>{m.settings_taboo_options_below()}</HelpParagraph>
			<RadioButtons
				label={m.settings_taboo_interpret_each_card_as()}
				choices={TABOO_CHOICES}
				bind:selectedValue={tabooVersions}
				onChange={changed}
			/>
			<div class="mt-2">
				<RadioButtons
					label={m.settings_deck_taboo_settings()}
					choices={DECK_TABOO_CHOICES}
					bind:selectedValue={deckTaboo}
					onChange={changed}
				/>
				<p class="text-primary-500 mt-1 text-xs">
					{m.settings_deck_taboo_settings_description()}
				</p>
			</div>
		</section>

		<section>
			<SectionSeparator title={m.settings_chapters_title()} />
			<HelpParagraph>{m.settings_chapters_description()}</HelpParagraph>
			<HelpParagraph>{m.settings_chapters_bounded_and_fresh()}</HelpParagraph>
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
			<SectionSeparator title={m.settings_player_card_tile_grid_widgets_title()} />
			<HelpParagraph>{m.settings_player_card_tile_grid_widgets_description()}</HelpParagraph>
			<SettingPreviews>
				<SettingPreview src={splitShot(splitLevels, cardsGroupBy)} variants={SPLIT_SHOTS} />
			</SettingPreviews>
			<div class="flex flex-col items-start gap-2">
				<Checkbox
					small
					label={m.cards_usage_split_levels()}
					bind:checked={splitLevels}
					onChange={changed}
				/>
				<RadioButtons
					label={m.settings_group_by()}
					choices={GROUP_BY_CHOICES}
					bind:selectedValue={cardsGroupBy}
					onChange={changed}
				/>
			</div>
		</section>

		<section>
			<SectionSeparator title={m.settings_player_card_showcase_widgets_title()} />
			<HelpParagraph>{m.settings_player_card_showcase_widgets_description()}</HelpParagraph>
			<SettingPreviews>
				<SettingPreview
					src={showcaseShot(showcaseSplitLevels, showcaseGroupBy)}
					variants={SHOWCASE_SHOTS}
				/>
			</SettingPreviews>
			<div class="flex flex-col items-start gap-2">
				<Checkbox
					small
					label={m.cards_usage_split_levels()}
					bind:checked={showcaseSplitLevels}
					onChange={changed}
				/>
				<RadioButtons
					label={m.settings_group_by()}
					choices={GROUP_BY_CHOICES}
					bind:selectedValue={showcaseGroupBy}
					onChange={changed}
				/>
			</div>
		</section>

		<section>
			<SectionSeparator title={m.settings_investigator_widgets_title()} />
			<HelpParagraph>{m.settings_investigator_widgets_description()}</HelpParagraph>
			<SettingPreviews>
				<SettingPreview
					src={parallelShot(parallelTracked && parallelApart, investigatorsGroupBy)}
					variants={PARALLEL_SHOTS}
				/>
			</SettingPreviews>
			<div class="flex flex-col items-start gap-2">
				<div>
					<Checkbox
						small
						label={m.investigators_usage_parallel_apart()}
						checked={parallelTracked && parallelApart}
						disabled={!parallelTracked}
						onChange={() => {
							parallelApart = !parallelApart;
							changed();
						}}
					/>
					{#if !parallelTracked}
						<p class="text-primary-500 mt-1 text-xs">{m.settings_parallel_apart_untracked()}</p>
					{/if}
				</div>
				<RadioButtons
					label={m.settings_group_by()}
					choices={GROUP_BY_CHOICES}
					bind:selectedValue={investigatorsGroupBy}
					onChange={changed}
				/>
			</div>
		</section>

		<section>
			<SectionSeparator title={m.settings_awards_title()} />
			<HelpParagraph>{m.settings_awards_description()}</HelpParagraph>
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

		<section>
			<SectionSeparator title={m.settings_trauma_death_insanity_title()} />
			<HelpParagraph>{m.settings_trauma_death_insanity_description()}</HelpParagraph>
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
	{:else}
		<HelpParagraph>{m.settings_tracked_products_description()}</HelpParagraph>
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
