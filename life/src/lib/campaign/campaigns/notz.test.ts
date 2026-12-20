import { describe, expect, it } from 'vitest';
import type { RecordedCampaignState } from '@5argon/arkham-campaign-data';
import type { CampaignRecord } from '../records/campaign-record';
import { buildNotz } from './notz';

const k = (id: string) => `campaign_notes.${id}`;

function rec(opts: {
	difficulty?: string;
	logs?: string[];
	crossed?: string[];
	interrogated?: string[];
	escaped?: string[];
	coreOnly?: boolean;
	inv?: string[];
}): CampaignRecord {
	const recorded: RecordedCampaignState = {
		difficulty: opts.difficulty ?? 'standard',
		recordedLogs: new Set((opts.logs ?? []).map(k)),
		crossedLogs: new Set((opts.crossed ?? []).map(k)),
		recordedSectionItems: {
			cultists_interrogated: new Set(opts.interrogated ?? []),
			cultists_escaped: new Set(opts.escaped ?? [])
		}
	};
	return {
		campaignCode: 'notz',
		recorded,
		manual: new Set(),
		coreOnly: opts.coreOnly,
		subjectInvestigators: opts.inv
	};
}

// A: standard, core-only, won (ritual broken); Ghoul Priest survived; caught 2 / escaped 1; past midnight.
const A = rec({
	difficulty: 'standard',
	logs: ['house_standing', 'ghoul_priest_alive', 'past_midnight', 'ritual_broken'],
	interrogated: ['01137', '01138'],
	escaped: ['01139'],
	coreOnly: true,
	inv: ['01001']
});
// B: hard, NOT core-only, won (Umôrdhoth repelled); Ghoul Priest slain (crossed); Lita found others; caught 4.
const B = rec({
	difficulty: 'hard',
	logs: ['house_burned', 'ghoul_priest_alive', 'lita_finds_others', 'umordhoth_repelled'],
	crossed: ['ghoul_priest_alive'],
	interrogated: ['01137', '01138', '01139', '01140'],
	coreOnly: false,
	inv: ['01002']
});
// C: standard, core-only, LOST (Arkham succumbed) — a clear-less run.
const C = rec({
	difficulty: 'standard',
	logs: ['house_standing', 'arkham_succumbed'],
	coreOnly: true,
	inv: ['01001']
});

