/** One player card's page: what the subject's decks did with it, read from the decks the profile
 *  lists (a deck it doesn't list keeps what it ran to itself). */
import type { CardCode } from '@5argon/arkham-kohaku';
import type { UsageCounts } from '$lib/campaign/decks/investigator-views';
import { hasParallelBack, hasParallelFront } from '$lib/campaign/decks/card-identity';
import type { DeckHistoryEntry } from '$lib/profile/profile-types';

/** A deck the profile lists: its cards are known. */
const isListed = (d: DeckHistoryEntry): boolean => d.campaign !== null || d.source === 'detached';

/** The listed decks that ran the card in any version, newest first. */
export function decksRunningCard(history: DeckHistoryEntry[], code: CardCode): DeckHistoryEntry[] {
	return history.filter((d) => isListed(d) && d.cards.includes(code));
}

/** How far into its campaign a deck was, by the XP it had earned: 0–9, 10–19, 20–29, 30 and more. */
export const XP_BANDS = [0, 10, 20, 30] as const;
export function xpBand(xp: number): number {
	let band = 0;
	XP_BANDS.forEach((from, i) => {
		if (xp >= from) band = i;
	});
	return band;
}

/** A level 0 card: the decks that took it out, by how much XP they had earned by then, and those
 *  that kept it to their last version. */
export interface RemovalTiming {
	removed: DeckHistoryEntry[];
	kept: DeckHistoryEntry[];
	/** `removed` by `XP_BANDS`. */
	bands: DeckHistoryEntry[][];
}

export function removalTiming(decks: DeckHistoryEntry[], code: CardCode): RemovalTiming {
	const bands: DeckHistoryEntry[][] = XP_BANDS.map(() => []);
	const removed: DeckHistoryEntry[] = [];
	const kept: DeckHistoryEntry[] = [];
	for (const d of decks) {
		const out = d.cardsOut?.[code];
		if (out === undefined) {
			kept.push(d);
			continue;
		}
		removed.push(d);
		bands[xpBand(d.earnedXp?.[out] ?? 0)].push(d);
	}
	return { removed, kept, bands };
}

/** A card with a level: the decks that bought it at an upgrade, by how much XP they had earned by
 *  the version it came in at. A deck that had it from its first version bought nothing. */
export interface PurchaseTiming {
	bought: DeckHistoryEntry[];
	/** `bought` by `XP_BANDS`. */
	bands: DeckHistoryEntry[][];
}

export function purchaseTiming(decks: DeckHistoryEntry[], code: CardCode): PurchaseTiming {
	const bands: DeckHistoryEntry[][] = XP_BANDS.map(() => []);
	const bought: DeckHistoryEntry[] = [];
	for (const d of decks) {
		const at = d.cardsIn?.[code];
		if (at === undefined) continue;
		bought.push(d);
		bands[xpBand(d.earnedXp?.[at] ?? 0)].push(d);
	}
	return { bought, bands };
}

/** At one difficulty: the listed decks played on it that could use the card (or ran it anyway),
 *  those of them that ran it, and those of these that kept it to their last version. */
export interface DifficultyShare {
	difficulty: string;
	decks: DeckHistoryEntry[];
	withCard: DeckHistoryEntry[];
	kept: DeckHistoryEntry[];
}

/** Each of `difficulties` some listed deck was played on, in their order. A detached deck has no
 *  difficulty. */
export function difficultyShares(
	history: DeckHistoryEntry[],
	code: CardCode,
	difficulties: readonly string[],
	canUse: (deck: DeckHistoryEntry) => boolean = () => true
): DifficultyShare[] {
	return difficulties.flatMap((difficulty) => {
		const decks = history.filter(
			(d) =>
				isListed(d) &&
				d.campaign?.difficulty === difficulty &&
				(d.cards.includes(code) || canUse(d))
		);
		if (!decks.length) return [];
		const withCard = decks.filter((d) => d.cards.includes(code));
		return [{ difficulty, decks, withCard, kept: withCard.filter((d) => !d.cardsOut?.[code]) }];
	});
}

/** Each investigator's decks that ran the card, as the investigator usage views count them. */
export function cardUsageCounts(decks: DeckHistoryEntry[]): UsageCounts[] {
	const by = new Map<CardCode, DeckHistoryEntry[]>();
	for (const d of decks) by.set(d.investigator, [...(by.get(d.investigator) ?? []), d]);
	return [...by].map(([code, own]) => ({
		code,
		decks: own.length,
		parallelDecks: own.filter((d) => d.parallel).length,
		parallelFrontDecks: own.filter((d) => hasParallelFront(d.parallel)).length,
		parallelBackDecks: own.filter((d) => hasParallelBack(d.parallel)).length
	}));
}

/** One member of a play group: their listed decks that could use the card (or ran it anyway), and
 *  those of them that ran it, newest first. */
export interface MemberUsage {
	/** An index into the profile subject's `members`. */
	member: number;
	decks: DeckHistoryEntry[];
	withCard: DeckHistoryEntry[];
}

/** Every member of a play group of `members`, those who ran the card in most decks first, then in
 *  roster order. */
export function memberUsage(
	history: DeckHistoryEntry[],
	code: CardCode,
	members: number,
	canUse: (deck: DeckHistoryEntry) => boolean = () => true
): MemberUsage[] {
	return Array.from({ length: members }, (_, member) => {
		const decks = history.filter(
			(d) => isListed(d) && d.member === member && (d.cards.includes(code) || canUse(d))
		);
		return { member, decks, withCard: decks.filter((d) => d.cards.includes(code)) };
	}).sort((a, b) => b.withCard.length - a.withCard.length || a.member - b.member);
}
