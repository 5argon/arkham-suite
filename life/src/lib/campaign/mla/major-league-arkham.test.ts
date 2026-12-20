import { describe, expect, it } from 'vitest';
import { card } from '@5argon/arkham-kohaku';
import { mlaPoolCodes, mlaResults, mlaSeason } from '@5argon/arkham-mla';
import { getAllCards } from '$lib/card-data';
import { canonCardCode } from '$lib/campaign/decks/card-identity';
import {
	addDeck,
	addPlayer,
	createStandalone,
	mlaRunScore,
	settleMlaRuns,
	updateRecordGeneral,
	updateStandaloneMla,
	type DeckInvestigator,
	type StandaloneRecord
} from '$lib/database/document';
import { databaseWithPlayer } from '$lib/database/test-database';
import type { ProfilePayload } from '$lib/profile/profile-types';
import { stripPayload } from '$lib/profile/strip-payload';
import { buildMajorLeagueArkham, type MajorLeagueArkhamPlay } from './major-league-arkham';
import { mlaRunIssues } from './mla-rules';
import {
	mlaChaosBag,
	mlaGhostRanking,
	mlaMetricCount,
	mlaMetrics,
	mlaRound,
	mlaRunTitle,
	mlaStageRounds
} from './mla-rounds';

function run(match = 'rr1', doc = databaseWithPlayer({ name: 'Anna' })) {
	const info = mlaRound(1, match)!;
	const s = createStandalone(doc, {
		source: info.source,
		campaignCode: info.campaignCode,
		scenario: info.scenario,
		title: mlaRunTitle(info),
		majorLeagueArkham: { season: 1, match },
		chaosBag: mlaChaosBag(info) ?? undefined
	});
	return { doc, id: s.id, record: () => doc.standalones.find((r) => r.id === s.id)! };
}

const deck = (slots: Record<string, number>) => [
	{ sequenceIndex: 0, ahdbJson: JSON.stringify({ slots }) }
];

describe('Major League Arkham rounds', () => {
	it('every season 1 round opens a scenario a Standalone Archive can load, with its box', () => {
		const rounds = mlaStageRounds(1).flatMap((s) => s.rounds);
		expect(rounds.map((r) => [r.match, r.source, r.campaignCode, r.scenario])).toEqual([
			['rr1', 'campaign', 'ptc', 'curtain_call'],
			['rr2', 'campaign', 'tdea', 'the_search_for_kadath'],
			['rr3', 'campaign', 'tcu', 'the_wages_of_sin'],
			['elimination', 'campaign', 'tfa', 'the_depths_of_yoth'],
			['finals-1', 'pack', 'side', 'the_eternal_slumber'],
			['finals-2', 'pack', 'side', 'the_nights_usurper']
		]);
		for (const r of rounds) {
			expect(r.product, r.match).not.toBeNull();
			expect(mlaChaosBag(r), r.match).not.toBeNull();
		}
	});

	it("plays The Wages of Sin with its Standalone Mode Instructions' bag", () => {
		expect(mlaChaosBag(mlaRound(1, 'rr3')!)).toEqual({
			'0': 2,
			'+1': 1,
			'-1': 2,
			'-2': 2,
			'-3': 1,
			'-4': 1,
			skull: 2,
			cultist: 1,
			tablet: 1,
			elder_thing: 1,
			auto_fail: 1,
			elder_sign: 1
		});
	});

	it('counts a metric in its own steps, a penalty below zero', () => {
		const taken = mlaMetrics(1, 'finals-1').find((m) => m.id === 'taken')!;
		expect([taken.pointsEach, taken.maxCount]).toEqual([-1, 2]);
		expect(mlaMetricCount(taken, -2)).toBe(2);
		const bravery = mlaMetrics(1, 'elimination').find((m) => m.id === 'bravery')!;
		expect(mlaMetricCount(bravery, 2)).toBe(1);
		expect(mlaMetricCount(bravery, undefined)).toBe(0);
	});
});

