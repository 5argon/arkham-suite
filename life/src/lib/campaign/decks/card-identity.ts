/** One identity per card and per investigator across their printings, so a reprint never splits a
 *  count: Emergency Cache from the Core Set, the Revised Core Set and a starter deck is one card,
 *  and Roland Banks from any box, parallel or not, is one investigator. */
import {
	card as cardUtils,
	CardType,
	Product,
	type Card,
	type CardCode
} from '@5argon/arkham-kohaku';
import { cardByCode, getAllCards } from '$lib/card-data';

/** Printings in the order the canonical one is picked from. */
const PRINTING_RANK: Partial<Record<Product, number>> = {
	[Product.RevisedCoreSet]: 0,
	[Product.CoreSet]: 2
};
const printingRank = (c: Card): number => PRINTING_RANK[c.product] ?? 1;

/** A reprint shares its name, subname, level, type and class. The class tells apart the two
 *  same-level versions of a multi-class upgrade (.45 Thompson for Guardian and for Rogue). */
const printingKey = (c: Card): string =>
	[
		c.name,
		c.subname ?? '',
		c.xp ?? 0,
		c.cardType,
		c.cardClass?.class1 ?? '',
		c.weakness ?? ''
	].join('|');

let _canon: Map<CardCode, CardCode> | null = null;
function canonMap(): Map<CardCode, CardCode> {
	if (_canon) return _canon;
	const groups = new Map<string, Card[]>();
	for (const c of getAllCards()) {
		const isPlayerType =
			c.cardType === CardType.Asset ||
			c.cardType === CardType.Event ||
			c.cardType === CardType.Skill;
		// Weaknesses are treacheries and enemies too (Amnesia, Mob Enforcer).
		if (!isPlayerType && !c.weakness) continue;
		const key = printingKey(c);
		const group = groups.get(key);
		if (group) group.push(c);
		else groups.set(key, [c]);
	}
	_canon = new Map();
	for (const group of groups.values()) {
		if (group.length < 2) continue;
		const canon = [...group].sort(
			(a, b) => printingRank(a) - printingRank(b) || a.code.localeCompare(b.code)
		)[0];
		for (const c of group) _canon.set(c.code, canon.code);
	}
	return _canon;
}

/** The printing every reprint of a player card is counted under. */
export function canonCardCode(code: CardCode): CardCode {
	return canonMap().get(code) ?? code;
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

/** Every printing of an investigator, so ownership of any one of them counts. */
export function investigatorPrintings(canon: CardCode): Card[] {
	return getAllCards().filter(
		(c) => c.cardType === CardType.Investigator && canonInvestigator(c.code) === canon
	);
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

/** An investigator's class, lowercased (`neutral` for the classless). */
export function investigatorClass(code: CardCode): string {
	return String(cardByCode(code)?.cardClass?.class1 ?? 'neutral');
}
