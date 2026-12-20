import { describe, expect, it } from 'vitest';
import {
	DEFAULT_PROFILE_SETTINGS,
	SHARED_PANES,
	freshDefaultPanes,
	layoutsShown,
	resolveProfileSettings,
	shows,
	type ProfileRow
} from './profile-settings';
import {
	WIDGET_CATALOGUE,
	campaignDetailWidgetIds,
	defaultCampaignLayout,
	isFullWidth,
	isHiddenWidget,
	isSharedWidget,
	sharedWidgetsForPane
} from './profile-widgets';
import { DECK_PANES } from './widget-def';

/** Flatten the placed widget ids of a row list (skipping empty slots). */
function placed(rows: ProfileRow[]): string[] {
	return rows.flatMap((r) =>
		r.kind === 'full'
			? r.slot
				? [r.slot.id]
				: []
			: [r.left?.id, r.right?.id].filter((x): x is string => !!x)
	);
}

describe('resolveProfileSettings (per-campaign layouts)', () => {
	it('falls back to a fresh layout on null / garbage', () => {
		expect(resolveProfileSettings(null).version).toBe(1);
		expect(resolveProfileSettings(null).trackedDifficulties).toEqual(['standard', 'hard']);
		expect(resolveProfileSettings(undefined).untrackedProducts).toEqual([]);
		expect(resolveProfileSettings('not json').pageLayouts).toEqual(freshDefaultPanes());
		expect(resolveProfileSettings('not json').campaignLayouts).toEqual({});
	});

	it('the default shared panes mix split and full rows and exclude campaignDetail', () => {
		const panes = DEFAULT_PROFILE_SETTINGS.pageLayouts;
		expect(DEFAULT_PROFILE_SETTINGS.version).toBe(1);
		expect(panes.home[0]).toEqual({ kind: 'full', slot: { id: 'campaignOverview' } });
		expect(SHARED_PANES.some((pane) => panes[pane].some((r) => r.kind === 'split'))).toBe(true);
		// A campaign's detail page has its own layout, so campaignDetail is not a shared pane.
		expect((panes as Record<string, unknown>).campaignDetail).toBeUndefined();
		expect(SHARED_PANES).not.toContain('campaignDetail');
		// every split-slot widget across the shared panes is non-fullWidth.
		for (const pane of SHARED_PANES) {
			for (const r of panes[pane]) {
				if (r.kind === 'split') {
					for (const slot of [r.left, r.right]) if (slot) expect(isFullWidth(slot.id)).toBe(false);
				}
			}
		}
		expect(DEFAULT_PROFILE_SETTINGS.campaignLayouts).toEqual({});
	});

	it('an unknown format keeps the globals but resets every layout', () => {
		const unknown = JSON.stringify({
			version: 2,
			untrackedProducts: ['dwlc', 'rtnotz'],
			trackedDifficulties: ['hard'],
			hideUntrackedDifficultyAchievements: false,
			pageLayouts: { home: [{ kind: 'full', slot: { id: 'calendar' } }] }
		});
		const s = resolveProfileSettings(unknown);
		expect(s.version).toBe(1);
		expect(s.untrackedProducts).toEqual(['dwlc', 'rtnotz']);
		expect(s.trackedDifficulties).toEqual(['hard']);
		expect(s.hideUntrackedDifficultyAchievements).toBe(false);
		// An unreadable format resets every layout to the defaults.
		expect(s.pageLayouts).toEqual(freshDefaultPanes());
		expect(s.campaignLayouts).toEqual({});
	});

	it('normalizes a shared pane: drops unknown/not-allowed/duplicate ids, empty rows, unknown kinds', () => {
		const raw = JSON.stringify({
			version: 1,
			pageLayouts: {
				home: [
					{ kind: 'full', slot: { id: 'campaignOverview' } },
					{ kind: 'split', left: { id: 'campaignOverview' }, right: { id: 'campaignsPlayed' } }, // left dup → null
					{ kind: 'split', left: { id: 'endings' }, right: null }, // endings not allowed in home → empty → dropped
					{ kind: 'full', slot: { id: 'bogus' } } // unknown → dropped
				]
			}
		});
		const home = resolveProfileSettings(raw).pageLayouts.home;
		expect(home.length).toBe(2);
		expect(home[0]).toMatchObject({ kind: 'full', slot: { id: 'campaignOverview' } });
		expect(home[1]).toMatchObject({ kind: 'split', left: null, right: { id: 'campaignsPlayed' } });
	});

	it('a per-campaign layout keeps shared + that campaign’s own widgets, drops foreign/unknown', () => {
		const raw = JSON.stringify({
			version: 1,
			pageLayouts: {},
			campaignLayouts: {
				eote: [
					{ kind: 'full', slot: { id: 'overview' } }, // shared campaign-detail widget
					{ kind: 'full', slot: { id: 'eoeCity' } }, // eote-specific
					{ kind: 'full', slot: { id: 'tdcGlyphWall' } }, // TDC-specific → dropped here
					{ kind: 'split', left: { id: 'scenarioXp' }, right: { id: 'resolutionCoverage' } }
				],
				notarealslug: [{ kind: 'full', slot: { id: 'overview' } }]
			}
		});
		const s = resolveProfileSettings(raw);
		expect(placed(s.campaignLayouts.eote)).toEqual([
			'overview',
			'eoeCity',
			'scenarioXp',
			'resolutionCoverage'
		]);
		expect(s.campaignLayouts.notarealslug).toBeUndefined();
	});

	it('forces a fullWidth widget out of a split slot (shared pane)', () => {
		const raw = JSON.stringify({
			version: 1,
			pageLayouts: {
				campaignsHome: [
					{ kind: 'split', left: { id: 'achievements' }, right: { id: 'winLossRecord' } }
				]
			}
		});
		expect(resolveProfileSettings(raw).pageLayouts.campaignsHome[0]).toMatchObject({
			kind: 'split',
			left: null,
			right: { id: 'winLossRecord' }
		});
	});

	it('a campaign default layout bakes in that campaign’s own widgets', () => {
		const eote = placed(defaultCampaignLayout('eote'));
		expect(eote[0]).toBe('overview');
		expect(eote).toContain('eoeCity'); // EotE-specific widget baked into the default
		expect(eote).toContain('eoeMemories');
		expect(eote).toContain('resolutionCoverage'); // shared base row
		expect(eote).toContain('achievements');
		// a campaign with no bespoke widgets gets only the base layout.
		const notz = placed(defaultCampaignLayout('notz'));
		expect(notz).toContain('overview');
		expect(notz).not.toContain('eoeCity');
		expect(campaignDetailWidgetIds('eote')).toEqual(
			expect.arrayContaining(['overview', 'eoeCity'])
		);
		// shared campaign-detail widgets are offered for every campaign — except the
		// data-gated `specialInteractions`, which is only offered where a campaign has
		// derivable special interactions (NotZ has none; PtC has Lola).
		const sharedDetail = sharedWidgetsForPane('campaignDetail')
			.map((w) => w.id)
			.filter((id) => id !== 'specialInteractions');
		expect(campaignDetailWidgetIds('notz')).toEqual(expect.arrayContaining(sharedDetail));
		expect(campaignDetailWidgetIds('notz')).not.toContain('specialInteractions');
		expect(campaignDetailWidgetIds('ptc')).toContain('specialInteractions');
	});

	it('filters tracked tiers and normalizes untrackedProducts', () => {
		const s = resolveProfileSettings(
			JSON.stringify({
				version: 1,
				pageLayouts: {},
				trackedDifficulties: ['hard', 'bogus'],
				untrackedProducts: ['dwlc', 7, 'rtnotz']
			})
		);
		expect(s.trackedDifficulties).toEqual(['hard']);
		expect(s.untrackedProducts).toEqual(['dwlc', 'rtnotz']);
	});

	it('a pane it never stored takes the default', () => {
		const stored = JSON.stringify({
			version: 1,
			pageLayouts: { cardsHome: [{ kind: 'full', slot: { id: 'cardStaples' } }] }
		});
		const s = resolveProfileSettings(stored);
		expect(placed(s.pageLayouts.cardsHome)).toEqual(['cardStaples']);
		expect(s.pageLayouts.investigatorDetail).toEqual(freshDefaultPanes().investigatorDetail);
	});

	it('every default page places only widgets its picker offers, each once', () => {
		const panes = freshDefaultPanes();
		for (const pane of SHARED_PANES) {
			const offered = new Set(sharedWidgetsForPane(pane).map((w) => w.id));
			const ids = placed(panes[pane]);
			for (const id of ids) expect(offered.has(id), `${pane}: ${id} is not offered`).toBe(true);
			expect(new Set(ids).size, `${pane}: duplicate widgets`).toBe(ids.length);
			expect(ids.length, `${pane} is empty`).toBeGreaterThan(0);
			// A partnerless widget is a full row, never half a split.
			for (const row of panes[pane])
				if (row.kind === 'split')
					expect(row.left && row.right, `${pane}: half-empty row`).toBeTruthy();
		}
	});

	it('a shared widget is placed by a default layout unless it is flagged as hidden by default', () => {
		const panes = freshDefaultPanes();
		const placedByDefault = new Set(SHARED_PANES.flatMap((pane) => placed(panes[pane])));
		// Campaign and standalone pages build their own default layouts.
		const shared = WIDGET_CATALOGUE.filter(
			(w) =>
				isSharedWidget(w) &&
				w.primaryPane !== 'campaignDetail' &&
				w.primaryPane !== 'standaloneDetail'
		);
		const flaggedButPlaced = shared.filter((w) => w.defaultHidden && placedByDefault.has(w.id));
		const unflaggedAndUnplaced = shared.filter(
			(w) => !w.defaultHidden && !placedByDefault.has(w.id)
		);
		expect(flaggedButPlaced.map((w) => w.id)).toEqual([]);
		expect(unflaggedAndUnplaced.map((w) => w.id)).toEqual([]);
	});

	it('gives every coverage award unless told otherwise, and can give none', () => {
		const awards = (raw: unknown) =>
			resolveProfileSettings(JSON.stringify({ version: 1, coverageAwards: raw })).coverageAwards;
		expect(awards(undefined)).toEqual([75, 90, 100]);
		expect(awards([])).toEqual([]);
		expect(awards([100, 50, '75'])).toEqual([100]);
	});

	it('shows awards with stars only unless told otherwise, each missing indicator at its default', () => {
		const indicators = (raw: unknown) =>
			resolveProfileSettings(JSON.stringify({ version: 1, coverageIndicators: raw }))
				.coverageIndicators;
		expect(resolveProfileSettings(JSON.stringify({ version: 1 })).coverageIndicators).toEqual({
			stars: true,
			bar: false,
			border: false,
			text: false
		});
		expect(indicators({ border: true })).toEqual({
			stars: true,
			bar: false,
			border: true,
			text: false
		});
		expect(indicators({ stars: false, text: true })).toEqual({
			stars: false,
			bar: false,
			border: false,
			text: true
		});
	});

	it('checkboxes start unticked and group by their defaults unless told otherwise', () => {
		expect(resolveProfileSettings(null).checkboxes).toEqual({
			splitLevels: false,
			parallelApart: false,
			cardsGroupBy: 'product',
			investigatorsGroupBy: 'product',
			showcaseSplitLevels: false,
			showcaseGroupBy: 'class'
		});
		const on = JSON.stringify({
			version: 1,
			checkboxes: {
				splitLevels: true,
				parallelApart: 'yes',
				cardsGroupBy: 'product',
				investigatorsGroupBy: 'type',
				showcaseSplitLevels: true,
				showcaseGroupBy: 'product'
			}
		});
		expect(resolveProfileSettings(on).checkboxes).toEqual({
			splitLevels: true,
			parallelApart: false,
			cardsGroupBy: 'product',
			investigatorsGroupBy: 'product',
			showcaseSplitLevels: true,
			showcaseGroupBy: 'product'
		});
	});

	it('inner-page widgets stay offered on the outer page, but not on the class pages', () => {
		const keywordsOffered = sharedWidgetsForPane('cardsKeywords').map((w) => w.id);
		expect(keywordsOffered).toEqual(
			expect.arrayContaining([
				'permanentCards',
				'exceptionalCards',
				'researchedCards',
				'customizableCards'
			])
		);
		// A widget placed by an inner page's default stays addable to the outer cards page.
		const cardsHomeOffered = sharedWidgetsForPane('cardsHome').map((w) => w.id);
		for (const id of ['cardHistory', 'skillCards', 'permanentCards', 'level5Cards']) {
			expect(cardsHomeOffered).toContain(id);
		}
		const classOffered = sharedWidgetsForPane('cardClassDetail').map((w) => w.id);
		for (const id of [...keywordsOffered, 'skillCards', 'level5Cards'])
			expect(classOffered).not.toContain(id);
	});

	it('no widget of a deck page needs the Extra tab, so Log-only mode leaves decks alone', () => {
		for (const pane of DECK_PANES)
			for (const w of sharedWidgetsForPane(pane))
				if (DECK_PANES.some((p) => p === w.primaryPane))
					expect(w.nonLog, `${w.id} on ${pane}`).toBeUndefined();
	});

	it('an investigator page offers the investigator widgets, the home page does not', () => {
		const detail = sharedWidgetsForPane('investigatorDetail').map((w) => w.id);
		expect(detail).toEqual(
			expect.arrayContaining(['investigatorHeader', 'investigatorDecks', 'investigatorVersions'])
		);
		expect(sharedWidgetsForPane('investigatorsHome').map((w) => w.id)).not.toContain(
			'investigatorHeader'
		);
	});

	it('isFullWidth reflects the catalogue flag', () => {
		expect(isFullWidth('clearGrid')).toBe(true);
		expect(isFullWidth('overview')).toBe(false);
		expect(isFullWidth('resolutionCoverage')).toBe(false);
		expect(isFullWidth('calendar')).toBe(false);
		expect(isFullWidth('winLossRecord')).toBe(false);
		expect(isFullWidth('bogus')).toBe(false);
	});
});

