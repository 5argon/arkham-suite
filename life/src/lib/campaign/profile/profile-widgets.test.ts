import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { MAJOR_LEAGUE_ARKHAM_MODULES } from './widgets/major-league-arkham';
import {
	canonInvestigator,
	investigatorIdentities,
	parallelPrinting
} from '$lib/campaign/decks/card-identity';
import { secondaryClasses, splashableCards } from '$lib/campaign/decks/deck-access';
import {
	PARALLEL_BACK_SPLASHES,
	PARALLEL_BACK_TRAITS,
	PARALLEL_INVESTIGATORS,
	PARALLEL_SPECIALIST_INVESTIGATORS,
	REGULAR_BACK_TRAITS,
	SECONDARY_CLASS_INVESTIGATORS,
	SPLASH_INVESTIGATORS
} from './widgets/investigators';
import { parallelChangesSpecialists } from '$lib/campaign/decks/specialists';
import { cardByCode } from '$lib/card-data';
import type { ProfileRow } from './profile-settings';
import {
	WIDGET_BY_ID,
	WIDGET_CATALOGUE,
	campaignDetailWidgetIds,
	defaultCampaignLayout,
	investigatorRows,
	isFullWidth,
	sharedWidgetsForPane,
	standaloneDetailWidgetIds
} from './profile-widgets';

/** The Log-only classification of every audited campaign widget. Adding a widget to an audited
 *  campaign fails this until its classification is decided here. */
const EXPECTED_NONLOG: Record<string, 'full' | 'partial' | 'none'> = {
	// ── Edge of the Earth ──
	eoeCity: 'full', // City of the Elder Things — version/plays/resolutions/VP, all Extra
	eoeFatalMirage: 'full', // resolution-scoped, Extra
	eoeHeartOfMadness: 'partial', // seals and the improper seal are log; the passport's VP hides
	eoeMementos: 'none', // deck: cardsInPlay-derived, and Log-only hides only the Extra tab
	eoeIceDeath: 'partial', // skips (scenarioSkipped) + shelter (manual Extra) + the parts' VP hide; parts, defeated/fled/escaped and supplies are log
	eoeForbiddenPeaks: 'partial', // the passport's VP hides; supplies kept and lost are log
	eoeCrash: 'none',
	eoeDemons: 'none',
	eoeSurvivors: 'none',
	eoeRescued: 'none',
	eoeCamped: 'none',
	eoeFrost: 'none',
	eoeMiasma: 'none',
	eoeMemories: 'none',
	// ── The Scarlet Keys ──
	tskKeysObtained: 'full', // scarletKeyBearers (Extra)
	tskKeysBearer: 'full', // scarletKeyBearers (Extra)
	tskRoutes: 'full', // every row is a rec.route (Extra) track — nothing log to keep
	tskErased: 'full', // erasedCards (Extra)
	tskTrial: 'partial', // vote transitions are log (keep); the route-bearing "highs" table is Extra (gate)
	tskTrustDeception: 'none', // "fully inferred from the campaign log"
	tskTokenBalance: 'none', // finalChaosBag is recorded state; act table is MIXED (not gated)
	tskBaleEngine: 'none',
	tskRuinousChime: 'none',
	tskSideQuests: 'none',
	// passports: plays, results, chips and variant rows come from the log's copy under log-only;
	// the VP highscore, the routes and the scenario's own Extra stats hide
	tskScenario_riddles_and_rain: 'partial',
	tskScenario_dead_heat: 'partial',
	tskScenario_sanguine_shadows: 'partial',
	tskScenario_dealings_in_the_dark: 'partial',
	tskScenario_dancing_mad: 'partial',
	tskScenario_on_thin_ice: 'partial',
	tskScenario_dogs_of_war: 'partial',
	tskScenario_shades_of_suffering: 'partial',
	tskScenario_without_a_trace: 'partial',
	tskScenario_congress_of_the_keys: 'partial'
};

const auditedCampaignWidgets = WIDGET_CATALOGUE.filter(
	(w) => w.campaign === 'eote' || w.campaign === 'tsk'
);