describe('an MLA run in the archive', () => {
	it('starts titled for its season and round, with no points and its round chaos bag', () => {
		const { record } = run('rr3');
		expect(record().title).toBe('MLA Season 1 - Round Robin Match 3');
		expect(record().majorLeagueArkham).toEqual({ season: 1, match: 'rr3', points: {} });
		expect(record().logs.find((e) => e.key === 'skull')?.args[0].value).toBe('2');
	});

	it('scores the sum of its points and stores no zero points', () => {
		const { doc, id, record } = run();
		updateStandaloneMla(doc, id, { metric: 'victory', points: 7 });
		updateStandaloneMla(doc, id, { metric: 'speed', points: 1 });
		expect(mlaRunScore(record().majorLeagueArkham!)).toBe(8);
		updateStandaloneMla(doc, id, { metric: 'speed', points: 0 });
		expect(record().majorLeagueArkham?.points).toEqual({ victory: 7 });
	});

	it('counts as 2 players with two players on its 2 decks, a two-handed solo with one', () => {
		const { doc, id, record } = run();
		const anna = doc.players[0].playerCode;
		const bryn = addPlayer(doc, { name: 'Bryn' }).playerCode;
		addDeck(doc, id, { ownerCode: anna, investigator: '01001', versions: [] });
		settleMlaRuns(doc);
		expect([record().playerCount, record().multiHanded]).toEqual(['auto', undefined]);
		addDeck(doc, id, { ownerCode: bryn, investigator: '01002', versions: [] });
		settleMlaRuns(doc);
		expect([record().playerCount, record().multiHanded]).toEqual([2, undefined]);

		const solo = run();
		addDeck(solo.doc, solo.id, { ownerCode: anna, investigator: '01001', versions: [] });
		addDeck(solo.doc, solo.id, { ownerCode: anna, investigator: '01002', versions: [] });
		expect(settleMlaRuns(solo.doc)).toBe(true);
		expect([solo.record().playerCount, solo.record().multiHanded]).toEqual([1, true]);
		expect(settleMlaRuns(solo.doc)).toBe(false);
	});
});

describe("an MLA run against its season's rules", () => {
	const kinds = (r: StandaloneRecord) => mlaRunIssues(r).map((i) => i.kind);

	it('wants exactly 2 decks, each with its player', () => {
		const { doc, id, record } = run();
		expect(kinds(record())).toEqual(['decks']);
		addDeck(doc, id, { ownerCode: null, investigator: '01001', versions: [] });
		addDeck(doc, id, { ownerCode: null, investigator: '01002', versions: [] });
		expect(kinds(record())).toEqual(['owners']);
	});

	it("takes the season's investigators in any reprint, never another or a parallel side", () => {
		const { doc, id, record } = run();
		const anna = doc.players[0].playerCode;
		addDeck(doc, id, { ownerCode: anna, investigator: '01501', versions: [] });
		addDeck(doc, id, { ownerCode: anna, investigator: '01003', versions: [] });
		expect(mlaRunIssues(record())).toEqual([{ kind: 'investigator', investigator: '01003' }]);

		const parallel = run();
		const roland: DeckInvestigator = {
			investigatorCode: '01001',
			alternateFrontCode: '90024',
			alternateBackCode: null,
			factionSelected: null,
			faction1: null,
			faction2: null,
			optionSelected: null,
			deckSizeSelected: null
		};
		addDeck(parallel.doc, parallel.id, { ownerCode: anna, investigator: roland, versions: [] });
		expect(kinds(parallel.record())).toContain('parallel');
	});

	it("names the cards outside the pool and the basic weaknesses that aren't the fixed one", () => {
		const pool = new Set(mlaPoolCodes(1).map(canonCardCode));
		const outside = getAllCards().find(
			(c) =>
				card.deckbuildingPlayerCardsFilter(c) &&
				c.subtypeCode === undefined &&
				!pool.has(canonCardCode(c.code))
		)!.code;
		const inside = mlaPoolCodes(1).find((c) => c !== '01001')!;
		const { doc, id, record } = run();
		const anna = doc.players[0].playerCode;
		// Roland's fixed basic weakness this season is 09124, so Paranoia (01097) is not his; Daisy's
		// in the round robin is 03041.
		addDeck(doc, id, {
			ownerCode: anna,
			investigator: '01001',
			versions: deck({ [inside]: 1, [outside]: 1, '09124': 1, '01097': 1 })
		});
		addDeck(doc, id, { ownerCode: anna, investigator: '01002', versions: deck({ [inside]: 1 }) });
		expect(mlaRunIssues(record())).toEqual([
			{ kind: 'pool', investigator: '01001', cards: [outside] },
			{ kind: 'weakness', investigator: '01001', cards: ['01097'] },
			{ kind: 'missingWeakness', investigator: '01002', card: '03041' }
		]);
	});
});

