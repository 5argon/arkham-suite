/** One identity per card and per investigator across their printings, so a reprint never splits a
 *  count: Emergency Cache from the Core Set, the Revised Core Set and a starter deck is one card,
 *  and Roland Banks from any box, parallel or not, is one investigator. */
import {
	card as cardUtils,
	CardClass,
	CardType,
	Product,
	productCoreSets,
	type Card,
	type CardCode
} from '@5argon/arkham-kohaku';
import { cardByCode, getAllCards } from '$lib/card-data';
import cardsData from '$lib/data/cards.json';

/** The card classes, in display order. */
export const PLAYER_CLASSES: readonly string[] = Object.values(CardClass);

/** The card types a deck is built from, in display order. */
export const CARD_TYPES = ['asset', 'event', 'skill'] as const;
export type PlayerCardType = (typeof CARD_TYPES)[number];

const PLAYER_CARD_TYPE: Partial<Record<CardType, PlayerCardType>> = {
	[CardType.Asset]: 'asset',
	[CardType.Event]: 'event',
	[CardType.Skill]: 'skill'
};

/** Whether a card is an asset, an event or a skill; undefined for anything else. */
export function playerCardType(c: Card): PlayerCardType | undefined {
	return PLAYER_CARD_TYPE[c.cardType];
}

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

/** The card data names the printing a reprint duplicates. The resolved cards don't carry the link,
 *  so it is read from the bundled data. */
const DUPLICATE_OF = new Map<CardCode, CardCode>(
	(cardsData as unknown as { code: CardCode; duplicate_of?: CardCode }[]).flatMap((c) =>
		c.duplicate_of ? [[c.code, c.duplicate_of] as const] : []
	)
);

/** The first printing at the end of a card's chain of duplicates. */
function firstPrinting(code: CardCode): CardCode {
	const seen = new Set<CardCode>();
	let at = code;
	for (let next = DUPLICATE_OF.get(at); next && !seen.has(next); next = DUPLICATE_OF.get(at)) {
		seen.add(at);
		at = next;
	}
	return at;
}

let _canon: Map<CardCode, CardCode> | null = null;
let _printings: Map<CardCode, Card[]> | null = null;
function canonMaps(): { canon: Map<CardCode, CardCode>; printings: Map<CardCode, Card[]> } {
	if (_canon && _printings) return { canon: _canon, printings: _printings };
	const groups = new Map<CardCode, Card[]>();
	for (const c of getAllCards()) {
		// Investigators have an identity of their own (canonInvestigator).
		if (c.cardType === CardType.Investigator) continue;
		const first = firstPrinting(c.code);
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

const isParallelCode = (code: CardCode): boolean => code.startsWith('90');

let _canonInvestigator: Map<CardCode, CardCode> | null = null;
function canonInvestigatorMap(): Map<CardCode, CardCode> {
	if (_canonInvestigator) return _canonInvestigator;
	const byName = new Map<string, Card[]>();
	for (const c of getAllCards()) {
		if (c.cardType !== CardType.Investigator) continue;
		const group = byName.get(c.name);
		if (group) group.push(c);
		else byName.set(c.name, [c]);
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

/** The printing every version of an investigator (reprint, parallel, promo, second class) is
 *  counted under. */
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

/** Which side of a deck's investigator is the parallel printing. */
export function parallelSides(
	front: CardCode | null | undefined,
	back: CardCode | null | undefined
): 'front' | 'back' | 'both' | null {
	const f = !!front && isParallelCode(front);
	const b = !!back && isParallelCode(back);
	return f && b ? 'both' : f ? 'front' : b ? 'back' : null;
}

/** The class printed on an investigator card (`neutral` for an unknown code). */
export function investigatorClass(code: CardCode): string {
	return String(cardByCode(code)?.cardClass?.class1 ?? 'neutral');
}
