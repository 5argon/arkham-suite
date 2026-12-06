import { describe, expect, it } from 'vitest';
import {
	DEFAULT_PROFILE_SETTINGS,
	SHARED_PANES,
	freshDefaultPanes,
	pageLayouts,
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
		expect(resolveProfileSettings(null).v).toBe(6);
		expect(resolveProfileSettings(null).trackedTiers).toEqual(['standard', 'hard']);
		expect(resolveProfileSettings(undefined).ownedProducts).toBeNull();
		expect(resolveProfileSettings('not json').panes).toEqual(freshDefaultPanes());
		expect(resolveProfileSettings('not json').campaigns).toEqual({});
	});

	it('the default shared panes mix split and full rows and exclude campaignDetail', () => {
		const panes = DEFAULT_PROFILE_SETTINGS.panes;
		expect(DEFAULT_PROFILE_SETTINGS.v).toBe(6);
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
		expect(DEFAULT_PROFILE_SETTINGS.campaigns).toEqual({});
	});

	it('does NOT migrate an old (v1/v2/v3) doc but PRESERVES the globals', () => {
		const v3 = JSON.stringify({
			v: 3,
			ownedProducts: ['dwlc', 'rtnotz'],
			trackedTiers: ['hard'],
			hideUntrackedDifficultyAchievements: false,
			defaultArchiveDisplayInProfile: 'hidden',
			panes: { campaignDetail: [{ kind: 'full', slot: { id: 'achievements' } }] },
			campaignExtras: { eote: [{ kind: 'full', slot: { id: 'eoeCity' } }] }
		});
		const s = resolveProfileSettings(v3);
		expect(s.v).toBe(6);
		expect(s.ownedProducts).toEqual(['dwlc', 'rtnotz']);
		expect(s.trackedTiers).toEqual(['hard']);
		expect(s.hideUntrackedDifficultyAchievements).toBe(false);
		expect(s.defaultArchiveDisplayInProfile).toBe('hidden');
		// An unreadable format resets every layout to the defaults.
		expect(s.panes).toEqual(freshDefaultPanes());
		expect(s.campaigns).toEqual({});
	});

	it('normalizes a shared pane: drops unknown/not-allowed/duplicate ids, empty rows, unknown kinds', () => {
		const raw = JSON.stringify({
			v: 5,
			panes: {
				home: [
					{ kind: 'full', slot: { id: 'campaignOverview' } },
					{ kind: 'split', left: { id: 'campaignOverview' }, right: { id: 'campaignsPlayed' } }, // left dup → null
					{ kind: 'split', left: { id: 'endings' }, right: null }, // endings not allowed in home → empty → dropped
					{ kind: 'full', slot: { id: 'bogus' } } // unknown → dropped
				]
			}
		});
		const home = resolveProfileSettings(raw).panes.home;
		expect(home.length).toBe(2);
		expect(home[0]).toMatchObject({ kind: 'full', slot: { id: 'campaignOverview' } });
		expect(home[1]).toMatchObject({ kind: 'split', left: null, right: { id: 'campaignsPlayed' } });
	});

	it('a per-campaign layout keeps shared + that campaign’s own widgets, drops foreign/unknown', () => {
		const raw = JSON.stringify({
			v: 5,
			panes: {},
			campaigns: {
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
		expect(placed(s.campaigns.eote)).toEqual([
			'overview',
			'eoeCity',
			'scenarioXp',
			'resolutionCoverage'
		]);
		expect(s.campaigns.notarealslug).toBeUndefined();
	});

	it('forces a fullWidth widget out of a split slot (shared pane)', () => {
		const raw = JSON.stringify({
			v: 5,
			panes: {
				campaignsHome: [
					{ kind: 'split', left: { id: 'achievements' }, right: { id: 'winLossRecord' } }
				]
			}
		});
		expect(resolveProfileSettings(raw).panes.campaignsHome[0]).toMatchObject({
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

	it('filters tracked tiers and normalizes ownedProducts', () => {
		const s = resolveProfileSettings(
			JSON.stringify({
				v: 5,
				panes: {},
				trackedTiers: ['hard', 'bogus'],
				ownedProducts: ['dwlc', 7, 'rtnotz']
			})
		);
		expect(s.trackedTiers).toEqual(['hard']);
		expect(s.ownedProducts).toEqual(['dwlc', 'rtnotz']);
	});

	it('a format 4 doc keeps its campaign pages and takes the new deck pages', () => {
		const v4 = JSON.stringify({
			v: 4,
			panes: {
				home: [{ kind: 'full', slot: { id: 'calendar' } }],
				cardsHome: [{ kind: 'full', slot: { id: 'cardStaples' } }],
				investigatorsHome: [{ kind: 'full', slot: { id: 'deckStats' } }]
			},
			campaigns: { eote: [{ kind: 'full', slot: { id: 'eoeCity' } }] }
		});
		const s = resolveProfileSettings(v4);
		expect(s.v).toBe(6);
		expect(placed(s.panes.home)).toEqual(['calendar']);
		expect(placed(s.campaigns.eote)).toEqual(['eoeCity']);
		const defaults = freshDefaultPanes();
		for (const pane of DECK_PANES) expect(s.panes[pane]).toEqual(defaults[pane]);
	});

	it('a format 5 doc keeps its deck pages; a pane it never stored takes the default', () => {
		const v5 = JSON.stringify({
			v: 5,
			panes: { cardsHome: [{ kind: 'full', slot: { id: 'cardStaples' } }] }
		});
		const s = resolveProfileSettings(v5);
		expect(placed(s.panes.cardsHome)).toEqual(['cardStaples']);
		expect(s.panes.investigatorDetail).toEqual(freshDefaultPanes().investigatorDetail);
	});

	it('a stored layout that names a renamed widget keeps it under the new id', () => {
		const stored = JSON.stringify({
			v: 5,
			panes: { investigatorsHome: [{ kind: 'full', slot: { id: 'investigatorRoster' } }] }
		});
		expect(resolveProfileSettings(stored).panes.investigatorsHome).toEqual([
			{ kind: 'full', slot: { id: 'investigatorUsage' } }
		]);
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
			resolveProfileSettings(JSON.stringify({ v: 5, coverageAwards: raw })).coverageAwards;
		expect(awards(undefined)).toEqual([75, 90, 100]);
		expect(awards([])).toEqual([]);
		expect(awards([100, 50, '75'])).toEqual([100]);
	});

	it('shows awards with stars only unless told otherwise, each missing indicator at its default', () => {
		const indicators = (raw: unknown) =>
			resolveProfileSettings(JSON.stringify({ v: 6, coverageIndicators: raw })).coverageIndicators;
		expect(resolveProfileSettings(JSON.stringify({ v: 6 })).coverageIndicators).toEqual({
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

	it('checkboxes start unticked unless told otherwise', () => {
		expect(resolveProfileSettings(null)).toMatchObject({
			splitLevels: false,
			parallelApart: false
		});
		const on = JSON.stringify({ v: 5, splitLevels: true, parallelApart: 'yes' });
		expect(resolveProfileSettings(on)).toMatchObject({ splitLevels: true, parallelApart: false });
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
		for (const id of [...keywordsOffered, 'skillCards', 'level5Cards', 'specialistCards'])
			expect(classOffered).not.toContain(id);
	});

	it('every widget of a deck page needs decks, so Log-only mode replaces it', () => {
		for (const pane of DECK_PANES)
			for (const w of sharedWidgetsForPane(pane))
				if (DECK_PANES.some((p) => p === w.primaryPane))
					expect(w.nonLog, `${w.id} on ${pane}`).toBe('full');
		// A campaign widget offered on the home page is not one of them.
		expect(
			sharedWidgetsForPane('home').find((w) => w.id === 'campaignOverview')?.nonLog
		).toBeUndefined();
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
	it('reads the older campaign-categories-only setting as hiding the player cards', () => {
		const old = resolveProfileSettings(JSON.stringify({ v: 5, campaignCategoriesOnly: true }));
		expect(old).toMatchObject({ hidePlayerCards: true, hideCampaigns: false });
		expect(resolveProfileSettings(null)).toMatchObject({
			hidePlayerCards: false,
			hideCampaigns: false
		});
	});

	it('shows a page or widget only while what it needs shows', () => {
		const set = (hideCampaigns: boolean, hidePlayerCards: boolean) => ({
			hideCampaigns,
			hidePlayerCards
		});
		const needs = ['campaigns', 'playerCards', 'both', 'either'] as const;
		const row = (hc: boolean, hp: boolean) => needs.map((n) => shows(n, set(hc, hp)));
		expect(row(false, false)).toEqual([true, true, true, true]);
		expect(row(true, false)).toEqual([false, true, false, true]);
		expect(row(false, true)).toEqual([true, false, false, true]);
		expect(row(true, true)).toEqual([false, false, false, false]);
		expect(isHiddenWidget('rewardsUnlocked', set(true, false))).toBe(true);
		expect(isHiddenWidget('investigatorUsage', set(true, false))).toBe(false);
		expect(isHiddenWidget('investigatorUsage', set(false, true))).toBe(true);
	});

	it("each widget's needs match its page: campaigns off the deck pages, player cards on them", () => {
		for (const w of WIDGET_CATALOGUE) {
			const deck = DECK_PANES.some((p) => p === w.primaryPane);
			expect(deck ? ['playerCards', 'both'] : ['campaigns'], w.id).toContain(w.needs);
		}
	});
});

describe('alwaysDefaultLayouts', () => {
	it('shows the defaults on pages but keeps the stored layouts for the editors', () => {
		const stored = resolveProfileSettings(
			JSON.stringify({ v: 5, panes: { home: [] }, alwaysDefaultLayouts: true })
		);
		expect(stored.alwaysDefaultLayouts).toBe(true);
		expect(stored.panes.home).toEqual([]);
		expect(pageLayouts(stored).panes.home).toEqual(freshDefaultPanes().home);
		const off = { ...stored, alwaysDefaultLayouts: false };
		expect(pageLayouts(off)).toBe(off);
	});
});

describe('home layout without the clear grid', () => {
	it('a stored home layout gets the Campaign Overview where it had the clear grid', () => {
		const s = resolveProfileSettings(
			JSON.stringify({
				v: 5,
				panes: {
					home: [{ kind: 'full', slot: { id: 'clearGrid', config: { count: 3 } } }],
					campaignsHome: [{ kind: 'full', slot: { id: 'clearGrid' } }]
				}
			})
		);
		expect(s.panes.home).toEqual([{ kind: 'full', slot: { id: 'campaignOverview' } }]);
		expect(s.panes.campaignsHome).toEqual([{ kind: 'full', slot: { id: 'clearGrid' } }]);
	});

	it('counts the latest taboo list unless a format 6 says not to', () => {
		expect(DEFAULT_PROFILE_SETTINGS.taboo).toBe(true);
		expect(resolveProfileSettings(null).taboo).toBe(true);
		// Format 5 wrote the old default, off, without anyone choosing it.
		expect(resolveProfileSettings(JSON.stringify({ v: 5, taboo: false })).taboo).toBe(true);
		expect(resolveProfileSettings(JSON.stringify({ v: 6, taboo: false })).taboo).toBe(false);
		expect(resolveProfileSettings(JSON.stringify({ v: 6 })).taboo).toBe(true);
	});
});

