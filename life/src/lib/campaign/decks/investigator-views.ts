/** The investigator roster and what the played ones have in common, for the Investigators pages. */
import {
	productChapterTwo,
	productInvestigatorDeck,
	productInvestigatorStarterDeck,
	productOrdering,
	type Card,
	type CardCode,
	type Product
} from '@5argon/arkham-kohaku';
import { cardByCode } from '$lib/card-data';
import { isCardOwned } from '$lib/campaign/utils/ownership';
import type { InvestigatorCareer, PlayRecord, ProfilePayload } from '$lib/profile/profile-types';
import {
	PLAYER_CLASSES,
	investigatorClass,
	investigatorIdentities,
	investigatorName,
	investigatorPrintings,
	parallelPrinting
} from './card-identity';
import { cardInsights } from './card-views';
import { emptyPlayRecord } from './play-record';

let _printings: Map<CardCode, Card[]> | null = null;
/** Each investigator's printings, the canonical one first. */
function printings(): Map<CardCode, Card[]> {
	return (_printings ??= new Map(
		investigatorIdentities().map((c) => [c.code, investigatorPrintings(c.code)])
	));
}

/** An investigator on the roster, under the one class they are counted in. */
export interface RosterEntry {
	card: Card;
	/** A played investigator's class is their career's; an unplayed one's is that of their first
	 *  owned printing. */
	cls: string;
	/** Decks the subject played with them. */
	decks: number;
}

/** The investigator roster: one per investigator, optionally of one class. An investigator is on it
 *  when a printing is owned, so one from a product the subject doesn't own is never a blank to fill,
 *  or when the subject played them anyway (a borrowed deck). */
export function ownedInvestigatorRoster(
	ownedProducts: Product[] | null,
	cls: string | null,
	careers: InvestigatorCareer[]
): RosterEntry[] {
	const played = new Map(careers.map((c) => [c.code, c]));
	return investigatorIdentities().flatMap((card): RosterEntry[] => {
		const career = played.get(card.code);
		const owned = (printings().get(card.code) ?? []).find((p) =>
			isCardOwned(p.product, ownedProducts)
		);
		if (!career && !owned) return [];
		const own = career?.cls ?? investigatorClass((owned ?? card).code);
		return !cls || own === cls ? [{ card, cls: own, decks: career?.decks ?? 0 }] : [];
	});
}

/** How many of a roster the subject has played. */
export const playedOf = (roster: RosterEntry[]): number => roster.filter((r) => r.decks > 0).length;

/** The game's two chapters; Chapter 2 starts with the 2026 Core Set. */
export type Chapter = 1 | 2;

/** One portrait of the Investigator Usage widget. */
export interface UsageEntry {
	/** The printing shown: the investigator's own, or their parallel. */
	code: CardCode;
	/** The investigator the decks count under. */
	canon: CardCode;
	name: string;
	cls: string;
	/** A product, or one of the groups that stand for several (`STARTER_DECKS_GROUP`). */
	group: string;
	/** Of the product the investigator first came in. */
	chapter: Chapter;
	/** Decks counted here. */
	decks: number;
	/** A parallel portrait's decks with the parallel front, and with the parallel back; a deck
	 *  with both counts in each. */
	sides?: { front: number; back: number };
}

/** The five Investigator Starter Decks, one investigator each, as one product group. */
export const STARTER_DECKS_GROUP = 'starterDecks';
/** The Investigator Decks after the 2026 Core Set, as one product group. */
export const INVESTIGATOR_DECKS_GROUP = 'investigatorDecks';

function productGroupOf(product: Product): string {
	if (productInvestigatorStarterDeck.includes(product)) return STARTER_DECKS_GROUP;
	if (productInvestigatorDeck.includes(product)) return INVESTIGATOR_DECKS_GROUP;
	return product;
}

const chapterOf = (product: Product): Chapter => (productChapterTwo.includes(product) ? 2 : 1);

