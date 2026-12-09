/** Random basic weaknesses a scenario's Extra tab records drawn: the `randomized_weakness` card
 *  picker, paired by position with its `randomized_weakness_investigator` bearer picker. */
import { canonCardCode } from '../decks/card-identity';
import type { Play } from './play';
import { subjectPicks } from './subject';
import { bumpTally, ensureTally, recentFirst, type DatedCard, type Tally } from '../utils/tally';

/** A random basic weakness drawn, with its bearer (null when not recorded). */
export interface WeaknessDraw extends DatedCard {
	bearer: string | null;
}

/** The subject's draws in `scenario`: a teammate's draw is left out, an unattributed one kept. */
export function weaknessDraws(p: Play, scenario: string): WeaknessDraw[] {
	return subjectPicks(p, scenario, 'randomized_weakness').map(({ code, investigator }) => ({
		code,
		bearer: investigator,
		finishDate: p.rec.finishDate ?? null,
		campaignId: p.rec.campaignId ?? null
	}));
}

/** Every draw in `scenario`, newest first. */
export const recentWeaknessDraws = (plays: readonly Play[], scenario: string): WeaknessDraw[] =>
	recentFirst(plays.flatMap((p) => weaknessDraws(p, scenario)));

/** The draws of `scenarios` together, by card (reprints folded), each with the plays that drew it. */
export function tallyWeaknessDraws(
	plays: readonly Play[],
	scenarios: readonly string[]
): Record<string, Tally> {
	const out: Record<string, Tally> = {};
	for (const p of plays)
		for (const scenario of scenarios)
			for (const { code } of weaknessDraws(p, scenario))
				bumpTally(ensureTally(out, canonCardCode(code)), p);
	return out;
}
