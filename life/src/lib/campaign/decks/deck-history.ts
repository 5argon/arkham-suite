/** Joins the deck ledger with each deck's campaign (date, listing, outcome, fate) and sums it per
 *  investigator, per class and over the whole career. Runs at payload assembly, since it spans all
 *  three segments. */
import type { CardCode } from '@5argon/arkham-kohaku';
import type { TraumaEvent } from '$lib/campaign/outcomes/trauma';
import type {
	CareerYear,
	ClassCareer,
	DeckCareer,
	DeckChoice,
	DeckEntry,
	DeckHistoryEntry,
	DeckSums,
	InsightDeck,
	InvestigatorCareer,
	InvestigatorDecks,
	PlayOutcome,
	PlayRecord,
	ProfileCampaign
} from '$lib/profile/profile-types';
import { bumpTally } from '../utils/tally';
import { PLAYER_CLASSES, deckBackAsksForChoice } from './card-identity';
import { bump, topCounts } from './counts';
import { sumDeckTotals } from './deck-totals';
import { emptyPlayRecord } from './play-record';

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

/** The class each investigator is counted under: the one most of their decks were printed in
 *  (Carolyn Fern and Agatha Crane have a printing in two). The first deck's class wins a tie. */
function careerClasses(decks: DeckEntry[]): Map<CardCode, string> {
	return new Map(
		[...groupBy(decks, (d) => d.investigator)].map(([code, own]) => [
			code,
			[...groupBy(own, (d) => d.cls)].sort((a, b) => b[1].length - a[1].length)[0][0]
		])
	);
}

/** The profile's decks as insights read them, told apart only when the profile names them. */
export function namedInsightDecks(
	decks: InsightDeck[],
	history: DeckHistoryEntry[]
): InsightDeck[] {
	const named = new Set(history.flatMap((d) => (d.campaign || d.free ? [d.id] : [])));
	return decks.map(({ id, ...deck }) => (id && named.has(id) ? { id, ...deck } : deck));
}

function joinDecks(
	decks: DeckEntry[],
	campaigns: ProfileCampaign[],
	playDates: Record<string, number | null>,
	outcomes: Record<string, PlayOutcome>,
	traumaEvents: TraumaEvent[],
	memberUids: string[]
): DeckHistoryEntry[] {
	const listed = new Map(campaigns.map((c) => [c.id, c]));
	const fates = new Map<string, 'killed' | 'insane'>();
	for (const e of traumaEvents) {
		if (!e.campaignId) continue;
		if (e.allKilled) fates.set(e.campaignId, 'killed');
		else if (e.allInsane && !fates.has(e.campaignId)) fates.set(e.campaignId, 'insane');
	}
	// A free deck is its own play: its date is keyed by its own id.
	const newestFirst = decks
		.map((d) => ({ d, date: playDates[d.campaignId ?? d.id] ?? null }))
		.sort((a, b) => (b.date ?? 0) - (a.date ?? 0));
	const classOf = careerClasses(newestFirst.map((x) => x.d));
	return newestFirst.map(({ d, date }): DeckHistoryEntry => {
		const { owner, ...deck } = d;
		const member = owner ? memberUids.indexOf(owner) : -1;
		const c = d.campaignId ? listed.get(d.campaignId) : undefined;
		const outcome = d.campaignId ? outcomes[d.campaignId] : undefined;
		return {
			...deck,
			// What a deck ran, and whose it is, is told only for a deck that is named.
			...(c || d.free
				? { member: member < 0 ? undefined : member }
				: { cards: [], checks: undefined, customized: undefined }),
			cls: classOf.get(d.investigator) ?? d.cls,
			date,
			campaign: c
				? {
						title: c.title,
						code: c.campaignCode,
						difficulty: c.difficulty,
						playerCount: c.playerCount,
						...(c.multiHanded ? { multiHanded: true as const } : {})
					}
				: null,
			outcome: outcome?.state ?? null,
			tier: outcome?.state ? outcome.tier : null,
			fate: (d.campaignId && fates.get(d.campaignId)) || null
		};
	});
}

