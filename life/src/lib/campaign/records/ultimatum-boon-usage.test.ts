import { describe, expect, it, vi } from 'vitest';
import type { CampaignRecord } from './campaign-record';
import { buildRefractionUsage, buildUltimatumBoonUsage } from './ultimatum-boon-usage';

// A play's campaign ending, read here off the record instead of its logs.
vi.mock('../outcomes/clear-status', async (original) => ({
	...(await original<typeof import('../outcomes/clear-status')>()),
	playEnding: (_log: unknown, recorded: { ending?: string }) =>
		recorded.ending ? { key: recorded.ending, kind: 'win' } : null
}));

const OFF = { ultimatum: false, boon: false };
const RESOLUTIONS = { resolutions: { ultimatum: true, boon: true }, outcomes: OFF };
const NOTHING = { resolutions: OFF, outcomes: OFF };

const play = (
	campaignId: string,
	campaignCode: string,
	had: {
		ultimatums?: string[];
		boons?: string[];
		resolutions?: Record<string, string>;
		ending?: string;
		difficulty?: string;
		finishDate?: number;
	} = {}
): CampaignRecord =>
	({
		campaignId,
		campaignCode,
		recorded: {
			ultimatums: had.ultimatums ?? [],
			difficulty: had.difficulty ?? 'standard',
			ending: had.ending
		},
		boons: had.boons ?? [],
		scenarioResolutions: had.resolutions ?? {},
		finishDate: had.finishDate ?? null,
		playIndex: campaignId.charCodeAt(0) - 'a'.charCodeAt(0)
	}) as unknown as CampaignRecord;

describe('the Ultimatums and Boons used', () => {
	const plays = [
		play('a', 'tdc', { ultimatums: ['ultimatum_of_agony', 'ultimatum_of_the_sleeper'] }),
		play('b', 'dwl', { ultimatums: ['ultimatum_of_agony'], boons: ['boon_of_athena'] }),
		play('c', 'ptc', { boons: ['boon_of_hermes'] })
	];

	it('lists each general one with its campaigns, most used first, never a Refraction', () => {
		expect(buildUltimatumBoonUsage(plays, { ultimatums: true, boons: true })).toEqual([
			{
				id: 'ultimatum_of_agony',
				kind: 'ultimatum',
				tally: { total: 2, byDifficulty: { standard: 2 }, plays: [0, 1] },
				recent: ['a', 'b']
			},
			{
				id: 'boon_of_athena',
				kind: 'boon',
				tally: { total: 1, byDifficulty: { standard: 1 }, plays: [1] },
				recent: ['b']
			},
			{
				id: 'boon_of_hermes',
				kind: 'boon',
				tally: { total: 1, byDifficulty: { standard: 1 }, plays: [2] },
				recent: ['c']
			}
		]);
	});

	it('counts every campaign by difficulty but keeps only the latest three, newest first', () => {
		const many = ['a', 'b', 'c', 'd', 'e', 'f', 'g'].map((id, i) =>
			play(id, 'dwl', {
				ultimatums: ['ultimatum_of_agony'],
				difficulty: i < 2 ? 'hard' : 'standard',
				finishDate: i === 6 ? undefined : 1000 + i
			})
		);
		const [agony] = buildUltimatumBoonUsage(many, { ultimatums: true, boons: true });
		expect(agony.tally).toEqual({
			total: 7,
			byDifficulty: { hard: 2, standard: 5 },
			plays: [0, 1, 2, 3, 4, 5, 6]
		});
		// The undated one, recorded last, goes after every dated one.
		expect(agony.recent).toEqual(['f', 'e', 'd']);
	});

	it('keeps only the kinds shown', () => {
		expect(
			buildUltimatumBoonUsage(plays, { ultimatums: false, boons: true }).map((u) => u.id)
		).toEqual(['boon_of_athena', 'boon_of_hermes']);
		expect(buildUltimatumBoonUsage(plays, { ultimatums: false, boons: false })).toEqual([]);
	});
});

