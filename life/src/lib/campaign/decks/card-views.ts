/** Rankings and breakdowns of the per-card stats for the Player Cards widgets, narrowed to a card
 *  class or card type by the page they sit on. */
import { CardType, type Card, type CardCode, type Product } from '@5argon/arkham-kohaku';
import { cardByCode, getAllCards } from '$lib/card-data';
import { ownedPlayerCards } from '$lib/campaign/utils/card-filters';
import { isCardOwned } from '$lib/campaign/utils/ownership';
import type { CardStat } from '$lib/profile/profile-types';
import { canonCardCode } from './card-identity';
import { cardClasses } from './deck-career';

export type CardTypeFilter = 'asset' | 'event' | 'skill';

const TYPE_OF: Record<CardTypeFilter, CardType> = {
	asset: CardType.Asset,
	event: CardType.Event,
	skill: CardType.Skill
};

export interface CardRank {
	card: Card;
	stat: CardStat;
}

export interface CardFilter {
	cls?: string | null;
	type?: CardTypeFilter | null;
}

/** Every card the decks ran that passes the filter, unsorted. */
export function rankedCards(
	cardStats: Record<CardCode, CardStat>,
	filter: CardFilter = {}
): CardRank[] {
	const out: CardRank[] = [];
	for (const [code, stat] of Object.entries(cardStats)) {
		const card = cardByCode(code);
		if (!card) continue;
		if (filter.cls && !cardClasses(card).includes(filter.cls)) continue;
		if (filter.type && card.cardType !== TYPE_OF[filter.type]) continue;
		out.push({ card, stat });
	}
	return out;
}

const byName = (a: CardRank, b: CardRank) =>
	a.card.name.localeCompare(b.card.name) || (a.card.xp ?? 0) - (b.card.xp ?? 0);

/** The top `count` by a stat, zeroes left out. */
export function topBy(
	ranks: CardRank[],
	value: (r: CardRank) => number,
	count: number
): CardRank[] {
	return ranks
		.filter((r) => value(r) > 0)
		.sort((a, b) => value(b) - value(a) || b.stat.decks - a.stat.decks || byName(a, b))
		.slice(0, count);
}

/** Share of the decks that could include the card and did, 0–1. */
export const pickRate = (r: CardRank): number =>
	r.stat.eligible ? r.stat.decks / r.stat.eligible : 0;

/** The cards picked most often by the decks that could take them. A card few decks could take says
 *  little, so it needs `minEligible` of them. */
export function topPickRates(ranks: CardRank[], minEligible: number, count: number): CardRank[] {
	return ranks
		.filter((r) => r.stat.eligible >= minEligible)
		.sort((a, b) => pickRate(b) - pickRate(a) || b.stat.decks - a.stat.decks || byName(a, b))
		.slice(0, count);
}

/** The decks a pick rate needs before it is worth showing: a fifth of the lists, at least 3. */
export function pickRateFloor(lists: number): number {
	return Math.max(3, Math.ceil(lists / 5));
}

export interface TraitUse {
	trait: string;
	/** Deck inclusions: one per deck and card. */
	decks: number;
	/** Distinct cards. */
	cards: number;
}

/** The traits of the cards the decks ran, most included first. */
export function traitUsage(ranks: CardRank[], count: number): TraitUse[] {
	const by = new Map<string, TraitUse>();
	for (const r of ranks)
		for (const trait of r.card.traits ?? []) {
			if (!trait) continue;
			const t = by.get(trait) ?? { trait, decks: 0, cards: 0 };
			t.decks += r.stat.decks;
			t.cards++;
			by.set(trait, t);
		}
	return [...by.values()]
		.sort((a, b) => b.decks - a.decks || a.trait.localeCompare(b.trait))
		.slice(0, count);
}

/** Slot groups in display order; a two-handed asset is its own group. */
export const LOADOUT_SLOTS = [
	'Hand',
	'Hand x2',
	'Arcane',
	'Ally',
	'Accessory',
	'Body',
	'Head',
	'Tarot'
] as const;
export type LoadoutSlot = (typeof LOADOUT_SLOTS)[number];

/** The most-run assets of each slot, slots nothing was run in left out. */
export function loadout(
	ranks: CardRank[],
	perSlot: number
): { slot: LoadoutSlot; cards: CardRank[] }[] {
	return LOADOUT_SLOTS.flatMap((slot) => {
		// `Arcane x2` assets sit with the other arcane ones.
		const inSlot = ranks.filter((r) =>
			(r.card.slots ?? []).some(
				(s) => String(s) === slot || (slot === 'Arcane' && String(s) === 'Arcane x2')
			)
		);
		const cards = topBy(inSlot, (r) => r.stat.decks, perSlot);
		return cards.length ? [{ slot, cards }] : [];
	});
}

/** Purchases by card level 1–5: index 0 is level 1. */
export function purchasesByLevel(ranks: CardRank[]): number[] {
	const out = [0, 0, 0, 0, 0];
	for (const r of ranks) {
		const level = r.card.xp ?? 0;
		if (level >= 1 && level <= 5) out[level - 1] += r.stat.bought;
	}
	return out;
}

export interface ProductUse {
	product: Product;
	played: number;
	total: number;
}

/** How many of each owned product's player cards the decks ever ran, most cards first. A reprint
 *  counts as played when any printing was. */
export function productUsage(
	cardStats: Record<CardCode, CardStat>,
	ownedProducts: Product[] | null
): ProductUse[] {
	const by = new Map<Product, ProductUse>();
	for (const c of ownedPlayerCards(ownedProducts, null)) {
		const u = by.get(c.product) ?? { product: c.product, played: 0, total: 0 };
		u.total++;
		if (cardStats[canonCardCode(c.code)]) u.played++;
		by.set(c.product, u);
	}
	return [...by.values()].sort((a, b) => b.total - a.total);
}

/** Every basic weakness there is to draw, one per card, by card number: those of the owned products,
 *  so an unowned one is never a blank to fill, plus any the decks drew anyway. */
export function basicWeaknessPool(ownedProducts: Product[] | null, drawn: CardCode[] = []): Card[] {
	const codes = new Set<CardCode>(drawn);
	for (const c of getAllCards()) {
		if (c.subtypeCode !== 'basicweakness' || c.quantity > 10) continue;
		if (isCardOwned(c.product, ownedProducts)) codes.add(canonCardCode(c.code));
	}
	return [...codes]
		.map((code) => cardByCode(code))
		.filter((c): c is Card => !!c)
		.sort((a, b) => a.code.localeCompare(b.code));
}

/** Labels for cards shown side by side: the name with its level, or the subname where two of them
 *  share a name (Lily Chen's Disciplines). */
export function cardLabels(codes: CardCode[]): Map<CardCode, string> {
	const cards = codes.flatMap((code) => {
		const card = cardByCode(code);
		return card ? [card] : [];
	});
	const names = new Map<string, number>();
	for (const c of cards) {
		const key = `${c.name}|${c.xp ?? 0}`;
		names.set(key, (names.get(key) ?? 0) + 1);
	}
	return new Map(
		cards.map((c) => {
			const clash = (names.get(`${c.name}|${c.xp ?? 0}`) ?? 0) > 1;
			const name = clash && c.subname ? c.subname : c.name;
			return [c.code, c.xp ? `${name} (${c.xp})` : name];
		})
	);
}