describe('what the profile shows', () => {
	it('shows the campaigns, the player cards and the investigators by default', () => {
		expect(resolveProfileSettings(null)).toMatchObject({
			showPlayerCards: true,
			showInvestigators: true,
			showCampaigns: true
		});
	});

	it('keeps the investigators with the player cards in settings saved without them', () => {
		expect(resolveProfileSettings({ showPlayerCards: false } as never).showInvestigators).toBe(
			false
		);
		expect(resolveProfileSettings({ showPlayerCards: true } as never).showInvestigators).toBe(true);
		expect(
			resolveProfileSettings({ showPlayerCards: false, showInvestigators: true } as never)
		).toMatchObject({ showPlayerCards: false, showInvestigators: true });
	});

	it('shows a page or widget only while what it needs shows', () => {
		const set = (
			hideCampaigns: boolean,
			hidePlayerCards: boolean,
			showStandalones = true,
			separateStandaloneMode = false,
			hideInvestigators = hidePlayerCards
		) => ({
			showCampaigns: !hideCampaigns,
			showPlayerCards: !hidePlayerCards,
			showInvestigators: !hideInvestigators,
			showStandalones,
			separateStandaloneMode
		});
		const needs = [
			'campaigns',
			'standalones',
			'playerCards',
			'campaignsAndPlayerCards',
			'investigators',
			'campaignsAndInvestigators',
			'any'
		] as const;
		const row = (hc: boolean, hp: boolean, ts = true, hi = hp) =>
			needs.map((n) => shows(n, set(hc, hp, ts, false, hi)));
		expect(row(false, false)).toEqual([true, true, true, true, true, true, true]);
		expect(row(true, false)).toEqual([false, false, true, false, true, false, true]);
		expect(row(false, true)).toEqual([true, true, false, false, false, false, true]);
		expect(row(true, true)).toEqual([false, false, false, false, false, false, false]);
		expect(row(false, false, false)).toEqual([true, false, true, true, true, true, true]);
		// The player cards off, the investigators on: investigator-only decks.
		expect(row(false, true, true, false)).toEqual([true, true, false, false, true, true, true]);
		expect(row(true, true, true, false)).toEqual([false, false, false, false, true, false, true]);
		expect(row(false, false, true, true)).toEqual([true, true, true, true, false, false, true]);
		expect(isHiddenWidget('rewardsUnlocked', set(true, false))).toBe(true);
		expect(isHiddenWidget('rewardsUnlocked', set(false, false, false))).toBe(false);
		expect(isHiddenWidget('standaloneUsage', set(false, false, false))).toBe(true);
		expect(isHiddenWidget('investigatorUsage', set(true, false))).toBe(false);
		expect(isHiddenWidget('investigatorUsage', set(false, true))).toBe(true);
		const investigatorsOnly = set(false, true, true, false, false);
		for (const id of ['investigatorUsage', 'investigatorCareer', 'investigatorDecks'])
			expect(isHiddenWidget(id, investigatorsOnly), id).toBe(false);
		for (const id of ['playerCardUsage', 'investigatorFavoriteCards', 'deadlyWeaknesses'])
			expect(isHiddenWidget(id, investigatorsOnly), id).toBe(true);
		expect(isHiddenWidget('investigatorTrauma', investigatorsOnly)).toBe(false);
		expect(isHiddenWidget('investigatorTrauma', set(true, true, true, false, false))).toBe(true);
		// Standalone Mode plays apart show only when asked for, and only with the section.
		expect(shows('standaloneMode', set(false, false))).toBe(false);
		expect(shows('standaloneMode', set(false, false, true, true))).toBe(true);
		expect(shows('standaloneMode', set(false, false, false, true))).toBe(false);
	});

	it("each widget's needs match its page: campaigns off the deck pages, player cards or investigators on them", () => {
		for (const w of WIDGET_CATALOGUE) {
			const deck = DECK_PANES.some((p) => p === w.primaryPane);
			const investigator = w.primaryPane.startsWith('investigator');
			const standalone =
				w.primaryPane === 'standaloneDetail' ||
				w.primaryPane === 'standalonesHome' ||
				w.primaryPane === 'majorLeagueArkhamSeason' ||
				w.id === 'standaloneUsage';
			expect(
				investigator
					? // An investigator's page also shows the cards in its decks.
						['investigators', 'campaignsAndInvestigators', 'playerCards']
					: deck
						? ['playerCards', 'campaignsAndPlayerCards']
						: standalone
							? ['standalones', 'standaloneMode']
							: ['campaigns'],
				w.id
			).toContain(w.needs);
		}
	});

	it("tracks standalones unless turned off, and a campaign's scenarios played as one only when on", () => {
		expect(resolveProfileSettings(null).showStandalones).toBe(true);
		expect(resolveProfileSettings(null).showTrauma).toBe(true);
		expect(resolveProfileSettings({ showTrauma: false } as never).showTrauma).toBe(false);
		for (const key of [
			'showScenarioOutcomes',
			'showScenarioResolutions',
			'showCampaignOutcomes',
			'showBestEndings'
		] as const) {
			expect(resolveProfileSettings(null)[key], key).toBe(true);
			expect(resolveProfileSettings({ [key]: false } as never)[key], key).toBe(false);
		}
		expect(resolveProfileSettings({ showStandalones: false } as never).showStandalones).toBe(false);
	});
});