/** Up to `cap` distinct investigators, most decks first. */
function topInvestigators(decks: DeckHistoryEntry[], cap: number): CardCode[] {
	const counts = new Map<CardCode, number>();
	for (const d of decks) bump(counts, d.investigator);
	return topCounts(counts, cap).map((x) => x.code);
}

function deckSums(decks: DeckHistoryEntry[]): DeckSums {
	return {
		decks: decks.length,
		record: recordOf(decks),
		xp: decks.reduce((n, d) => n + d.xp, 0),
		upgrades: decks.reduce((n, d) => n + d.upgrades, 0),
		totals: sumDeckTotals(decks.map((d) => d.totals))
	};
}

/** The distinct option sets of some decks with the decks of each, in a fixed order. */
function deckChoices(decks: DeckHistoryEntry[]): DeckChoice[] {
	const byKey = new Map<string, DeckChoice>();
	for (const d of decks) {
		if (!d.options) continue;
		const key = [
			d.options.faction,
			d.options.factions?.join('/'),
			d.options.option,
			d.options.deckSize
		]
			.map((x) => x ?? '')
			.join('|');
		const choice = byKey.get(key);
		if (choice) choice.decks++;
		else byKey.set(key, { options: d.options, decks: 1 });
	}
	return [...byKey].sort((a, b) => a[0].localeCompare(b[0])).map(([, choice]) => choice);
}

function investigatorCareers(
	history: DeckHistoryEntry[],
	investigatorDecks: InvestigatorDecks[]
): InvestigatorCareer[] {
	const ran = new Map(investigatorDecks.map((i) => [i.code, i]));
	return [...groupBy(history, (d) => d.investigator)]
		.map(([code, decks]): InvestigatorCareer => {
			const dates = decks.flatMap((d) => (d.date == null ? [] : [d.date]));
			return {
				cards: [],
				bought: [],
				weaknesses: [],
				partners: [],
				classCards: {},
				...ran.get(code),
				code,
				...deckSums(decks),
				cls: decks[0].cls,
				firstPlayed: dates.length ? Math.min(...dates) : null,
				lastPlayed: dates.length ? Math.max(...dates) : null,
				killed: decks.filter((d) => d.fate === 'killed').length,
				insane: decks.filter((d) => d.fate === 'insane').length,
				choices: deckChoices(decks),
				unrecordedChoices: decks.filter(
					(d) => !d.options && deckBackAsksForChoice(code, d.parallel)
				).length,
				parallel: decks.filter((d) => d.parallel).length,
				parallelFront: decks.filter((d) => d.parallel === 'front' || d.parallel === 'both').length,
				parallelBack: decks.filter((d) => d.parallel === 'back' || d.parallel === 'both').length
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
	return PLAYER_CLASSES.flatMap((cls): ClassCareer[] => {
		const decks = by.get(cls);
		return decks ? [{ cls, ...deckSums(decks) }] : [];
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

interface DeckHistory {
	deckHistory: DeckHistoryEntry[];
	investigatorCareers: InvestigatorCareer[];
	deckCareer: DeckCareer;
}

export function buildDeckHistory(input: {
	decks: DeckEntry[];
	investigatorDecks: InvestigatorDecks[];
	campaigns: ProfileCampaign[];
	/** Campaign id, or a free deck's own id → when it was played. */
	playDates: Record<string, number | null>;
	playOutcomes: Record<string, PlayOutcome>;
	traumaEvents: TraumaEvent[];
	/** The uids of a group subject's `members`, in their order. */
	memberUids: string[];
}): DeckHistory {
	const deckHistory = joinDecks(
		input.decks,
		input.campaigns,
		input.playDates,
		input.playOutcomes,
		input.traumaEvents,
		input.memberUids
	);
	return {
		deckHistory,
		investigatorCareers: investigatorCareers(deckHistory, input.investigatorDecks),
		deckCareer: {
			...deckSums(deckHistory),
			classes: classCareers(deckHistory),
			years: careerYears(deckHistory)
		}
	};
}
