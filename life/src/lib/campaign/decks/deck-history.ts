/** Joins the deck ledger with each deck's campaign (date, listing, outcome, fate) and sums it per
 *  investigator, per class and over the whole career. Runs at payload assembly, since it spans all
 *  three segments. */
import { CardClass, type CardCode } from '@5argon/arkham-kohaku';
import type { TraumaEvent } from '$lib/campaign/outcomes/trauma';
import type {
	CareerYear,
	ClassCareer,
	DeckCareer,
	DeckEntry,
	DeckHistoryEntry,
	InvestigatorCareer,
	InvestigatorDecks,
	PlayOutcome,
	PlayRecord,
	ProfileCampaign
} from '$lib/profile/profile-types';
import { bumpTally, emptyTally } from '../utils/tally';
import { DECK_ARCHETYPES } from './archetypes';
import { addDeckTotals, emptyDeckTotals, sumDeckTotals } from './deck-career';

const CLASS_ORDER: string[] = Object.values(CardClass);

export function emptyPlayRecord(): PlayRecord {
	return { plays: emptyTally(), wins: emptyTally(), special: 0, losses: 0 };
}

function recordOf(decks: DeckHistoryEntry[]): PlayRecord {
	const r = emptyPlayRecord();
	for (const d of decks) {
		if (!d.outcome || !d.tier) continue;
		bumpTally(r.plays, d.tier);
		if (d.outcome === 'cleared') bumpTally(r.wins, d.tier);
		else if (d.outcome === 'special') r.special++;
		else r.losses++;
	}
	return r;
}

/** Wins as a whole percentage of the plays with a recorded ending; null when there are none. */
export function winRate(r: PlayRecord): number | null {
	return r.plays.total ? Math.round((r.wins.total / r.plays.total) * 100) : null;
}

function joinDecks(
	decks: DeckEntry[],
	campaigns: ProfileCampaign[],
	playDates: Record<string, number | null>,
	outcomes: Record<string, PlayOutcome>,
	traumaEvents: TraumaEvent[]
): DeckHistoryEntry[] {
	const listed = new Map(campaigns.map((c) => [c.id, c]));
	const fates = new Map<string, 'killed' | 'insane'>();
	for (const e of traumaEvents) {
		if (!e.campaignId) continue;
		if (e.allKilled) fates.set(e.campaignId, 'killed');
		else if (e.allInsane && !fates.has(e.campaignId)) fates.set(e.campaignId, 'insane');
	}
	return decks
		.map((d): DeckHistoryEntry => {
			const c = listed.get(d.campaignId);
			const outcome = outcomes[d.campaignId];
			return {
				...d,
				date: playDates[d.campaignId] ?? null,
				campaign: c
					? {
							title: c.title,
							code: c.campaignCode,
							difficulty: c.difficulty,
							playerCount: c.playerCount
						}
					: null,
				outcome: outcome?.state ?? null,
				tier: outcome?.state ? outcome.tier : null,
				fate: fates.get(d.campaignId) ?? null
			};
		})
		.sort((a, b) => (b.date ?? 0) - (a.date ?? 0));
}

function groupBy<T, K>(items: T[], key: (item: T) => K): Map<K, T[]> {
	const out = new Map<K, T[]>();
	for (const item of items) {
		const k = key(item);
		const list = out.get(k);
		if (list) list.push(item);
		else out.set(k, [item]);
	}
	return out;
}

/** Archetype id → decks, in catalogue order of ties. */
function archetypeCounts(decks: DeckEntry[]): { id: string; decks: DeckEntry[] }[] {
	const by = new Map<string, DeckEntry[]>();
	for (const d of decks)
		for (const id of d.archetypes) {
			const list = by.get(id);
			if (list) list.push(d);
			else by.set(id, [d]);
		}
	const order = new Map(DECK_ARCHETYPES.map((a, i) => [a.id, i]));
	return [...by]
		.map(([id, list]) => ({ id, decks: list }))
		.sort(
			(a, b) =>
				b.decks.length - a.decks.length || (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0)
		);
}

/** Up to `cap` distinct investigators, most decks first. */
function topInvestigators(decks: DeckEntry[], cap: number): CardCode[] {
	const counts = new Map<CardCode, number>();
	for (const d of decks) counts.set(d.investigator, (counts.get(d.investigator) ?? 0) + 1);
	return [...counts]
		.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
		.slice(0, cap)
		.map(([code]) => code);
}