describe('buildNotz', () => {
	const n = buildNotz([A, B, C])!;

	it('returns a single blob covering every notz record', () => {
		expect(n.plays).toBe(3);
		expect(n.wins).toBe(2); // A + B; C lost
	});

	it('tallies The Gathering per difficulty, with Lita recruited derived from the absence of lita_finds_others', () => {
		expect(n.gathering.houseStanding.total).toBe(2); // A + C
		expect(n.gathering.houseStanding.byDifficulty).toEqual({ standard: 2 });
		expect(n.gathering.houseBurned.total).toBe(1); // B (hard)
		expect(n.gathering.litaRecruited.total).toBe(2); // A + C reached the Gathering without finding others
		expect(n.gathering.litaFindsOthers.total).toBe(1); // B
	});

	it("splits the Ghoul Priest's fate by where he was defeated, if at all", () => {
		expect(n.ghoulPriest.defeatedInGathering.total).toBe(1); // C — the Gathering without the note
		expect(n.ghoulPriest.defeatedInGathering.byDifficulty).toEqual({ standard: 1 });
		expect(n.ghoulPriest.defeatedInMidnightMasks.total).toBe(1); // B — recorded and crossed
		expect(n.ghoulPriest.defeatedInMidnightMasks.byDifficulty).toEqual({ hard: 1 });
		expect(n.ghoulPriest.aliveInDevourerBelow.total).toBe(1); // A — recorded, not crossed
		expect(n.ghoulPriest.aliveInDevourerBelow.byDifficulty).toEqual({ standard: 1 });
	});

	it('tracks the per-cultist manhunt, lifetime totals, and the best single-play haul', () => {
		expect(n.midnightMasks.perCultist['01137'].caught.total).toBe(2); // A + B
		expect(n.midnightMasks.perCultist['01139'].caught.total).toBe(1); // B
		expect(n.midnightMasks.perCultist['01139'].escaped.total).toBe(1); // A
		expect(n.midnightMasks.perCultist['01141'].caught.total).toBe(0); // never seen
		expect(n.midnightMasks.totalInterrogated).toBe(6); // 2 + 4
		expect(n.midnightMasks.totalEscaped).toBe(1);
		expect(
			n.midnightMasks.topInterrogations.map((d) => [d.difficulty, d.plays.map((x) => x.cards)])
		).toEqual([
			['standard', [['01137', '01138']]],
			['hard', [['01137', '01138', '01139', '01140']]]
		]);
		expect(n.midnightMasks.pastMidnight.total).toBe(1);
	});

	it('keeps the 3 plays with the most cultists interrogated per difficulty, the newer first on a tie', () => {
		const play = (id: string, caught: number, date: number) => ({
			...rec({ interrogated: ['01137', '01138', '01139', '01140', '01141'].slice(0, caught) }),
			campaignId: id,
			finishDate: date,
			investigators: ['01001', '01002']
		});
		const top = buildNotz([
			play('a', 1, 10),
			play('b', 3, 40),
			play('c', 3, 20),
			play('d', 2, 30),
			play('e', 0, 50)
		])!.midnightMasks.topInterrogations;
		expect(top).toHaveLength(1);
		expect(top[0].plays.map((x) => [x.campaignId, x.score])).toEqual([
			['b', 3],
			['c', 3],
			['d', 2]
		]);
		expect(top[0].plays[0]).toMatchObject({ investigators: ['01001', '01002'], date: 40 });
	});

	it('tallies the finale endings', () => {
		const reached = Object.fromEntries(n.devourerBelow.endings.map((e) => [e.id, e.tally.total]));
		// B repelled, A broke the ritual, C succumbed.
		expect(reached).toEqual({ repelled: 1, ritual: 1, sacrifice: 0, succumbed: 1 });
		expect(n.devourerBelow.endings.map((e) => [e.kind, e.resolutions])).toEqual([
			['best', ['R2']],
			['win', ['R1']],
			['special', ['R3']],
			['loss', ['no_resolution']]
		]);
	});

	it('counts Lita sacrificed as a special ending, not a win, in the Return-to box too', () => {
		const lita = (campaignCode: string) => ({
			...rec({ logs: ['house_standing', 'lita_sacrificed'], coreOnly: true }),
			campaignCode
		});
		const merged = buildNotz([lita('notz'), lita('rtnotz')])!;
		expect(merged.wins).toBe(0);
		expect(merged.purist.coreOnlyClears.total).toBe(0);
		const sacrifice = merged.devourerBelow.endings.find((e) => e.id === 'sacrifice')!;
		expect(sacrifice.tally.total).toBe(2);
		expect(sacrifice.kind).toBe('special');
	});

	it('ranges the cultists that got away into The Devourer Below over plays that reached it', () => {
		expect(n.devourerBelow.cultists).toEqual({ most: 1, fewest: 0 }); // A 1, B 0, C 0
		const unfinished = rec({ logs: ['house_standing'], escaped: ['01137', '01138', '01139'] });
		expect(buildNotz([unfinished])!.devourerBelow.cultists).toBeNull();
	});

	it('counts only WON, core-only clears in the purist feat (and their investigators)', () => {
		// A: won + core-only ✓. B: won but not core-only ✗. C: core-only but lost ✗.
		expect(n.purist.coreOnlyClears.total).toBe(1);
		expect(n.purist.coreOnlyClears.byDifficulty).toEqual({ standard: 1 });
		expect(n.purist.plays.map((p) => [p.difficulty, p.investigators])).toEqual([
			['standard', ['01001']]
		]);
	});
});
