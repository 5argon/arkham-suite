/** One identity per card and per investigator across their printings, so a reprint never splits a
 *  count: Emergency Cache from the Core Set, the Revised Core Set and a starter deck is one card,
 *  and Roland Banks from any box, parallel, novella or not, is one investigator. A Chapter 2
 *  investigator who only shares a name with a Chapter 1 one (the 2026 Core Set's Daniela Reyes) is
 *  an investigator of their own. */
import {
	card as cardUtils,
	CardClass,
	CardType,
	Product,
	productChapterTwo,
	productCoreSets,
	type Card,
	type CardCode
} from '@5argon/arkham-kohaku';
import { cardByCode, getAllCards } from '$lib/card-data';
import * as m from '$lib/paraglide/messages.js';

/** The card classes, in display order. */
export const PLAYER_CLASSES: readonly string[] = Object.values(CardClass);

/** The card types a deck is built from, in display order. */
export const CARD_TYPES = ['asset', 'event', 'skill'] as const;
export type PlayerCardType = (typeof CARD_TYPES)[number];

/** A card's classes, `neutral` for a classless one. */
export function cardClasses(c: Card): string[] {
	const slots = c.cardClass;
	const classes = [slots?.class1, slots?.class2, slots?.class3].flatMap((x) =>
		x ? [String(x)] : []
	);
	return classes.length ? classes : ['neutral'];
}

/** Printings in the order the canonical one is picked from. */
const PRINTING_RANK: Partial<Record<Product, number>> = {
	[Product.RevisedCoreSet]: 0,
	[Product.CoreSet]: 2
};
const printingRank = (c: Card): number => PRINTING_RANK[c.product] ?? 1;

/** The first printing at the end of a card's chain of duplicates. A significant modified reprint (the
 *  2026 Core Set's Machete) starts a card of its own; the other modified reprints fold. */
function firstPrinting(card: Card): CardCode {
	const seen = new Set<CardCode>([card.code]);
	let at = card;
	while (
		at.duplicateOf &&
		!seen.has(at.duplicateOf) &&
		!cardUtils.isSignificantModifiedReprint(at)
	) {
		const next = cardByCode(at.duplicateOf);
		if (!next) return at.duplicateOf;
		seen.add(next.code);
		at = next;
	}
	return at.code;
}

let _canon: Map<CardCode, CardCode> | null = null;
let _printings: Map<CardCode, Card[]> | null = null;
function canonMaps(): { canon: Map<CardCode, CardCode>; printings: Map<CardCode, Card[]> } {
	if (_canon && _printings) return { canon: _canon, printings: _printings };
	const groups = new Map<CardCode, Card[]>();
	for (const c of getAllCards()) {
		// Investigators have an identity of their own (canonInvestigator).
		if (c.cardType === CardType.Investigator) continue;
		const first = firstPrinting(c);
		const group = groups.get(first);
		if (group) group.push(c);
		else groups.set(first, [c]);
	}
	_canon = new Map();
	_printings = new Map();
	for (const group of groups.values()) {
		if (group.length < 2) continue;
		const canon = [...group].sort(
			(a, b) => printingRank(a) - printingRank(b) || a.code.localeCompare(b.code)
		)[0];
		_printings.set(canon.code, group);
		for (const c of group) _canon.set(c.code, canon.code);
	}
	return { canon: _canon, printings: _printings };
}

/** The printing every reprint of a card is counted under: the Revised Core Set one when there is
 *  one, else the lowest code outside the old Core Set. */
export function canonCardCode(code: CardCode): CardCode {
	return canonMaps().canon.get(code) ?? code;
}

/** The cards a deck running this printing counts for: the card itself, and for a significant modified
 *  reprint the original as well. Running the original never counts for the reprint. */
export function countsFor(code: CardCode): CardCode[] {
	const canon = canonCardCode(code);
	const card = cardByCode(canon);
	return card?.duplicateOf && cardUtils.isSignificantModifiedReprint(card)
		? [canon, canonCardCode(card.duplicateOf)]
		: [canon];
}

