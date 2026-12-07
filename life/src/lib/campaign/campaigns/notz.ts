/** The Night of the Zealot: The Gathering, the Midnight Masks manhunt, the finale, and Core-Set-only clears. */
import { orderedDifficulties } from '../utils/difficulty';
import type { Tally } from '../utils/tally';
import { bumpTally, emptyTally, ensureTally } from '../utils/tally';
import { bestPerTier, tallyNotes, tallyPlays, type Play } from '../records/play';
import {
	defineCampaignBuilder,
	tallyFinaleEndings,
	type CampaignBlobBase,
	type FinaleEnding,
	type FinaleEndingRule
} from './define';

/** The six unique Cultists of The Midnight Masks, in encounter order. */
export const NOTZ_CULTISTS = ['01137', '01138', '01139', '01140', '01141', '01121b'] as const;
export const NOTZ_LITA_CODE = '01117';
export const NOTZ_GHOUL_PRIEST_CODE = '01116';
export const NOTZ_UMORDHOTH_CODE = '01157';

const GHOUL_PRIEST_ALIVE = 'ghoul_priest_alive';
/** The Devourer Below's endings, best first. */
const DEVOURER_ENDINGS: FinaleEndingRule[] = [
	{ id: 'repelled', resolutions: ['R2'], ending: 'umordhoth_repelled' },
	{ id: 'ritual', resolutions: ['R1'], ending: 'ritual_broken' },
	{ id: 'sacrifice', resolutions: ['R3'], ending: 'lita_sacrificed' },
	{ id: 'succumbed', resolutions: ['no_resolution'], ending: 'arkham_succumbed' }
];

export interface NotzCultist {
	caught: Tally;
	escaped: Tally;
}

export interface CampaignNotz extends CampaignBlobBase {
	/** Finale won: Umôrdhoth repelled, the ritual broken, or Lita sacrificed. */
	wins: number;
	gathering: {
		houseStanding: Tally;
		houseBurned: Tally;
		/** Reached The Gathering without Lita being forced to find others. */
		litaRecruited: Tally;
		litaFindsOthers: Tally;
	};
	/**
	 * The Ghoul Priest's fate. "The Ghoul Priest is still alive" is recorded when he survives The
	 * Gathering and crossed off when he ends The Midnight Masks in the victory display.
	 */
	ghoulPriest: {
		/** The Gathering recorded without the note. */
		defeatedInGathering: Tally;
		/** The note recorded and crossed off. */
		defeatedInMidnightMasks: Tally;
		/** The note recorded and never crossed off: he is in The Devourer Below's encounter deck. */
		aliveInDevourerBelow: Tally;
	};
	midnightMasks: {
		pastMidnight: Tally;
		/** Keyed by {@link NOTZ_CULTISTS} code. */
		perCultist: Record<string, NotzCultist>;
		totalInterrogated: number;
		totalEscaped: number;
		/** The most cultists interrogated in one play, per difficulty in difficulty order;
		 *  difficulties with no catch are left out. */
		bestHaul: { difficulty: string; caught: number }[];
	};
	devourerBelow: {
		/** Best first. */
		endings: FinaleEnding[];
		/**
		 * The cultists that got away from The Midnight Masks are shuffled into The Devourer Below's
		 * encounter deck: the most and fewest of them in one play that reached the finale.
		 */
		cultists: { most: number; fewest: number } | null;
	};
	purist: {
		/** Wins whose subject decks held only Core / Revised Core / Core 2026 cards with a
		 *  non-parallel investigator. */
		coreOnlyClears: Tally;
		/** The investigators of those clears, most clears first. */
		investigators: { code: string; clears: Tally }[];
	};
}

export const buildNotz = defineCampaignBuilder<CampaignNotz>('notz', (plays, log) => {
	const reachedGathering = (p: Play) => p.has('house_standing') || p.has('house_burned');
	const reachedDevourer = (p: Play) => DEVOURER_ENDINGS.some((e) => p.has(e.ending));
	const ghoulCrossed = (p: Play) => p.crossed(GHOUL_PRIEST_ALIVE);

	const perCultist: Record<string, NotzCultist> = {};
	for (const code of NOTZ_CULTISTS)
		perCultist[code] = { caught: emptyTally(), escaped: emptyTally() };
	const cultist = (code: string) =>
		(perCultist[code] ??= { caught: emptyTally(), escaped: emptyTally() });
	const bestByDifficulty = bestPerTier(plays, (p) => p.items('cultists_interrogated').size);
	let totalInterrogated = 0;
	let totalEscaped = 0;
	const devourerCultists: number[] = [];

	const coreOnlyClears = emptyTally();
	const investigators: Record<string, Tally> = {};
	let wins = 0;

	for (const p of plays) {
		const caught = p.items('cultists_interrogated');
		const gotAway = p.items('cultists_escaped');
		for (const code of caught) bumpTally(cultist(code).caught, p.difficulty);
		for (const code of gotAway) bumpTally(cultist(code).escaped, p.difficulty);
		totalInterrogated += caught.size;
		totalEscaped += gotAway.size;
		if (reachedDevourer(p)) devourerCultists.push(gotAway.size);

		// campaign-data marks `lita_sacrificed` with no win outcome, so `isCleared` would miss it.
		if (!(p.has('umordhoth_repelled') || p.has('ritual_broken') || p.has('lita_sacrificed')))
			continue;
		wins += 1;
		if (!p.rec.coreOnly) continue;
		bumpTally(coreOnlyClears, p.difficulty);
		for (const code of p.rec.subjectInvestigators ?? [])
			bumpTally(ensureTally(investigators, code), p.difficulty);
	}

	return {
		wins,
		gathering: {
			...tallyNotes(plays, {
				houseStanding: 'house_standing',
				houseBurned: 'house_burned',
				litaFindsOthers: 'lita_finds_others'
			}),
			litaRecruited: tallyPlays(plays, (p) => reachedGathering(p) && !p.has('lita_finds_others'))
		},
		ghoulPriest: {
			defeatedInGathering: tallyPlays(
				plays,
				(p) => reachedGathering(p) && !p.has(GHOUL_PRIEST_ALIVE)
			),
			defeatedInMidnightMasks: tallyPlays(
				plays,
				(p) => p.has(GHOUL_PRIEST_ALIVE) && ghoulCrossed(p)
			),
			aliveInDevourerBelow: tallyPlays(plays, (p) => p.has(GHOUL_PRIEST_ALIVE) && !ghoulCrossed(p))
		},
		midnightMasks: {
			pastMidnight: tallyPlays(plays, (p) => p.has('past_midnight')),
			perCultist,
			totalInterrogated,
			totalEscaped,
			bestHaul: orderedDifficulties(bestByDifficulty)
				.filter((difficulty) => bestByDifficulty[difficulty] > 0)
				.map((difficulty) => ({ difficulty, caught: bestByDifficulty[difficulty] }))
		},
		devourerBelow: {
			endings: tallyFinaleEndings(plays, log, DEVOURER_ENDINGS),
			cultists: devourerCultists.length
				? { most: Math.max(...devourerCultists), fewest: Math.min(...devourerCultists) }
				: null
		},
		purist: {
			coreOnlyClears,
			investigators: Object.entries(investigators)
				.map(([code, clears]) => ({ code, clears }))
				.sort((a, b) => b.clears.total - a.clears.total)
		}
	};
});