/** The roster as the Investigator Usage widget shows it. With `parallelApart`, an investigator with
 *  a parallel printing gets a second portrait, right after their own and in the Parallel
 *  Investigators product, for the decks that used a parallel side (front, back or both); their own
 *  portrait keeps the rest. The parallel portrait shows when the parallel is owned or was played. */
export function investigatorUsage(
	ownedProducts: Product[] | null,
	cls: string | null,
	careers: InvestigatorCareer[],
	parallelApart: boolean
): UsageEntry[] {
	const byCode = new Map(careers.map((c) => [c.code, c]));
	return ownedInvestigatorRoster(ownedProducts, cls, careers).flatMap((r): UsageEntry[] => {
		const career = byCode.get(r.card.code);
		const own: UsageEntry = {
			code: r.card.code,
			canon: r.card.code,
			name: investigatorName(r.card.code),
			cls: r.cls,
			group: productGroupOf(r.card.product),
			chapter: chapterOf(r.card.product),
			decks: r.decks
		};
		const parallel = parallelApart ? parallelPrinting(r.card.code) : undefined;
		const parallelDecks = career?.parallel ?? 0;
		if (!parallel || (!parallelDecks && !isCardOwned(parallel.product, ownedProducts)))
			return [own];
		return [
			{ ...own, decks: r.decks - parallelDecks },
			{
				...own,
				code: parallel.code,
				// Every parallel came in the one Parallel Investigators product.
				group: parallel.product,
				chapter: chapterOf(parallel.product),
				decks: parallelDecks,
				sides: { front: career?.parallelFront ?? 0, back: career?.parallelBack ?? 0 }
			}
		];
	});
}

/** Investigators sharing a class or a product, and how many of them were played. */
export interface UsageGroup {
	key: string;
	entries: UsageEntry[];
	played: number;
}

/** A chapter's groups; a chapter without an investigator is left out. */
export interface UsageChapter {
	chapter: Chapter;
	groups: UsageGroup[];
}

function usageChapters(
	entries: UsageEntry[],
	keyOf: (e: UsageEntry) => string,
	order: (key: string) => number
): UsageChapter[] {
	return ([1, 2] as const).flatMap((chapter): UsageChapter[] => {
		const inChapter = entries.filter((e) => e.chapter === chapter);
		const keys = [...new Set(inChapter.map(keyOf))].sort((a, b) => order(a) - order(b));
		const groups = keys.map((key) => {
			const of = inChapter.filter((e) => keyOf(e) === key);
			return { key, entries: of, played: of.filter((e) => e.decks > 0).length };
		});
		return groups.length ? [{ chapter, groups }] : [];
	});
}

const orderIn = (list: readonly string[], key: string): number => {
	const i = list.indexOf(key);
	return i < 0 ? list.length : i;
};

/** Usage by class within each chapter, in class order. */
export const usageByClass = (entries: UsageEntry[]): UsageChapter[] =>
	usageChapters(
		entries,
		(e) => e.cls,
		(key) => orderIn(PLAYER_CLASSES, key)
	);

/** Usage by product within each chapter, in release order. */
export const usageByProduct = (entries: UsageEntry[]): UsageChapter[] =>
	usageChapters(
		entries,
		(e) => e.group,
		(key) =>
			orderIn(
				productOrdering,
				key === STARTER_DECKS_GROUP
					? productInvestigatorStarterDeck[0]
					: key === INVESTIGATOR_DECKS_GROUP
						? productInvestigatorDeck[0]
						: key
			)
	);

const INVESTIGATOR_STATS = [
	'willpower',
	'intellect',
	'combat',
	'agility',
	'health',
	'sanity'
] as const;
type InvestigatorStatId = (typeof INVESTIGATOR_STATS)[number];

/** The four skills of the stat line; the rest are health and sanity. */
export const SKILL_STATS: readonly InvestigatorStatId[] = INVESTIGATOR_STATS.slice(0, 4);

const STAT_OF: Record<InvestigatorStatId, (c: Card) => number> = {
	willpower: (c) => c.skillWillpower ?? 0,
	intellect: (c) => c.skillIntellect ?? 0,
	combat: (c) => c.skillCombat ?? 0,
	agility: (c) => c.skillAgility ?? 0,
	health: (c) => c.health ?? 0,
	sanity: (c) => c.sanity ?? 0
};

