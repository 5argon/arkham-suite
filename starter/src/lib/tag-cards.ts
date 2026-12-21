import { card as cardUtil, Product, type Card } from '@5argon/arkham-kohaku';
import type { BuildQlTag } from '@5argon/arkham-life-ui/buildql';
import { createRepository, hydrate, passesToPartner } from '@5argon/arkham-tags';
import rawCards from '@5argon/arkham-tags/cards.json';

import { getAllCards } from '$lib/card-data';

/**
 * The cards behind the tags. Every number and list of the Tag Explorer comes from `cardsWith`, and its
 * search looks through the same `countedCards`, so they always agree.
 */

/** The tags of every printing, from the public `cards.json` of the tags package. */
export const tagRepo = createRepository(hydrate(rawCards));

let cardsByCode: Map<string, Card> | null = null;

export function cardByCode(code: string): Card | undefined {
	cardsByCode ??= new Map(getAllCards().map((card) => [card.code, card]));
	return cardsByCode.get(code);
}

/** Printings in the order the counted one is picked from. */
const PRINTING_RANK: Partial<Record<Product, number>> = {
	[Product.RevisedCoreSet]: 0,
	[Product.CoreSet]: 2
};
const printingRank = (c: Card): number => PRINTING_RANK[c.product] ?? 1;

/** The first printing at the end of a card's chain of duplicates, the card all its reprints are. A
 *  significant modified reprint (the 2026 Core Set's Machete) is a card of its own. */
export function printingIdentity(code: string): string {
	let at = cardByCode(code);
	if (!at) return code;
	const seen = new Set([at.code]);
	while (
		at.duplicateOf &&
		!seen.has(at.duplicateOf) &&
		!cardUtil.isSignificantModifiedReprint(at)
	) {
		const next = cardByCode(at.duplicateOf);
		if (!next) return at.duplicateOf;
		seen.add(next.code);
		at = next;
	}
	return at.code;
}

let textByPrinting: Map<string, string | undefined> | null = null;

/** A card's text, whichever of its printings is asked. */
export function printedText(code: string): string | undefined {
	textByPrinting ??= new Map(tagRepo.cards.map((h) => [printingIdentity(h.code), h.text]));
	return textByPrinting.get(printingIdentity(code));
}

/** The player cards outside campaigns, each once, as the printing arkham.life counts them under (the
 *  Revised Core Set's, else the lowest code outside the Core Set). */
let counted: Card[] | null = null;

export function countedCards(): Card[] {
	if (counted) return counted;
	const printings = new Map<string, Card[]>();
	for (const c of getAllCards()) {
		if (!cardUtil.playerCardsNonCampaignFilter(c)) continue;
		const identity = printingIdentity(c.code);
		printings.set(identity, [...(printings.get(identity) ?? []), c]);
	}
	counted = [...printings.values()].map(
		(cards) =>
			[...cards].sort(
				(a, b) => printingRank(a) - printingRank(b) || a.code.localeCompare(b.code)
			)[0]
	);
	return counted;
}

const tagsByCode = new Map<string, BuildQlTag[]>(
	tagRepo.cards.map((h) => [
		h.code,
		[...(h.tags as unknown as BuildQlTag[]), ...h.compoundTags.map((type) => ({ type }))]
	])
);

/** The tags and compound tags of a card itself: Hallowed Mirror has none of Soothing Melody's. */
export const tagsOn = (card: Card): BuildQlTag[] => tagsByCode.get(card.code) ?? [];

/** Those, and the tags of the cards bonded to it but `keyword-bonded`, as arkham.life counts a deck that
 *  holds it: Miracle Wish brings Evanescent Ascension. Only for a list linked from there. */
export const tagsInDeck = (card: Card): BuildQlTag[] => [
	...tagsOn(card),
	...(card.bondedCardsCardCodes ?? []).flatMap((code) =>
		tagsOn({ code } as Card).filter((tag) => passesToPartner(tag.type))
	)
];

let cardsByTag: Map<string, Card[]> | null = null;

/** The cards with a tag or a compound tag, each once however often it was printed. */
export function cardsWith(id: string): readonly Card[] {
	if (!cardsByTag) {
		cardsByTag = new Map();
		for (const card of countedCards()) {
			for (const type of new Set(tagsOn(card).map((tag) => tag.type))) {
				const cards = cardsByTag.get(type);
				if (cards) cards.push(card);
				else cardsByTag.set(type, [card]);
			}
		}
	}
	return cardsByTag.get(id) ?? [];
}
