import type { Card, Deck } from '@5argon/arkham-kohaku';
import { card as cardUtility } from '@5argon/arkham-kohaku';

export type CampaignSide = 'A' | 'B';
export type DeckPart = 'main' | 'side' | 'extra';
export type SubPriority = 'investigator' | 'main-deck';

export interface CampaignDeckEntry {
	deck: Deck;
	campaign: CampaignSide;
	importIndex: number;
}

export interface CardCopy {
	card: Card;
	deck: Deck;
	deckPart: DeckPart;
	campaign: CampaignSide;
	importIndex: number;
}

export interface OverlapEntry {
	card: Card;
	campaignACopies: CardCopy[];
	campaignBCopies: CardCopy[];
}

export interface ResolutionMapping {
	source: CardCopy;
	destination: CardCopy;
}

export type MappingAlgorithm = 'deck-import-order' | 'same-deck-index';

export function extractCardCopies(decks: CampaignDeckEntry[], forwardToRcore: boolean): CardCopy[] {
	const copies: CardCopy[] = [];

	for (const deckEntry of decks) {
		const { deck, campaign, importIndex } = deckEntry;

		const mapCode = (code: string) => (forwardToRcore ? cardUtility.coreToRcore(code) : code);

		for (const entry of deck.mainDeck) {
			const mappedCode = mapCode(entry.card.code);
			for (let i = 0; i < entry.quantity; i++) {
				copies.push({
					card: { ...entry.card, code: mappedCode },
					deck,
					deckPart: 'main',
					campaign,
					importIndex
				});
			}
		}

		for (const entry of deck.sideDeck) {
			const mappedCode = mapCode(entry.card.code);
			for (let i = 0; i < entry.quantity; i++) {
				copies.push({
					card: { ...entry.card, code: mappedCode },
					deck,
					deckPart: 'side',
					campaign,
					importIndex
				});
			}
		}

		// Extra deck (from meta, like parallel Jim's spirit deck)
		if (deck.meta.extraDeck) {
			for (const entry of deck.meta.extraDeck) {
				const mappedCode = mapCode(entry.card.code);
				for (let i = 0; i < entry.quantity; i++) {
					copies.push({
						card: { ...entry.card, code: mappedCode },
						deck,
						deckPart: 'extra',
						campaign,
						importIndex
					});
				}
			}
		}
	}

	return copies;
}

export function calculateOverlaps(
	campaignADecks: CampaignDeckEntry[],
	campaignBDecks: CampaignDeckEntry[],
	forwardToRcore: boolean
): OverlapEntry[] {
	const campaignACopies = extractCardCopies(campaignADecks, forwardToRcore);
	const campaignBCopies = extractCardCopies(campaignBDecks, forwardToRcore);

	const cardMap = new Map<string, { a: CardCopy[]; b: CardCopy[] }>();

	for (const copy of campaignACopies) {
		if (!cardMap.has(copy.card.code)) {
			cardMap.set(copy.card.code, { a: [], b: [] });
		}
		cardMap.get(copy.card.code)!.a.push(copy);
	}

	for (const copy of campaignBCopies) {
		if (!cardMap.has(copy.card.code)) {
			cardMap.set(copy.card.code, { a: [], b: [] });
		}
		cardMap.get(copy.card.code)!.b.push(copy);
	}

	const overlaps: OverlapEntry[] = [];
	for (const [, { a, b }] of cardMap.entries()) {
		if (a.length > 0 && b.length > 0) {
			overlaps.push({
				card: a[0].card,
				campaignACopies: a,
				campaignBCopies: b
			});
		}
	}

	overlaps.sort((a, b) => a.card.code.localeCompare(b.card.code));

	return overlaps;
}