describe('alwaysDefaultLayouts', () => {
	it('shows the defaults on pages but keeps the stored layouts for the editors', () => {
		const stored = resolveProfileSettings(
			JSON.stringify({ version: 1, pageLayouts: { home: [] }, alwaysDefaultLayouts: true })
		);
		expect(stored.alwaysDefaultLayouts).toBe(true);
		expect(stored.pageLayouts.home).toEqual([]);
		expect(layoutsShown(stored).pageLayouts.home).toEqual(freshDefaultPanes().home);
		const off = { ...stored, alwaysDefaultLayouts: false };
		expect(layoutsShown(off)).toBe(off);
	});
});

describe('taboo', () => {
	it('counts both versions for every deck unless told otherwise', () => {
		expect(DEFAULT_PROFILE_SETTINGS.tabooVersions).toBe('both');
		expect(DEFAULT_PROFILE_SETTINGS.respectDeckTaboo).toBe(false);
		const read = (p: object) => resolveProfileSettings(JSON.stringify({ version: 1, ...p }));
		expect(read({}).tabooVersions).toBe('both');
		expect(read({ tabooVersions: 'taboo' }).tabooVersions).toBe('taboo');
		expect(read({ tabooVersions: 'regular' }).tabooVersions).toBe('regular');
		expect(read({ tabooVersions: 'sometimes' }).tabooVersions).toBe('both');
		expect(read({ respectDeckTaboo: true }).respectDeckTaboo).toBe(true);
	});
});
