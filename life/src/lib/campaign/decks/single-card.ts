/** One player card's page: what the subject's decks did with it, read from the decks the profile
 *  lists (a deck it doesn't list keeps what it ran to itself). */
import type { Card, CardCode, Product } from '@5argon/arkham-kohaku';
import { trackedInvestigatorRoster } from '$lib/campaign/decks/investigator-views';
import { usableCards } from '$lib/campaign/decks/deck-access';
import { investigatorName } from '$lib/campaign/decks/card-identity';
import type { DeckHistoryEntry, InvestigatorCareer } from '$lib/profile/profile-types';

/** A deck the profile lists: its cards are known. */
const isListed = (d: DeckHistoryEntry): boolean => d.campaign !== null || d.source === 'detached';

/** The listed decks that ran the card in any version, newest first. */
export function decksRunningCard(history: DeckHistoryEntry[], code: CardCode): DeckHistoryEntry[] {
	return history.filter((d) => isListed(d) && d.cards.includes(code));
}

/** How far into its upgrades a deck was, by the XP it had spent: 0–9, 10–19, 20–29, 30 and more. */
export const XP_BANDS = [0, 10, 20, 30] as const;
export function xpBand(xp: number): number {
	let band = 0;
	XP_BANDS.forEach((from, i) => {
		if (xp >= from) band = i;
	});
	return band;
}

/** A level 0 card: the decks that took it out, by how much XP they had spent by then, and those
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
		bands[xpBand(d.xpPath?.[out] ?? 0)].push(d);
	}
	return { removed, kept, bands };
}

/** A card with a level: the decks that had it from their first version, and those that bought it
 *  later, by how much XP they had spent by the version it came in at. */
export interface PurchaseTiming {
	atStart: DeckHistoryEntry[];
	bought: DeckHistoryEntry[];
	/** `bought` by `XP_BANDS`. */
	bands: DeckHistoryEntry[][];
}

export function purchaseTiming(decks: DeckHistoryEntry[], code: CardCode): PurchaseTiming {
	const bands: DeckHistoryEntry[][] = XP_BANDS.map(() => []);
	const atStart: DeckHistoryEntry[] = [];
	const bought: DeckHistoryEntry[] = [];
	for (const d of decks) {
		const at = d.cardsIn?.[code];
		if (at === undefined) {
			atStart.push(d);
			continue;
		}
		bought.push(d);
		bands[xpBand(d.xpPath?.[at] ?? 0)].push(d);
	}
	return { atStart, bought, bands };
}

/** At one difficulty: the listed decks played on it, and those of them that ran the card. */
export interface DifficultyShare {
	difficulty: string;
	decks: DeckHistoryEntry[];
	withCard: DeckHistoryEntry[];
}

/** Each of `difficulties` some listed deck was played on, in their order. A detached deck has no
 *  difficulty. */
export function difficultyShares(
	history: DeckHistoryEntry[],
	code: CardCode,
	difficulties: readonly string[]
): DifficultyShare[] {
	return difficulties.flatMap((difficulty) => {
		const decks = history.filter((d) => isListed(d) && d.campaign?.difficulty === difficulty);
		return decks.length
			? [{ difficulty, decks, withCard: decks.filter((d) => d.cards.includes(code)) }]
			: [];
	});
}

/** One investigator who can take the card, or who played it anyway: their listed decks that ran it. */
export interface CardInvestigator {
	code: CardCode;
	decks: DeckHistoryEntry[];
}

/** The tracked investigators who can take the card on either back, and anyone else whose decks ran
 *  it; those who ran it most first, then by name. */
export function cardInvestigators(
	card: Card,
	trackedProducts: Product[] | null,
	careers: InvestigatorCareer[],
	decks: DeckHistoryEntry[]
): CardInvestigator[] {
	const canTake = (inv: Card) =>
		usableCards(inv.code, 'regular').has(card.code) ||
		usableCards(inv.code, 'parallel').has(card.code);
	const codes = new Set(
		trackedInvestigatorRoster(trackedProducts, canTake, careers).map((r) => r.card.code)
	);
	for (const d of decks) codes.add(d.investigator);
	return [...codes]
		.map((code) => ({ code, decks: decks.filter((d) => d.investigator === code) }))
		.sort(
			(a, b) =>
				b.decks.length - a.decks.length ||
				investigatorName(a.code).localeCompare(investigatorName(b.code))
		);
}
