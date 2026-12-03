/** The investigator roster and what the played ones have in common, for the Investigators pages. */
import type { Card, CardCode, Product } from '@5argon/arkham-kohaku';
import { isCardOwned } from '$lib/campaign/utils/ownership';
import type { InvestigatorCareer } from '$lib/profile/profile-types';
import {
	PLAYER_CLASSES,
	investigatorClass,
	investigatorIdentities,
	investigatorName,
	investigatorPrintings,
	parallelPrinting
} from './card-identity';
import type { UsageShare } from './card-views';
import { chapterOf, productGroupOf, productGroupRank, type Chapter } from './product-groups';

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

/** How many of each class's investigators the subject has played, in class order. */
export const playedByClass = (roster: RosterEntry[]): (UsageShare & { cls: string })[] =>
	PLAYER_CLASSES.flatMap((cls) => {
		const own = roster.filter((r) => r.cls === cls);
		return own.length ? [{ cls, played: playedOf(own), total: own.length }] : [];
	});

/** One square of the Investigator Usage widget. */
export interface UsageEntry {
	/** The printing shown: the investigator's own, or their parallel. */
	code: CardCode;
	/** The investigator the decks count under. */
	canon: CardCode;
	name: string;
	cls: string;
	/** A product, or a group of decks that stands for several (`productGroupOf`). */
	group: string;
	/** Of the product the investigator first came in. */
	chapter: Chapter;
	/** Decks counted here. */
	decks: number;
	/** A parallel square's decks with the parallel front, and with the parallel back; a deck
	 *  with both counts in each. */
	sides?: { front: number; back: number };
}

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
	usageChapters(entries, (e) => e.group, productGroupRank);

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
