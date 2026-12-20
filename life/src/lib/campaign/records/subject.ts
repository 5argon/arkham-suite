/**
 * Narrowing a play's per-investigator data to the viewed subject's own investigators. Every code is
 * compared at its canonical printing, so a reprint or a parallel counts as its investigator.
 */
import { canonInvestigator } from '../decks/card-identity';
import { bearerChoiceId } from './extra-fields';
import type { Play } from './play';

/** The subject's investigators in this play; empty when the play has none of the subject's decks. */
export function subjectSet(p: Play): Set<string> {
	return new Set((p.rec.subjectInvestigators ?? []).map(canonInvestigator));
}

/** The subject's own investigators among `codes`, in order. */
export function subjectAmong(p: Play, codes: Iterable<string>): string[] {
	const subject = subjectSet(p);
	return [...codes].map(canonInvestigator).filter((code) => subject.has(code));
}

/** One per-investigator counter of a play; `investigator` is the log's own id (a card code, or
 *  `all` when the play had no roster). */
export interface InvestigatorCount {
	investigator: string;
	count: number;
}

/** A per-investigator count section's counters, recorded as `<section>.<investigator>`. */
export function investigatorCounts(p: Play, section: string): InvestigatorCount[] {
	const prefix = `${section}.`;
	return Object.entries(p.rec.recorded.logCounts ?? {})
		.filter(([key]) => key.startsWith(prefix))
		.map(([key, count]) => ({ investigator: key.slice(prefix.length), count }));
}

/** One pick of a `cards` Extra answer with the investigator its `_investigator` companion names. */
export interface PickedPair {
	code: string;
	/** Null when the pick names no investigator. */
	investigator: string | null;
}

/** The subject's picks of a `cards` Extra answer paired by position with its `_investigator`
 *  companion, so neither list is filtered before pairing. A teammate's pick is left out, one that
 *  names no investigator is kept (it can't be scoped). */
export function subjectPicks(p: Play, scenario: string, choiceId: string): PickedPair[] {
	const subject = subjectSet(p);
	const codes = (p.choice(scenario, choiceId) ?? '').split(',');
	const investigators = (p.choice(scenario, bearerChoiceId(choiceId)) ?? '').split(',');
	return codes.flatMap((code, i) => {
		if (!code) return [];
		const investigator = investigators[i] ? canonInvestigator(investigators[i]) : null;
		return investigator && !subject.has(investigator) ? [] : [{ code, investigator }];
	});
}
