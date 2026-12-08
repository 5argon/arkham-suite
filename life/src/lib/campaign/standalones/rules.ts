/**
 * The parts most standalone pages share, declared per scenario: how each play ended, and the cards a
 * play can earn. A page's builder tallies them with the rest of its numbers.
 */
import type { EndingKind } from '../outcomes/clear-status';
import { tallyPlays, type Play } from '../records/play';
import { bumpTally, emptyTally, type Tally } from '../utils/tally';

export interface EndingRule {
	id: string;
	kind: EndingKind;
	/** The resolutions that are this ending; the first is the chip shown beside it. */
	resolutions: string[];
	/** Campaign Notes that mean this ending, for a play logged without its resolution; they also word
	 *  it, as the log does. */
	notes?: string[];
	/** Anything else that means this ending, e.g. an Extra answer read after no resolution. */
	when?: (p: Play) => boolean;
	/** Card art beside it. */
	code?: string;
}

/** A card a play can earn: by reaching one of the scenario's endings (`earnedOn`, an ending id), or
 *  by a rule of its own. */
export type EarnedCardRule = {
	code: string;
	/** The card this one comes from, named in its hover (a mission, a prop). */
	from?: string;
} & ({ earnedOn: string } | { earned: (p: Play) => boolean });

export interface StandaloneRules {
	/** The scenario id within its catalogue. */
	scenario: string;
	/** Prefix of the page's own strings (`standalone_<prefix>_…`). Endings are worded by the log. */
	prefix: string;
	endings?: EndingRule[];
	cards?: EarnedCardRule[];
}

/** Whether a play ended on `ending`: by its resolution, one of its notes, or its `when`. */
function reachedEnding(p: Play, scenario: string, ending: EndingRule): boolean {
	const resolution = p.resolution(scenario);
	return (
		(resolution != null && ending.resolutions.includes(resolution)) ||
		(ending.notes ?? []).some((n) => p.has(n)) ||
		!!ending.when?.(p)
	);
}

/** Each ending's plays; a play counts toward the first ending it matches. */
export function tallyEndings(
	plays: readonly Play[],
	rules: StandaloneRules
): Record<string, Tally> {
	const out: Record<string, Tally> = {};
	for (const r of rules.endings ?? []) out[r.id] = emptyTally();
	for (const p of plays) {
		const hit = (rules.endings ?? []).find((r) => reachedEnding(p, rules.scenario, r));
		if (hit) bumpTally(out[hit.id], p.difficulty);
	}
	return out;
}

/** Whether a play earned `card`. A card earned on an ending needs only that ending's own rule, so
 *  it does not depend on the order the endings are listed in. */
function cardEarned(p: Play, rules: StandaloneRules, card: EarnedCardRule): boolean {
	if ('earned' in card) return card.earned(p);
	const ending = rules.endings?.find((e) => e.id === card.earnedOn);
	return !!ending && reachedEnding(p, rules.scenario, ending);
}

/** Each earnable card's plays that earned it. */
export function tallyCards(plays: readonly Play[], rules: StandaloneRules): Record<string, Tally> {
	const out: Record<string, Tally> = {};
	for (const card of rules.cards ?? [])
		out[card.code] = tallyPlays(plays, (p) => cardEarned(p, rules, card));
	return out;
}