describe('tab art', () => {
	const file = (path: string) =>
		fileURLToPath(new URL(`../../../../static${path}`, import.meta.url));

	it("every widget's tab art is a file the site serves", () => {
		const missing = WIDGET_CATALOGUE.filter((w) => w.image && !existsSync(file(w.image)));
		expect(missing.map((w) => `${w.id}: ${w.image}`)).toEqual([]);
	});

	it("every Major League Arkham round has its scenario's tab art", () => {
		const rounds = MAJOR_LEAGUE_ARKHAM_MODULES.flatMap((s) => s.widgets).filter((w) => w.scenario);
		expect(rounds.length).toBeGreaterThan(0);
		expect(rounds.filter((w) => !w.image).map((w) => w.id)).toEqual([]);
	});
});

describe('Log-only: every audited campaign widget is classified', () => {
	it('the EotE/TSK campaign-widget set matches the expected manifest', () => {
		const ids = auditedCampaignWidgets.map((w) => w.id).sort();
		expect(ids).toEqual(Object.keys(EXPECTED_NONLOG).sort());
	});

	it('each catalogue `nonLog` tag matches its expected classification', () => {
		for (const w of auditedCampaignWidgets) {
			expect(w.nonLog ?? 'none', `nonLog for ${w.id}`).toBe(EXPECTED_NONLOG[w.id]);
		}
	});
});

const placedIds = (rows: ProfileRow[]): string[] =>
	rows.flatMap((r) =>
		(r.kind === 'full' ? [r.slot] : [r.left, r.right]).flatMap((s) => (s ? [s.id] : []))
	);

describe("investigators' own widgets", () => {
	const own = WIDGET_CATALOGUE.filter((w) => w.investigators);

	it("are placed on their investigators' pages and offered on no other", () => {
		const offered = new Set(sharedWidgetsForPane('investigatorDetail').map((w) => w.id));
		for (const w of own) {
			for (const code of w.investigators!) {
				expect(canonInvestigator(code), w.id).toBe(code);
				expect(placedIds(investigatorRows(code)), w.id).toContain(w.id);
			}
			expect(offered.has(w.id), w.id).toBe(false);
		}
		const named = new Set(own.flatMap((w) => w.investigators!));
		for (const { code } of investigatorIdentities())
			if (!named.has(code)) expect(investigatorRows(code), code).toEqual([]);
	});

	it('the secondary class widget is for every investigator with a secondary class', () => {
		const able = investigatorIdentities().filter((c) => secondaryClasses(c.code).length > 0);
		expect(SECONDARY_CLASS_INVESTIGATORS).toEqual(able.map((c) => c.code));
	});

	it('the parallel specialist widget is for every parallel front that changes them', () => {
		const able = investigatorIdentities().filter((c) => parallelChangesSpecialists(c.code));
		expect(PARALLEL_SPECIALIST_INVESTIGATORS).toEqual(able.map((c) => c.code));
	});

	it('the parallel widgets are for every investigator with a parallel', () => {
		const able = investigatorIdentities().filter((c) => parallelPrinting(c.code));
		expect(PARALLEL_INVESTIGATORS).toEqual(able.map((c) => c.code));
	});

	it('the parallel back widgets are for every trait and splash class a parallel back lets in', () => {
		const traits: string[] = [];
		const splashes: string[] = [];
		for (const { code } of investigatorIdentities()) {
			const options = (parallelPrinting(code)?.deckOptions ?? []).filter((o) => !o.not);
			for (const o of options) {
				const named = [o, ...(o.optionSelect ?? [])].flatMap((x) => x.trait ?? []);
				const seals = o.tag?.includes('se') ? ['seal'] : [];
				for (const trait of [...named, ...seals]) traits.push(`${code} ${trait}`);
				if (o.limit && o.level?.max === 0) splashes.push(`${code} ${o.faction?.join('/')}`);
			}
		}
		const sorted = (list: string[]) => [...new Set(list)].sort();
		expect(
			sorted(PARALLEL_BACK_TRAITS.flatMap((t) => t.investigators.map((c) => `${c} ${t.trait}`)))
		).toEqual(sorted(traits));
		expect(
			sorted(
				PARALLEL_BACK_SPLASHES.flatMap((t) =>
					t.investigators.map((c) => `${c} ${t.classes.join('/')}`)
				)
			)
		).toEqual(sorted(splashes));
	});

	it('the regular back trait widgets are for every trait a regular back lets in', () => {
		// Their own widgets: Charlie Kane's Ally assets, the Agatha Cranes' events, Marie Lambeau's Spell
		// cards her extra action can go to.
		const otherwise = new Set(['09018 ally', '11007 insight', '11008 spell', '05006 spell']);
		const traits: string[] = [];
		for (const { code } of investigatorIdentities())
			for (const o of (cardByCode(code)?.deckOptions ?? []).filter((o) => !o.not))
				for (const trait of [o, ...(o.optionSelect ?? [])].flatMap((x) => x.trait ?? []))
					if (!otherwise.has(`${code} ${trait}`)) traits.push(`${code} ${trait}`);
		const sorted = (list: string[]) => [...new Set(list)].sort();
		expect(
			sorted(REGULAR_BACK_TRAITS.flatMap((t) => t.investigators.map((c) => `${c} ${t.trait}`)))
		).toEqual(sorted(traits));
	});

	it('a trait access names only its own investigators', () => {
		for (const t of [...REGULAR_BACK_TRAITS, ...PARALLEL_BACK_TRAITS])
			for (const list of [t.accessOnly, t.parallelOnly, t.eitherBack])
				for (const code of list ?? []) expect(t.investigators, t.id).toContain(code);
	});

	it('the splash widgets are for every investigator with a splash allowance', () => {
		const able = investigatorIdentities().filter((c) => splashableCards(c.code).size > 0);
		expect(SPLASH_INVESTIGATORS).toEqual(able.map((c) => c.code));
	});
});

