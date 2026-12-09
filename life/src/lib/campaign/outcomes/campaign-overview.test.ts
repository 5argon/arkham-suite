import { describe, expect, it } from 'vitest';
import type { Product } from '@5argon/arkham-kohaku';
import { campaignOverview, overviewSummary } from './campaign-overview';
import type { ProfileCampaign } from '$lib/profile/profile-types';
import type { CampaignEndings, ClearGridRow, WinLossRecord } from './clear-status';

const row = (family: string, plays: number): ClearGridRow => ({
	family,
	name: family.toUpperCase(),
	byDifficulty: {},
	plays,
	product: family as Product
});

type Tier = { plays: number; wins: number; best?: number };
const record = (
	family: string,
	byDifficulty: Record<string, Tier>,
	returnTo?: Record<string, { plays: number; wins: number }>
): WinLossRecord => ({
	family,
	name: family,
	plays: 0,
	wins: 0,
	losses: 0,
	special: 0,
	best: 0,
	inProgress: 0,
	byDifficulty: Object.fromEntries(
		Object.entries(byDifficulty).map(([t, v]) => [
			t,
			{ plays: v.plays, wins: v.wins, losses: v.plays - v.wins, special: 0, best: v.best ?? 0 }
		])
	),
	...(returnTo ? { returnTo: { plays: 0, wins: 0, byDifficulty: returnTo } } : {})
});

const endings: CampaignEndings[] = [
	{
		family: 'dwl',
		name: 'dwl',
		endings: [
			{
				key: 'loss',
				text: 'lost',
				kind: 'loss',
				tally: { total: 1, byDifficulty: { standard: 1 } }
			},
			{ key: 'win', text: 'won', kind: 'win', tally: { total: 1, byDifficulty: { standard: 1 } } },
			{ key: 'best', text: 'best', kind: 'best', tally: { total: 1, byDifficulty: { hard: 1 } } },
			{ key: 'never', text: 'never', kind: 'win', tally: { total: 0, byDifficulty: {} } }
		]
	}
];

const rows = [row('dwl', 3), row('ptc', 1), row('tfa', 0)];
const winLoss = [
	record(
		'dwl',
		{ standard: { plays: 2, wins: 1 }, hard: { plays: 1, wins: 1, best: 1 } },
		{ standard: { plays: 1, wins: 0 } }
	),
	record('ptc', { standard: { plays: 1, wins: 1, best: 1 } })
];
const tiers = ['standard', 'hard'] as const;

describe('campaignOverview', () => {
	it('shows every tracked campaign, each with its chapter', () => {
		const tiles = campaignOverview(rows, winLoss, endings, [...tiers]);
		expect(tiles.map((t) => t.family)).toEqual(['dwl', 'ptc', 'tfa']);
		expect(tiles[0].group).toBe('chapterOne');
	});

	it('combines the tracked difficulties, marking the hardest won', () => {
		const [dwl, ptc, tfa] = campaignOverview(rows, winLoss, endings, [...tiers]);
		expect(dwl).toMatchObject({ plays: 3, wins: 2, lit: true, topTier: 'hard', bestReached: true });
		expect(dwl.returnTo).toEqual({ plays: 1, wins: 0 });
		expect(ptc).toMatchObject({
			lit: true,
			topTier: 'standard',
			bestReached: true,
			returnTo: null
		});
		expect(tfa).toMatchObject({ plays: 0, wins: 0, lit: false, topTier: null, bestReached: false });
	});

	it('lists every ending, reached or not, best kind first', () => {
		const [dwl] = campaignOverview(rows, winLoss, endings, [...tiers]);
		expect(dwl.endings.map((e) => [e.kind, e.count])).toEqual([
			['best', 1],
			['win', 1],
			['win', 0],
			['loss', 1]
		]);
	});

	it('narrows to one difficulty', () => {
		const [dwl, ptc] = campaignOverview(rows, winLoss, endings, [...tiers], 'standard');
		expect(dwl).toMatchObject({ plays: 2, wins: 1, topTier: 'standard', bestReached: false });
		expect(dwl.endings.find((e) => e.kind === 'best')?.count).toBe(0);
		expect(ptc.lit).toBe(true);
		const hard = campaignOverview(rows, winLoss, endings, [...tiers], 'hard');
		expect(hard[0].returnTo).toEqual({ plays: 0, wins: 0 });
		expect(hard[1]).toMatchObject({ plays: 0, lit: false });
	});
});

describe('overviewSummary', () => {
	const campaign = (
		difficulty: 'standard' | 'hard',
		playerCount: number | null,
		startDate: number | null,
		finishDate: number | null,
		draft = false
	): ProfileCampaign => ({
		id: `${difficulty}${startDate}`,
		title: '',
		campaignCode: 'dwl',
		difficulty,
		playerCount,
		startDate,
		finishDate,
		draft,
		players: []
	});
	const campaigns = [
		campaign('standard', 4, 100, 200),
		campaign('standard', 2, null, 300),
		campaign('hard', 4, 50, null),
		campaign('hard', 1, 10, 20, true)
	];

	it('counts started campaigns, their span, difficulties, ending levels and player counts', () => {
		const s = overviewSummary(campaigns, winLoss, [...tiers]);
		expect(s).toMatchObject({ started: 3, first: 50, latest: 300 });
		expect(s.byDifficulty).toEqual({ standard: 2, hard: 1 });
		// dwl: standard 2 plays 1 win; hard 1 play 1 win (best). ptc: standard 1 win (best).
		expect(s.levels).toEqual({ best: 2, win: 1, special: 0, loss: 1 });
		expect(s.byPlayers).toEqual([
			{ players: 2, multiHanded: false, count: 1 },
			{ players: 4, multiHanded: false, count: 2 }
		]);
	});

	it('counts a 2-handed solo as a 2-player play, and one without numbered hands apart', () => {
		const s = overviewSummary(
			[
				campaign('standard', 2, 1, 2),
				{ ...campaign('standard', 1, 3, 4), multiHanded: true, hands: 2 },
				{ ...campaign('standard', 1, 5, 6), multiHanded: true },
				campaign('standard', 1, 7, 8)
			],
			winLoss,
			[...tiers]
		);
		expect(s.byPlayers).toEqual([
			{ players: 1, multiHanded: false, count: 1 },
			{ players: 1, multiHanded: true, count: 1 },
			{ players: 2, multiHanded: false, count: 2 }
		]);
	});

	it('follows the difficulty in view, except the per-difficulty counts', () => {
		const s = overviewSummary(campaigns, winLoss, [...tiers], 'hard');
		expect(s).toMatchObject({ started: 1, first: 50, latest: 50 });
		expect(s.byDifficulty).toEqual({ standard: 2, hard: 1 });
		expect(s.levels).toEqual({ best: 1, win: 0, special: 0, loss: 0 });
	});
});