function resolveDeckImportOrder(
	overlaps: OverlapEntry[],
	subPriority: SubPriority
): ResolutionMapping[] {
	const mappings: ResolutionMapping[] = [];

	for (const overlap of overlaps) {
		const sortedA = [...overlap.campaignACopies].sort((a, b) => {
			if (subPriority === 'investigator') {
				if (a.importIndex !== b.importIndex) return a.importIndex - b.importIndex;
				return deckPartOrder(a.deckPart) - deckPartOrder(b.deckPart);
			} else {
				const partDiff = deckPartOrder(a.deckPart) - deckPartOrder(b.deckPart);
				if (partDiff !== 0) return partDiff;
				return a.importIndex - b.importIndex;
			}
		});

		const sortedB = [...overlap.campaignBCopies].sort((a, b) => {
			if (subPriority === 'investigator') {
				if (a.importIndex !== b.importIndex) return a.importIndex - b.importIndex;
				return deckPartOrder(a.deckPart) - deckPartOrder(b.deckPart);
			} else {
				const partDiff = deckPartOrder(a.deckPart) - deckPartOrder(b.deckPart);
				if (partDiff !== 0) return partDiff;
				return a.importIndex - b.importIndex;
			}
		});

		const pairCount = Math.min(sortedA.length, sortedB.length);
		for (let i = 0; i < pairCount; i++) {
			mappings.push({
				source: sortedA[i],
				destination: sortedB[i]
			});
		}
	}

	return mappings;
}

/**
 * Pairs copies from decks imported at the same position first, then the rest in import order.
 */
function resolveSameDeckIndex(
	overlaps: OverlapEntry[],
	subPriority: SubPriority
): ResolutionMapping[] {
	const mappings: ResolutionMapping[] = [];

	for (const overlap of overlaps) {
		const remainingA = [...overlap.campaignACopies];
		const remainingB = [...overlap.campaignBCopies];

		const pairedA = new Set<number>();
		const pairedB = new Set<number>();

		const aByIndex = groupByImportIndex(remainingA);
		const bByIndex = groupByImportIndex(remainingB);

		const commonIndices = Array.from(aByIndex.keys()).filter((index) => bByIndex.has(index));
		commonIndices.sort((a, b) => a - b);

		for (const index of commonIndices) {
			const aCopies = aByIndex.get(index)!;
			const bCopies = bByIndex.get(index)!;

			const pairCount = Math.min(aCopies.length, bCopies.length);
			for (let i = 0; i < pairCount; i++) {
				mappings.push({
					source: aCopies[i],
					destination: bCopies[i]
				});
				pairedA.add(remainingA.indexOf(aCopies[i]));
				pairedB.add(remainingB.indexOf(bCopies[i]));
			}
		}

		const unpairedA = remainingA.filter((_, index) => !pairedA.has(index));
		const unpairedB = remainingB.filter((_, index) => !pairedB.has(index));

		unpairedA.sort((a, b) => {
			if (subPriority === 'investigator') {
				if (a.importIndex !== b.importIndex) return a.importIndex - b.importIndex;
				return deckPartOrder(a.deckPart) - deckPartOrder(b.deckPart);
			} else {
				const partDiff = deckPartOrder(a.deckPart) - deckPartOrder(b.deckPart);
				if (partDiff !== 0) return partDiff;
				return a.importIndex - b.importIndex;
			}
		});

		unpairedB.sort((a, b) => {
			if (subPriority === 'investigator') {
				if (a.importIndex !== b.importIndex) return a.importIndex - b.importIndex;
				return deckPartOrder(a.deckPart) - deckPartOrder(b.deckPart);
			} else {
				const partDiff = deckPartOrder(a.deckPart) - deckPartOrder(b.deckPart);
				if (partDiff !== 0) return partDiff;
				return a.importIndex - b.importIndex;
			}
		});

		const remainingPairCount = Math.min(unpairedA.length, unpairedB.length);
		for (let i = 0; i < remainingPairCount; i++) {
			mappings.push({
				source: unpairedA[i],
				destination: unpairedB[i]
			});
		}
	}

	return mappings;
}

export function resolveMappings(
	overlaps: OverlapEntry[],
	algorithm: MappingAlgorithm,
	subPriority: SubPriority = 'main-deck'
): ResolutionMapping[] {
	switch (algorithm) {
		case 'deck-import-order':
			return resolveDeckImportOrder(overlaps, subPriority);
		case 'same-deck-index':
			return resolveSameDeckIndex(overlaps, subPriority);
		default:
			return [];
	}
}

function deckPartOrder(part: DeckPart): number {
	switch (part) {
		case 'main':
			return 0;
		case 'extra':
			return 1;
		case 'side':
			return 2;
		default:
			return 3;
	}
}

function groupByImportIndex(copies: CardCopy[]): Map<number, CardCopy[]> {
	const map = new Map<number, CardCopy[]>();
	for (const copy of copies) {
		if (!map.has(copy.importIndex)) {
			map.set(copy.importIndex, []);
		}
		map.get(copy.importIndex)!.push(copy);
	}
	return map;
}