/** Every printing of a card, the card itself included. */
export function cardPrintings(code: CardCode): Card[] {
	const { canon, printings } = canonMaps();
	const group = printings.get(canon.get(code) ?? code);
	if (group) return group;
	const card = cardByCode(code);
	return card ? [card] : [];
}

/** Whether any printing of a card comes in a core set. */
export function hasCorePrinting(code: CardCode): boolean {
	return cardPrintings(code).some((c) => productCoreSets.includes(c.product));
}

let _pool: Card[] | null = null;
/** Every player card a deck can be built from, one per canonical printing. */
export function canonPlayerCards(): Card[] {
	return (_pool ??= getAllCards().filter(
		(c) => cardUtils.deckbuildingPlayerCardsFilter(c) && canonCardCode(c.code) === c.code
	));
}

/** A parallel investigator's side: their own front or back, a different card from the regular one. */
export const isParallelCode = (code: CardCode): boolean => code.startsWith('90');

/** Printed in a Chapter 2 product: the 2026 Core Set or an Investigator Deck. Such an investigator
 *  is new even where a Chapter 1 one has the same name, while a novella or promo printing (or a
 *  reprint, a parallel) repeats its investigator. */
export const isChapterTwo = (c: Card): boolean => productChapterTwo.includes(c.product);

let _canonInvestigator: Map<CardCode, CardCode> | null = null;
function canonInvestigatorMap(): Map<CardCode, CardCode> {
	if (_canonInvestigator) return _canonInvestigator;
	const byName = new Map<string, Card[]>();
	for (const c of getAllCards()) {
		if (c.cardType !== CardType.Investigator) continue;
		// Agatha Crane came as two investigators, one of each class.
		const key = `${c.name}|${isChapterTwo(c) ? 2 : 1}|${investigatorClass(c.code)}`;
		const group = byName.get(key);
		if (group) group.push(c);
		else byName.set(key, [c]);
	}
	_canonInvestigator = new Map();
	for (const group of byName.values()) {
		// The original printing: not an alternate of another, not parallel, lowest code.
		const canon = [...group].sort(
			(a, b) =>
				Number(!!a.alternateOfCardCode) - Number(!!b.alternateOfCardCode) ||
				Number(isParallelCode(a.code)) - Number(isParallelCode(b.code)) ||
				a.code.localeCompare(b.code)
		)[0];
		for (const c of group) _canonInvestigator.set(c.code, canon.code);
	}
	return _canonInvestigator;
}

/** The printing every version of an investigator (reprint, parallel, novella or promo) is counted
 *  under. */
export function canonInvestigator(code: CardCode): CardCode {
	return canonInvestigatorMap().get(code) ?? code;
}

let _investigators: Card[] | null = null;
/** One card per investigator, by set then number. */
export function investigatorIdentities(): Card[] {
	if (!_investigators) {
		const codes = new Set(
			getAllCards()
				.filter((c) => cardUtils.deckbuildingInvestigatorCardsFilter(c))
				.map((c) => canonInvestigator(c.code))
		);
		_investigators = [...codes]
			.map((code) => cardByCode(code))
			.filter((c): c is Card => !!c)
			.sort((a, b) => a.code.localeCompare(b.code));
	}
	return _investigators;
}

/** Every printing of an investigator, the canonical one first, so ownership of any one of them
 *  counts. */
export function investigatorPrintings(canon: CardCode): Card[] {
	return getAllCards()
		.filter((c) => c.cardType === CardType.Investigator && canonInvestigator(c.code) === canon)
		.sort((a, b) => Number(b.code === canon) - Number(a.code === canon));
}

/** An investigator's parallel printing, if it has one. */
export function parallelPrinting(canon: CardCode): Card | undefined {
	return investigatorPrintings(canon).find((c) => isParallelCode(c.code));
}

/** The investigator card asks for a choice when building the deck: a class, an option, two classes
 *  or a deck size. */
