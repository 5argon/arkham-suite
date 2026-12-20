/** Joins the deck ledger with each deck's campaign (date, listing, outcome, trauma) and sums it per
 *  investigator, per class, per stat and over the whole career. Runs at payload assembly, since it spans all
 *  three segments. */
import { cardByCode } from '$lib/card-data';
import type {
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
	ProfileCampaign,
	StatCareer
} from '$lib/profile/profile-types';
import { INVESTIGATOR_STAT_SLUGS } from '$lib/campaign/profile/investigator-stat-slugs';
import {
	PLAYER_CLASSES,
	deckBackAsksForChoice,
	hasParallelBack,
	hasParallelFront
} from './card-identity';
import { sumDeckTotals } from './deck-totals';
import { dominantStats } from './investigator-views';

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

/** The profile's decks as insights read them, told apart only when the profile names them. */
export function namedInsightDecks(
	decks: InsightDeck[],
	history: DeckHistoryEntry[]
): InsightDeck[] {
	const named = new Set(
		history.flatMap((d) => (d.campaign || d.source === 'detached' ? [d.id] : []))
	);
	return decks.map(({ id, ...deck }) => (id && named.has(id) ? { id, ...deck } : deck));
}

function joinDecks(
	decks: DeckEntry[],
	campaigns: ProfileCampaign[],
	playDates: Record<string, number | null>,
	outcomes: Record<string, PlayOutcome>,
	showTrauma: boolean,
	memberCodes: string[]
): DeckHistoryEntry[] {
	const listed = new Map(campaigns.map((c) => [c.id, c]));
	// A free deck is its own play: its date is keyed by its own id.
	const newestFirst = decks
		.map((d) => ({ d, date: playDates[d.campaignId ?? d.id] ?? null }))
		.sort((a, b) => (b.date ?? 0) - (a.date ?? 0));
	return newestFirst.map(({ d, date }): DeckHistoryEntry => {
		const { owner, trauma, ...deck } = d;
		const member = owner ? memberCodes.indexOf(owner) : -1;
		const c = d.campaignId ? listed.get(d.campaignId) : undefined;
		const play = d.campaignId ? outcomes[d.campaignId] : undefined;
		return {
			...deck,
			// Only a tracked campaign's trauma counts, like its outcome, and only while the profile shows it.
			...(showTrauma && trauma && play ? { trauma } : {}),
			// What a deck ran, and whose it is, is told only for a deck that is named.
			...(c || d.source === 'detached'
				? { member: member < 0 ? undefined : member }
				: {
						cards: [],
						weaknesses: undefined,
						splashes: undefined,
						extraDeck: undefined,
						chosenCards: undefined,
						chosenLater: undefined,
						checks: undefined,
						customized: undefined,
						tabooHeld: undefined,
						access: undefined,
						cardsIn: undefined,
						cardsOut: undefined
					}),
			date,
			campaign: c
				? {
						title: c.title,
						campaignCode: c.campaignCode,
						difficulty: c.difficulty,
						playerCount: c.playerCount,
						...(c.multiHanded ? { multiHanded: true as const } : {}),
						...(c.hands ? { hands: c.hands } : {})
					}
				: null,
			outcome: play?.outcome ?? null,
			difficulty: play?.outcome ? play.difficulty : null
		};
	});
}

function deckSums(decks: DeckHistoryEntry[]): DeckSums {
	return {
		decks: decks.length,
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
			d.options.class,
			d.options.classes?.join('/'),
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
				extraDeck: [],
				parallelFrontCards: [],
				parallelBackCards: [],
				splashes: [],
				chosenCards: [],
				...ran.get(code),
				code,
				...deckSums(decks),
				class: decks[0].class,
				firstPlayed: dates.length ? Math.min(...dates) : null,
				lastPlayed: dates.length ? Math.max(...dates) : null,
				choices: deckChoices(decks),
				unrecordedChoices: decks.filter(
					(d) => !d.options && deckBackAsksForChoice(code, d.parallel)
				).length,
				parallelDecks: decks.filter((d) => d.parallel).length,
				parallelFrontDecks: decks.filter((d) => hasParallelFront(d.parallel)).length,
				parallelBackDecks: decks.filter((d) => hasParallelBack(d.parallel)).length
			};
		})
		.sort(
			(a, b) =>
				b.decks - a.decks ||
				(b.lastPlayed ?? 0) - (a.lastPlayed ?? 0) ||
				a.code.localeCompare(b.code)
		);
}

/** The careers of the investigators played in Standalone Archives, from those decks alone. */
export function standaloneModeCareers(
	history: DeckHistoryEntry[],
	investigatorDecks: InvestigatorDecks[]
): InvestigatorCareer[] {
	return investigatorCareers(
		history.filter((d) => d.source === 'standalone'),
		investigatorDecks
	);
}

function classCareers(history: DeckHistoryEntry[]): ClassCareer[] {
	const by = groupBy(history, (d) => d.class);
	return PLAYER_CLASSES.flatMap((cls): ClassCareer[] => {
		const decks = by.get(cls);
		return decks ? [{ class: cls, ...deckSums(decks) }] : [];
	});
}

function statCareers(history: DeckHistoryEntry[]): StatCareer[] {
	const statsOf = (d: DeckHistoryEntry) => {
		const card = cardByCode(d.investigator);
		return card ? dominantStats(card) : [];
	};
	return INVESTIGATOR_STAT_SLUGS.flatMap((stat): StatCareer[] => {
		const decks = history.filter((d) => statsOf(d).includes(stat));
		return decks.length ? [{ stat, ...deckSums(decks) }] : [];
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
	/** Keep each deck's recorded trauma, death and insanity (Compile Settings). */
	showTrauma: boolean;
	/** The player codes of a group subject's `members`, in their order. */
	memberCodes: string[];
}): DeckHistory {
	const deckHistory = joinDecks(
		input.decks,
		input.campaigns,
		input.playDates,
		input.playOutcomes,
		input.showTrauma,
		input.memberCodes
	);
	return {
		deckHistory,
		investigatorCareers: investigatorCareers(deckHistory, input.investigatorDecks),
		deckCareer: {
			...deckSums(deckHistory),
			classes: classCareers(deckHistory),
			stats: statCareers(deckHistory)
		}
	};
}