describe('Major League Arkham in a profile', () => {
	const doc = databaseWithPlayer({ name: 'Anna' });
	const anna = doc.players[0].playerCode;
	const bryn = addPlayer(doc, { name: 'Bryn' }).playerCode;

	function runs(): StandaloneRecord[] {
		const sample: { date: number; points: Record<string, number> }[] = [
			{ date: 3, points: { victory: 12, speed: 1, shortcut: 1, endurance: 1 } },
			{ date: 2, points: { victory: 15, endurance: 2, a_new_emissary: 1 } },
			{ date: 1, points: { victory: 15 } },
			{ date: 4, points: { victory: 9, endurance: 2 } },
			{ date: 5, points: {} }
		];
		return sample.map(({ date, points }) => {
			const r = run('rr1', doc);
			addDeck(r.doc, r.id, { ownerCode: bryn, investigator: '01002', versions: [] });
			addDeck(r.doc, r.id, { ownerCode: anna, investigator: '01001', versions: [] });
			updateRecordGeneral(r.doc, r.id, { finishDate: date });
			for (const [metric, n] of Object.entries(points))
				updateStandaloneMla(r.doc, r.id, { metric, points: n });
			return r.record();
		});
	}

	it('keeps the best three runs, a tie going to the earlier one', () => {
		const [season] = buildMajorLeagueArkham(doc, runs());
		const rr1 = season.rounds.find((r) => r.match === 'rr1')!;
		expect([season.plays, rr1.plays]).toEqual([5, 5]);
		expect(rr1.best.map((p) => [p.score, p.date])).toEqual([
			[18, 2],
			[15, 1],
			[15, 3]
		]);
	});

	it('seats its players 1P then 2P in the order they are listed, with their investigators', () => {
		const [season] = buildMajorLeagueArkham(doc, runs());
		expect(season.rounds[0].best[0].players).toMatchObject([
			{ name: 'Anna', investigator: '01001' },
			{ name: 'Bryn', investigator: '01002' }
		]);
		const icons = doc.players.map((p) => p.iconCardCode);
		expect(season.rounds[0].best[0].players.map((p) => p.iconCardCode)).toEqual(icons);
	});

	/** A run whose 1P deck has a list with a long description, and whose 2P deck has none. */
	function deckedRun(): StandaloneRecord {
		const r = run('rr1', doc);
		const inside = mlaPoolCodes(1).find((c) => c !== '01001')!;
		// Roland's fixed basic weakness this season is 09124.
		const ahdb = {
			name: 'Roland Sealed',
			description_md: 'x'.repeat(2500),
			date_creation: '2026-01-02T03:04:05',
			slots: { [inside]: 1, '09124': 1 },
			sideSlots: {},
			ignoreDeckLimitSlots: {},
			meta: '',
			taboo_id: 10
		};
		addDeck(r.doc, r.id, {
			ownerCode: anna,
			investigator: '01001',
			versions: [{ sequenceIndex: 0, ahdbJson: JSON.stringify(ahdb) }]
		});
		addDeck(r.doc, r.id, { ownerCode: bryn, investigator: '01002', versions: [] });
		updateStandaloneMla(r.doc, r.id, { metric: 'victory', points: 3 });
		return r.record();
	}

	it("keeps a best run's deck lists, the description cut to 2000 characters", () => {
		const [season] = buildMajorLeagueArkham(doc, [deckedRun()]);
		const [roland, daisy] = season.rounds[0].best[0].players;
		expect(roland.deck).toMatchObject({ name: 'Roland Sealed', tabooId: 10 });
		expect(roland.deck?.slots['09124']).toBe(1);
		expect(roland.deck?.description).toBe(`${'x'.repeat(2000)}...`);
		expect(JSON.stringify(roland.deck)).not.toContain('2026-01-02');
		expect(daisy.deck).toBeUndefined();
	});

	it('strips its deck names and descriptions with the deck names, and its decks where the profile keeps decks closed', () => {
		const payload = {
			campaigns: [],
			calendar: [],
			usedOnce: {},
			deckHistory: [],
			insightDecks: [],
			majorLeagueArkham: buildMajorLeagueArkham(doc, [deckedRun()])
		} as unknown as ProfilePayload;
		const options = {
			stripCampaignNames: false,
			stripDeckNames: true,
			dateDetail: 'day',
			showCountedDecks: true,
			showCountedPlays: true
		} as const;
		const deckOf = (p: ProfilePayload) => p.majorLeagueArkham[0].rounds[0].best[0].players[0].deck;
		expect(deckOf(stripPayload(payload, options))).toMatchObject({
			name: null,
			description: '',
			tabooId: 10
		});
		expect(
			deckOf(stripPayload(payload, { ...options, stripDeckNames: false, showCountedDecks: false }))
		).toBeUndefined();
	});

	it("leaves out a run that breaks its season's rules until it is fixed", () => {
		const broken = runs()[0];
		const third = { ...broken.decks[0], id: 'third' };
		const withThird = { ...broken, decks: [...broken.decks, third] };
		expect(buildMajorLeagueArkham(doc, [withThird])).toEqual([]);
		expect(buildMajorLeagueArkham(doc, [broken])[0].plays).toBe(1);
	});

	it('takes the most points each metric got, a metric with none at 0', () => {
		const [season] = buildMajorLeagueArkham(doc, runs());
		const rr1 = season.rounds.find((r) => r.match === 'rr1')!;
		expect(rr1.metricBest).toMatchObject({ victory: 15, endurance: 2, speed: 1, secret: 0 });
	});

	it("places the best score among the league's teams", () => {
		const [season] = buildMajorLeagueArkham(doc, runs());
		const rr1 = season.rounds.find((r) => r.match === 'rr1')!;
		const totals = mlaResults(1, 'rr1').map((t) => t.total);
		expect(rr1.leaguePlaces).toBe(totals.length + 1);
		expect(rr1.leagueRank).toBe(1 + totals.filter((t) => t > 18).length);
		const unplayed = season.rounds.find((r) => r.match === 'elimination')!;
		expect([unplayed.plays, unplayed.leagueRank, unplayed.best]).toEqual([0, null, []]);
	});

	it('lists every round of a season played, in play order, and no season not played', () => {
		const seasons = buildMajorLeagueArkham(doc, runs());
		expect(seasons.map((s) => s.season)).toEqual([1]);
		expect(seasons[0].rounds.map((r) => r.match)).toEqual([
			'rr1',
			'rr2',
			'rr3',
			'elimination',
			'finals-1',
			'finals-2'
		]);
		expect(buildMajorLeagueArkham(doc, [])).toEqual([]);
	});
});