const asksForChoice = (c: Card): boolean =>
	(c.deckOptions ?? []).some((o) => o.factionSelect || o.optionSelect || o.deckSizeSelect);

/** The back a deck was built on asks for a deckbuilding choice: the parallel back when the deck
 *  used it, else the investigator's own (parallel Wendy Adams' does, hers doesn't). */
export function deckBackAsksForChoice(
	canon: CardCode,
	parallel: 'front' | 'back' | 'both' | undefined
): boolean {
	const back = hasParallelBack(parallel) ? parallelPrinting(canon) : cardByCode(canon);
	return !!back && asksForChoice(back);
}

/** An investigator sharing a name with one of another class in the same chapter. */
function isClassNamesake(canon: CardCode): boolean {
	const card = cardByCode(canon);
	return (
		!!card &&
		investigatorIdentities().some(
			(c) => c.name === card.name && c.code !== canon && isChapterTwo(c) === isChapterTwo(card)
		)
	);
}

/** An investigator's name, with the class for one of two classes ("Agatha Crane (Mystic)"). A Chapter 2
 *  namesake has the plain name: its card art tells it apart. */
export function investigatorName(code: CardCode): string {
	const card = cardByCode(code);
	if (!card) return code;
	const canon = canonInvestigator(code);
	if (isClassNamesake(canon))
		return m.investigators_name_class({
			name: card.name,
			cls: m.shared_class({ class: investigatorClass(canon) })
		});
	return card.name;
}

/** The printing a deck played as its investigator: the front picked for it, unless that is a
 *  parallel (a parallel counts as the investigator's own), so a deck built on the original Daniela
 *  Reyes with the 2026 Core Set front plays the 2026 Daniela Reyes. */
export function deckFrontCode(inv: {
	investigatorCode: CardCode;
	alternateFrontCode?: CardCode | null;
}): CardCode {
	const front = inv.alternateFrontCode;
	return front && !isParallelCode(front) ? front : inv.investigatorCode;
}

/** The investigators of a play's decks, whoever played them, by canonical printing. */
export function playInvestigators(
	decks: readonly { investigator: Parameters<typeof deckFrontCode>[0] }[]
): CardCode[] {
	return [...new Set(decks.map((d) => canonInvestigator(deckFrontCode(d.investigator))))];
}

/** Which side of a deck's investigator is the parallel printing. */
export function parallelSides(
	front: CardCode | null | undefined,
	back: CardCode | null | undefined
): 'front' | 'back' | 'both' | null {
	const f = !!front && isParallelCode(front);
	const b = !!back && isParallelCode(back);
	return f && b ? 'both' : f ? 'front' : b ? 'back' : null;
}

/** Which sides a deck took from the parallel; none when null or unset. */
export type ParallelSides = 'front' | 'back' | 'both' | null | undefined;

export const hasParallelFront = (sides: ParallelSides): boolean =>
	sides === 'front' || sides === 'both';

export const hasParallelBack = (sides: ParallelSides): boolean =>
	sides === 'back' || sides === 'both';

/** The class printed on an investigator card (`neutral` for an unknown code). */
export function investigatorClass(code: CardCode): string {
	return String(cardByCode(code)?.cardClass?.class1 ?? 'neutral');
}

/**
 * The campaign deck an investigator named in the log stands for: the deck with the same investigator,
 * else the one with the same name, since a campaign never holds two investigators of one name. The
 * log can name another printing than the deck: an ArkhamCards import writes Tommy Muldoon's original
 * card (06001) where the deck is his Chapter 2 one (60151). Null when no deck matches.
 */
export function campaignInvestigatorOf(
	code: CardCode,
	deckCodes: readonly CardCode[]
): CardCode | null {
	const canon = canonInvestigator(code);
	const same = deckCodes.find((d) => canonInvestigator(d) === canon);
	if (same) return same;
	const name = investigatorName(code);
	return deckCodes.find((d) => investigatorName(d) === name) ?? null;
}