describe('the Refractions used', () => {
	it("lists every one of a campaign's, used or not, in the campaign's order", () => {
		const usage = buildRefractionUsage([play('a', 'tdc')], false, NOTHING);
		expect(usage.tdc.map((u) => [u.id, u.scenario ?? null, u.tally.total])).toEqual([
			['ultimatum_of_spoilage', null, 0],
			['ultimatum_of_the_sleeper', 'the_doom_of_arkham_part_2', 0]
		]);
	});

	it("counts a scenario's own only in plays that reached that scenario", () => {
		const plays = [
			play('a', 'tdc', {
				ultimatums: ['ultimatum_of_the_sleeper'],
				resolutions: { the_doom_of_arkham_part_2: 'R2' }
			}),
			// Picked, but the campaign ended before The Doom of Arkham.
			play('b', 'tdc', { ultimatums: ['ultimatum_of_the_sleeper'] }),
			play('c', 'tdc', { ultimatums: ['ultimatum_of_spoilage'] })
		];
		const usage = buildRefractionUsage(plays, false, RESOLUTIONS);
		const of = (id: string) => usage.tdc.find((u) => u.id === id)!;
		expect(of('ultimatum_of_the_sleeper').tally.plays).toEqual([0]);
		expect(of('ultimatum_of_the_sleeper').resolutions).toEqual({ R2: 1 });
		// A whole-campaign one counts every play that had it, and keeps no resolutions.
		expect(of('ultimatum_of_spoilage').tally.plays).toEqual([2]);
		expect(of('ultimatum_of_spoilage').resolutions).toBeUndefined();
	});

	it('leaves the resolutions out unless tracked, and skips a campaign with no Refractions', () => {
		const usage = buildRefractionUsage(
			[
				play('a', 'tdc', {
					ultimatums: ['ultimatum_of_the_sleeper'],
					resolutions: { the_doom_of_arkham_part_2: 'R1' }
				}),
				play('b', 'notz')
			],
			false,
			NOTHING
		);
		expect(usage.tdc.find((u) => u.id === 'ultimatum_of_the_sleeper')?.resolutions).toBeUndefined();
		expect(usage.notz).toBeUndefined();
	});

	it('keeps the resolutions only for the kinds tracked', () => {
		const plays = [
			play('a', 'tdc', {
				ultimatums: ['ultimatum_of_the_sleeper'],
				resolutions: { the_doom_of_arkham_part_2: 'R2' }
			}),
			play('b', 'fhv', { boons: ['boon_of_bliss'], resolutions: { fate_of_the_vale: 'R1' } })
		];
		const usage = buildRefractionUsage(plays, false, {
			resolutions: { ultimatum: false, boon: true },
			outcomes: OFF
		});
		expect(usage.tdc.find((u) => u.id === 'ultimatum_of_the_sleeper')?.resolutions).toBeUndefined();
		expect(usage.fhv.find((u) => u.id === 'boon_of_bliss')?.resolutions).toEqual({ R1: 1 });
	});

	it("counts a Boon among the play's Boons", () => {
		const usage = buildRefractionUsage(
			[play('a', 'fhv', { boons: ['boon_of_the_dance'] })],
			false,
			NOTHING
		);
		expect(usage.fhv.find((u) => u.id === 'boon_of_the_dance')?.tally.plays).toEqual([0]);
	});

	it('counts the campaign endings reached under the whole-campaign ones of the kinds tracked', () => {
		const plays = [
			play('a', 'fhv', { boons: ['boon_of_the_dance'], ending: 'won' }),
			play('b', 'tdc', {
				ultimatums: ['ultimatum_of_spoilage', 'ultimatum_of_the_sleeper'],
				ending: 'won',
				resolutions: { the_doom_of_arkham_part_2: 'R2' }
			}),
			play('c', 'tdc', {
				ultimatums: ['ultimatum_of_spoilage'],
				ending: 'won',
				difficulty: 'hard'
			}),
			play('d', 'tdc', { ultimatums: ['ultimatum_of_spoilage'] })
		];
		const usage = buildRefractionUsage(plays, false, {
			resolutions: OFF,
			outcomes: { ultimatum: true, boon: false }
		});
		expect(usage.tdc.find((u) => u.id === 'ultimatum_of_spoilage')?.endings).toEqual({
			won: { total: 2, byDifficulty: { standard: 1, hard: 1 }, plays: [1, 2] }
		});
		// A scenario's own never tracks the campaign's endings, used or not.
		expect(usage.tdc.find((u) => u.id === 'ultimatum_of_the_sleeper')?.endings).toBeUndefined();
		// Boons aren't tracked.
		expect(usage.fhv.find((u) => u.id === 'boon_of_the_dance')?.endings).toBeUndefined();
	});
});
