/**
 * What an MLA run breaks of its season's rules, from its players and decks: at most 2 players,
 * exactly 2 decks, each an investigator of the season (any reprint, never a parallel side), built
 * from the season's card pool with the investigator's fixed basic weakness.
 */
import { mlaBasicWeakness, mlaPoolCodes, mlaSeason } from '@5argon/arkham-mla';
import { cardByCode } from '$lib/card-data';
import { canonCardCode } from '$lib/campaign/decks/card-identity';
import type { DeckRecord, StandaloneRecord } from '$lib/database/document';

export type MlaRunIssue =
	| { kind: 'players'; count: number }
	| { kind: 'decks'; count: number }
	/** A deck with no player picked, so who played which can't tell 2 players from a solo. */
	| { kind: 'owners' }
	/** A deck's investigator the season doesn't have. */
	| { kind: 'investigator'; investigator: string }
	| { kind: 'parallel'; investigator: string }
	/** Cards outside the season's pool, by code. */
	| { kind: 'pool'; investigator: string; cards: string[] }
	/** Basic weaknesses other than the investigator's fixed one. */
	| { kind: 'weakness'; investigator: string; cards: string[] }
	| { kind: 'missingWeakness'; investigator: string; card: string };

/** A reprinted investigator's original printing (Revised Core Roland's is the Core Set one). A
 *  parallel is not a reprint: it has no such link. */
const printedFirst = (code: string): string => cardByCode(code)?.duplicateOf ?? code;

/** The season's printing of an investigator, matched through reprints; null when it has none. */
function seasonInvestigator(season: number, code: string): string | null {
	const first = printedFirst(code);
	return (
		mlaSeason(season)?.db.investigators.find((i) => printedFirst(i.code) === first)?.code ?? null
	);
}

/** The cards of a deck's latest version, or null for a deck recorded without a list. */
function deckCards(deck: DeckRecord): string[] | null {
	const last = [...deck.versions].sort((a, b) => a.sequenceIndex - b.sequenceIndex).at(-1);
	if (!last) return null;
	try {
		const slots = (JSON.parse(last.ahdbJson) as { slots?: Record<string, number> }).slots ?? {};
		return Object.entries(slots)
			.filter(([, count]) => count > 0)
			.map(([code]) => code);
	} catch {
		return null;
	}
}

const isBasicWeakness = (code: string): boolean =>
	cardByCode(code)?.subtypeCode === 'basicweakness';

export function mlaRunIssues(record: StandaloneRecord): MlaRunIssue[] {
	const mla = record.majorLeagueArkham;
	if (!mla) return [];
	const issues: MlaRunIssue[] = [];
	if (record.participants.length > 2)
		issues.push({ kind: 'players', count: record.participants.length });
	if (record.decks.length !== 2) issues.push({ kind: 'decks', count: record.decks.length });
	if (record.decks.some((d) => d.ownerCode === null)) issues.push({ kind: 'owners' });

	const pool = new Set(mlaPoolCodes(mla.season).map(canonCardCode));
	for (const deck of record.decks) {
		const played = deck.investigator;
		const investigator = seasonInvestigator(mla.season, played.investigatorCode);
		if (!investigator) {
			issues.push({ kind: 'investigator', investigator: played.investigatorCode });
			continue;
		}
		if (played.alternateFrontCode || played.alternateBackCode)
			issues.push({ kind: 'parallel', investigator });

		const cards = deckCards(deck);
		if (!cards) continue;
		const fixed = mlaBasicWeakness(mla.season, investigator, mla.match);
		const isFixed = (code: string) => !!fixed && canonCardCode(code) === canonCardCode(fixed);
		const outside = cards.filter((c) => !isBasicWeakness(c) && !pool.has(canonCardCode(c)));
		const otherWeaknesses = cards.filter((c) => isBasicWeakness(c) && !isFixed(c));
		if (outside.length) issues.push({ kind: 'pool', investigator, cards: outside });
		if (otherWeaknesses.length)
			issues.push({ kind: 'weakness', investigator, cards: otherWeaknesses });
		if (fixed && !cards.some(isFixed))
			issues.push({ kind: 'missingWeakness', investigator, card: fixed });
	}
	return issues;
}