function investigatorCareers(
	history: DeckHistoryEntry[],
	investigatorDecks: InvestigatorDecks[]
): InvestigatorCareer[] {
	const ran = new Map(investigatorDecks.map((i) => [i.code, i]));
	return [...groupBy(history, (d) => d.investigator)]
		.map(([code, decks]): InvestigatorCareer => {
			const dates = decks.flatMap((d) => (d.date == null ? [] : [d.date]));
			const printings = new Set<CardCode>([code]);
			for (const d of decks) if (d.printing) printings.add(d.printing);
			return {
				code,
				cards: ran.get(code)?.cards ?? [],
				bought: ran.get(code)?.bought ?? [],
				weaknesses: ran.get(code)?.weaknesses ?? [],
				partners: ran.get(code)?.partners ?? [],
				// The class most of its decks were (Agatha Crane has a printing in two).
				cls: [...groupBy(decks, (d) => d.cls)].sort((a, b) => b[1].length - a[1].length)[0][0],
				decks: decks.length,
				record: recordOf(decks),
				xp: decks.reduce((n, d) => n + d.xp, 0),
				upgrades: decks.reduce((n, d) => n + d.upgrades, 0),
				firstPlayed: dates.length ? Math.min(...dates) : null,
				lastPlayed: dates.length ? Math.max(...dates) : null,
				killed: decks.filter((d) => d.fate === 'killed').length,
				insane: decks.filter((d) => d.fate === 'insane').length,
				options: [...new Set(decks.flatMap((d) => (d.options ? [d.options] : [])))].sort(),
				parallel: decks.filter((d) => d.parallel).length,
				printings: [...printings],
				totals: sumDeckTotals(decks.map((d) => d.totals)),
				archetypes: archetypeCounts(decks).map((a) => ({ id: a.id, decks: a.decks.length }))
			};
		})
		.sort(
			(a, b) =>
				b.decks - a.decks ||
				(b.lastPlayed ?? 0) - (a.lastPlayed ?? 0) ||
				a.code.localeCompare(b.code)
		);
}

function classCareers(history: DeckHistoryEntry[]): ClassCareer[] {
	const by = groupBy(history, (d) => d.cls);
	return CLASS_ORDER.flatMap((cls): ClassCareer[] => {
		const decks = by.get(cls);
		if (!decks) return [];
		return [
			{
				cls,
				decks: decks.length,
				investigators: new Set(decks.map((d) => d.investigator)).size,
				record: recordOf(decks),
				xp: decks.reduce((n, d) => n + d.xp, 0),
				totals: sumDeckTotals(decks.map((d) => d.totals))
			}
		];
	});
}

function careerYears(history: DeckHistoryEntry[]): CareerYear[] {
	const dated = history.filter((d) => d.date != null).sort((a, b) => a.date! - b.date!);
	const seen = new Set<CardCode>();
	return [...groupBy(dated, (d) => new Date(d.date!).getFullYear())]
		.sort((a, b) => a[0] - b[0])
		.map(([year, decks]) => {
			const investigators = topInvestigators(decks, Infinity);
			const debuts = investigators.filter((code) => !seen.has(code));
			for (const code of investigators) seen.add(code);
			return { year, decks: decks.length, investigators, debuts };
		});
}

export interface DeckHistory {
	deckHistory: DeckHistoryEntry[];
	investigatorCareers: InvestigatorCareer[];
	deckCareer: DeckCareer;
}

export function buildDeckHistory(input: {
	decks: DeckEntry[];
	investigatorDecks: InvestigatorDecks[];
	campaigns: ProfileCampaign[];
	playDates: Record<string, number | null>;
	playOutcomes: Record<string, PlayOutcome>;
	traumaEvents: TraumaEvent[];
}): DeckHistory {
	const deckHistory = joinDecks(
		input.decks,
		input.campaigns,
		input.playDates,
		input.playOutcomes,
		input.traumaEvents
	);
	const careers = investigatorCareers(deckHistory, input.investigatorDecks);
	return {
		deckHistory,
		investigatorCareers: careers,
		deckCareer: {
			decks: deckHistory.length,
			investigators: careers.length,
			record: recordOf(deckHistory),
			xp: deckHistory.reduce((n, d) => n + d.xp, 0),
			upgrades: deckHistory.reduce((n, d) => n + d.upgrades, 0),
			totals: deckHistory.reduce((t, d) => addDeckTotals(t, d.totals), emptyDeckTotals()),
			classes: classCareers(deckHistory),
			years: careerYears(deckHistory),
			archetypes: archetypeCounts(deckHistory).map((a) => ({
				id: a.id,
				decks: a.decks.length,
				investigators: topInvestigators(a.decks, 3)
			}))
		}
	};
}