/** An investigator card's stat line, in `INVESTIGATOR_STATS` order. */
export function statLine(card: Card): { stat: InvestigatorStatId; value: number }[] {
	return INVESTIGATOR_STATS.map((stat) => ({ stat, value: STAT_OF[stat](card) }));
}

export interface StatAverage {
	stat: InvestigatorStatId;
	/** The played investigators' average, each weighted by its decks. */
	played: number;
	/** The average over every investigator there is to play. */
	roster: number;
	/** `played` less `roster`, to one decimal. */
	gap: number;
}

/** The stat line the subject tends to pick, against the roster's. */
export function statAverages(careers: InvestigatorCareer[], roster: RosterEntry[]): StatAverage[] {
	const decks = careers.reduce((n, c) => n + c.decks, 0);
	return INVESTIGATOR_STATS.map((stat) => {
		const of = STAT_OF[stat];
		const sum = careers.reduce((n, c) => {
			const card = cardByCode(c.code);
			return card ? n + of(card) * c.decks : n;
		}, 0);
		const played = decks ? sum / decks : 0;
		const average = roster.length ? roster.reduce((n, r) => n + of(r.card), 0) / roster.length : 0;
		return { stat, played, roster: average, gap: Math.round((played - average) * 10) / 10 };
	});
}

/** The investigators a campaign's ending killed or drove insane, most often first. */
export interface Fates {
	killed: { code: CardCode; count: number }[];
	insane: { code: CardCode; count: number }[];
	killedTotal: number;
	insaneTotal: number;
}

export function investigatorFates(careers: InvestigatorCareer[]): Fates {
	const list = (pick: (c: InvestigatorCareer) => number) =>
		careers
			.filter((c) => pick(c) > 0)
			.map((c) => ({ code: c.code, count: pick(c) }))
			.sort((a, b) => b.count - a.count);
	const killed = list((c) => c.killed);
	const insane = list((c) => c.insane);
	const total = (rows: { count: number }[]) => rows.reduce((n, r) => n + r.count, 0);
	return { killed, insane, killedTotal: total(killed), insaneTotal: total(insane) };
}

/** How far the subject has gone with one class. */
export interface ClassAffinity {
	cls: string;
	decks: number;
	/** 0–1 of every deck. */
	share: number;
	/** Investigators of the class played, out of the class's roster (`ownedInvestigatorRoster`). */
	played: number;
	roster: number;
	/** Player cards of the class ever run, out of those owned. */
	cardsPlayed: number;
	cardsOwned: number;
	record: PlayRecord;
	xp: number;
	/** Its most-played investigators, most first. */
	top: CardCode[];
}

/** Every class's affinity, most decks first (class order on ties). */
export function classAffinities(
	p: Pick<ProfilePayload, 'deckCareer' | 'investigatorCareers' | 'cardStats' | 'settings'>
): ClassAffinity[] {
	const owned = p.settings.ownedProducts;
	return PLAYER_CLASSES.map((cls, order) => {
		const career = p.deckCareer.classes.find((c) => c.cls === cls);
		const cards = cardInsights(p.cardStats, owned, cls);
		const roster = ownedInvestigatorRoster(owned, cls, p.investigatorCareers);
		return {
			order,
			cls,
			decks: career?.decks ?? 0,
			share: career && p.deckCareer.decks ? career.decks / p.deckCareer.decks : 0,
			played: playedOf(roster),
			roster: roster.length,
			cardsPlayed: cards.played,
			cardsOwned: cards.total,
			record: career?.record ?? emptyPlayRecord(),
			xp: career?.xp ?? 0,
			top: p.investigatorCareers
				.filter((i) => i.cls === cls)
				.slice(0, 5)
				.map((i) => i.code)
		};
	})
		.sort((a, b) => b.decks - a.decks || a.order - b.order)
		.map(({ order: _order, ...rest }) => rest);
}