describe('widget ids', () => {
	it('name one widget each', () => {
		const ids = WIDGET_CATALOGUE.map((w) => w.id);
		expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
	});
});

describe('widget slugs', () => {
	it('are lowercase words joined by hyphens', () => {
		for (const w of WIDGET_CATALOGUE) expect(w.slug, w.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
	});

	it('name one widget each among those a page can hold', () => {
		const pages: Record<string, string[]> = {};
		for (const pane of new Set(WIDGET_CATALOGUE.flatMap((w) => w.panes)))
			pages[pane] = sharedWidgetsForPane(pane).map((w) => w.id);
		for (const w of WIDGET_CATALOGUE) {
			if (w.campaign) pages[w.campaign] = campaignDetailWidgetIds(w.campaign);
			if (w.standalone) pages[w.standalone] = standaloneDetailWidgetIds(w.standalone);
			for (const code of w.investigators ?? [])
				pages[code] = [
					...sharedWidgetsForPane('investigatorDetail').map((s) => s.id),
					...placedIds(investigatorRows(code))
				];
		}
		for (const [page, ids] of Object.entries(pages)) {
			const slugs = ids.map((id) => WIDGET_BY_ID[id].slug);
			expect(new Set(slugs).size, page).toBe(slugs.length);
		}
	});
});

describe('catalogue and renderers', () => {
	it('every catalogue widget has a renderer', async () => {
		const { UNRENDERED_WIDGETS } =
			await import('../../components/profile/_framework/widget-renderers');
		expect(UNRENDERED_WIDGETS).toEqual([]);
	}, 60_000);

	it('every campaign default layout is valid and places all of its widgets', () => {
		const slugs = [...new Set(WIDGET_CATALOGUE.flatMap((w) => (w.campaign ? [w.campaign] : [])))];
		for (const slug of slugs) {
			const allowed = new Set(campaignDetailWidgetIds(slug));
			const ids: string[] = [];
			for (const row of defaultCampaignLayout(slug)) {
				if (row.kind === 'full') {
					if (row.slot) ids.push(row.slot.id);
					continue;
				}
				for (const slot of [row.left, row.right]) {
					if (!slot) continue;
					expect(isFullWidth(slot.id), `${slug}: ${slot.id} is full-width in a split`).toBe(false);
					ids.push(slot.id);
				}
			}
			for (const id of ids) expect(allowed.has(id), `${slug}: ${id} is not allowed`).toBe(true);
			expect(new Set(ids).size, `${slug}: duplicate widgets`).toBe(ids.length);
			for (const w of WIDGET_CATALOGUE.filter((w) => w.campaign === slug)) {
				expect(ids, `${slug}: ${w.id} is not placed`).toContain(w.id);
			}
		}
	});
});