describe("a round's ghost ranking", () => {
	it('names each team and its players, and puts a run tied with a ghost before it at its place', () => {
		const ghosts = mlaResults(1, 'rr1');
		const tied = ghosts[1].total;
		const play: MajorLeagueArkhamPlay = {
			date: null,
			score: tied,
			points: {},
			players: [
				{ name: 'Anna', investigator: '01001' },
				{ name: 'Bryn', investigator: '01002' }
			]
		};
		const rows = mlaGhostRanking(1, 'rr1', { team: 'Anna', play });
		expect(rows).toHaveLength(ghosts.length + 1);
		const mine = rows.findIndex((r) => r.mine);
		expect(rows[mine]).toMatchObject({
			team: 'Anna',
			place: 1 + ghosts.filter((g) => g.total > tied).length
		});
		expect(rows[mine + 1]).toMatchObject({ mine: false, score: tied, place: rows[mine].place });
		expect(rows.map((r) => r.score)).toEqual(rows.map((r) => r.score).sort((a, b) => b - a));

		const teams = mlaSeason(1)!.teams;
		const first = rows.find((r) => !r.mine)!;
		const team = teams.find((t) => t.id === first.key)!;
		expect(first.team).toBe(team.name);
		expect(first.players.map((p) => p.name)).toEqual(
			ghosts[0].players.map((p) => team.players.find((x) => x.id === p.player)!.name)
		);
		expect(rows.every((r) => r.players.every((p) => p.investigator))).toBe(true);
		expect(rows.filter((r) => !r.mine).every((r) => r.players.every((p) => p.avatarUrl))).toBe(
			true
		);
		// Every team's decks are in the package, played on the season's taboo list (010, id 10).
		expect(
			rows.filter((r) => !r.mine).every((r) => r.players.every((p) => p.deck?.tabooId === 10))
		).toBe(true);
	});
});
