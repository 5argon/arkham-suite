/** The investigator roster and what the played ones have in common, for the Investigators pages. */
import type { Card, CardCode, Product } from '@5argon/arkham-kohaku';
import {
	INVESTIGATOR_STAT_SLUGS,
	type InvestigatorStatSlug
} from '$lib/campaign/profile/investigator-stat-slugs';
import { isCardTracked } from '$lib/campaign/utils/ownership';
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

/** An investigator on the roster. */
export interface RosterEntry {
	card: Card;
	cls: string;
	/** Decks the subject played with them. */
	decks: number;
}

/** Which investigators a page is about. */
export type InvestigatorFilter = (card: Card) => boolean;
export const ofClass =
	(cls: string): InvestigatorFilter =>
	(card) =>
		investigatorClass(card.code) === cls;
export const ofStat =
	(stat: InvestigatorStatSlug): InvestigatorFilter =>
	(card) =>
		dominantStats(card).includes(stat);

/** The investigator roster: one per investigator, those of the filter when there is one. An
 *  investigator is on it when a printing's product is tracked; one from an untracked product is left
 *  out even when played, though their decks still count toward the cards they ran. */
/** What the usage views read of an investigator's career: their decks, and those on a parallel side. */
export type UsageCounts = Pick<
	InvestigatorCareer,
	'code' | 'decks' | 'parallelDecks' | 'parallelFrontDecks' | 'parallelBackDecks'
>;

export function trackedInvestigatorRoster(
	trackedProducts: Product[] | null,
	filter: InvestigatorFilter | null,
	careers: readonly UsageCounts[]
): RosterEntry[] {
	const played = new Map(careers.map((c) => [c.code, c]));
	return investigatorIdentities().flatMap((card): RosterEntry[] => {
		if (filter && !filter(card)) return [];
		const career = played.get(card.code);
		const tracked = (printings().get(card.code) ?? []).some((p) =>
			isCardTracked(p.product, trackedProducts)
		);
		if (!tracked) return [];
		return [{ card, cls: investigatorClass(card.code), decks: career?.decks ?? 0 }];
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

/** How many decks the subject played with each class's investigators, in class order. */
export const decksByClass = (roster: RosterEntry[]): { cls: string; decks: number }[] =>
	PLAYER_CLASSES.flatMap((cls) => {
		const decks = roster.reduce((n, r) => (r.cls === cls ? n + r.decks : n), 0);
		return decks ? [{ cls, decks }] : [];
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
 *  portrait keeps the rest. The parallel portrait shows when Parallel Investigators is tracked;
 *  without it, decks that used a parallel side count on the investigator's own portrait. */
export function investigatorUsage(
	trackedProducts: Product[] | null,
	filter: InvestigatorFilter | null,
	careers: readonly UsageCounts[],
	parallelApart: boolean
): UsageEntry[] {
	const byCode = new Map(careers.map((c) => [c.code, c]));
	return trackedInvestigatorRoster(trackedProducts, filter, careers).flatMap((r): UsageEntry[] => {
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
		const parallelDecks = career?.parallelDecks ?? 0;
		if (!parallel || !isCardTracked(parallel.product, trackedProducts)) return [own];
		return [
			{ ...own, decks: r.decks - parallelDecks },
			{
				...own,
				code: parallel.code,
				// Every parallel came in the one Parallel Investigators product.
				group: parallel.product,
				chapter: chapterOf(parallel.product),
				decks: parallelDecks,
				sides: { front: career?.parallelFrontDecks ?? 0, back: career?.parallelBackDecks ?? 0 }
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

const SKILL_OF: Record<Exclude<InvestigatorStatSlug, 'other'>, (c: Card) => number> = {
	willpower: (c) => c.skillWillpower ?? 0,
	intellect: (c) => c.skillIntellect ?? 0,
	combat: (c) => c.skillCombat ?? 0,
	agility: (c) => c.skillAgility ?? 0
};

/** From which a skill is one the investigator is played for, and up to which one is weak. */
export const DOMINANT_SKILL = 4;
export const WEAK_SKILL = 2;

/** The by-stat pages an investigator is on: one per skill of 4 or more, or `other` without any. */
export function dominantStats(card: Card): InvestigatorStatSlug[] {
	const skills = INVESTIGATOR_STAT_SLUGS.filter(
		(stat) => stat !== 'other' && SKILL_OF[stat](card) >= DOMINANT_SKILL
	);
	return skills.length ? skills : ['other'];
}
