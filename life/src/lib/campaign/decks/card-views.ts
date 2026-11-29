/** Rankings and breakdowns of the per-card stats for the Player Cards widgets, narrowed to a card
 *  class or card type by the page they sit on. */
import {
	card as cardUtils,
	CardType,
	Product,
	Slot,
	type Card,
	type CardCode
} from '@5argon/arkham-kohaku';
import type { CardItem } from '@5argon/arkham-life-ui';
import { cardByCode, getAllCards } from '$lib/card-data';
import { isCardOwned } from '$lib/campaign/utils/ownership';
import type {
	CardCount,
	CardStat,
	InvestigatorCareer,
	ProfilePayload,
	UsedOnceEntry,
	UsedOnceMap
} from '$lib/profile/profile-types';
import * as m from '$lib/paraglide/messages.js';
import {
	canonCardCode,
	canonPlayerCards,
	cardClasses,
	cardPrintings,
	hasCorePrinting,
	type PlayerCardType
} from './card-identity';

const TYPE_OF: Record<PlayerCardType, CardType> = {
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
	type?: PlayerCardType | null;
}

type CardStats = Record<CardCode, CardStat>;

/** Every card the decks ran that passes the filter, unsorted. */
export function rankedCards(cardStats: CardStats, filter: CardFilter = {}): CardRank[] {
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

/** Every player card with an owned printing, one per card, optionally of one class. */
export function ownedCanonCards(ownedProducts: Product[] | null, cls: string | null): Card[] {
	return canonPlayerCards().filter(
		(c) =>
			(!cls || cardClasses(c).includes(cls)) &&
			(ownedProducts === null ||
				cardPrintings(c.code).some((p) => isCardOwned(p.product, ownedProducts)))
	);
}

/** Decks that ran a card, whatever its printing. */
const decksOf = (cardStats: CardStats, code: CardCode): number =>
	cardStats[canonCardCode(code)]?.decks ?? 0;

/** The owned cards outside the core sets that the decks ran: no printing of them comes in a core
 *  set. */
export function ownedNonCoreRanks(
	cardStats: CardStats,
	ownedProducts: Product[] | null,
	cls: string | null
): CardRank[] {
	return ownedCanonCards(ownedProducts, cls).flatMap((card) => {
		const stat = cardStats[card.code];
		return stat && !hasCorePrinting(card.code) ? [{ card, stat }] : [];
	});
}

/** Icon-grid items lit by the decks that ran each card. */
function litItems(cards: Card[], cardStats: CardStats): { items: CardItem[]; played: number } {
	const items: CardItem[] = cards.map((c) => {
		const count = decksOf(cardStats, c.code);
		return {
			card: c,
			quantity: c.quantity,
			id: c.code,
			greyedOutQuantity: count > 0 ? 0 : c.quantity,
			iconCount: count
		};
	});
	return { items, played: items.filter((i) => (i.iconCount ?? 0) > 0).length };
}

/** The icon-grid items for a card-filter widget: every owned player card matching `predicate`. */
export function utilizationItems(
	predicate: (c: Card) => boolean,
	cardStats: CardStats,
	ownedProducts: Product[] | null,
	cls: string | null
): { items: CardItem[]; played: number } {
	return litItems(ownedCanonCards(ownedProducts, cls).filter(predicate), cardStats);
}

/** The icon-grid items for one product: each of its player cards, lit when any printing was run. */
export function productItems(
	product: Product,
	cardStats: CardStats
): { items: CardItem[]; played: number } {
	return litItems(
		getAllCards().filter(
			(c) => c.product === product && cardUtils.deckbuildingPlayerCardsFilter(c)
		),
		cardStats
	);
}

export interface UsageShare {
	played: number;
	total: number;
}

interface CardInsights extends UsageShare {
	byClass: (UsageShare & { cls: string })[];
	byLevel: (UsageShare & { level: number })[];
}

/** A share as a whole percentage; 0 of nothing. */
export const sharePercent = (s: UsageShare): number =>
	s.total ? Math.round((s.played / s.total) * 100) : 0;

/** How many owned player cards were ever put in a deck: overall, per class and per level. A
 *  multiclass card counts under each of its classes, matching the class pages. */
export function cardInsights(
	cardStats: CardStats,
	ownedProducts: Product[] | null,
	cls: string | null
): CardInsights {
	const all: UsageShare = { played: 0, total: 0 };
	const byClass = new Map<string, UsageShare>();
	const byLevel = new Map<number, UsageShare>();
	const count = (share: UsageShare, used: boolean) => {
		share.total++;
		if (used) share.played++;
	};
	const entry = <K>(map: Map<K, UsageShare>, key: K): UsageShare => {
		let e = map.get(key);
		if (!e) map.set(key, (e = { played: 0, total: 0 }));
		return e;
	};
	for (const c of ownedCanonCards(ownedProducts, cls)) {
		const used = !!cardStats[c.code];
		count(all, used);
		for (const own of cls ? [cls] : cardClasses(c)) count(entry(byClass, own), used);
		count(entry(byLevel, c.xp ?? 0), used);
	}
	return {
		...all,
		byClass: [...byClass]
			.map(([own, s]) => ({ cls: own, ...s }))
			.sort((a, b) => b.total - a.total || a.cls.localeCompare(b.cls)),
		byLevel: [...byLevel].map(([level, s]) => ({ level, ...s })).sort((a, b) => a.level - b.level)
	};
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
const pickRate = (r: CardRank): number => (r.stat.eligible ? r.stat.decks / r.stat.eligible : 0);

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

interface TraitUse {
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
const LOADOUT_SLOTS = [
	Slot.Hand,
	Slot.HandX2,
	Slot.Arcane,
	Slot.Ally,
	Slot.Accessory,
	Slot.Body,
	Slot.Head,
	Slot.Tarot
] as const;
type LoadoutSlot = (typeof LOADOUT_SLOTS)[number];

/** The most-run assets of each slot, slots nothing was run in left out. */
export function loadout(
	ranks: CardRank[],
	perSlot: number
): { slot: LoadoutSlot; cards: CardRank[] }[] {
	return LOADOUT_SLOTS.flatMap((slot) => {
		// `Arcane x2` assets sit with the other arcane ones.
		const inSlot = ranks.filter((r) =>
			(r.card.slots ?? []).some((s) => s === slot || (slot === Slot.Arcane && s === Slot.ArcaneX2))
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

export interface ProductUse extends UsageShare {
	product: Product;
}

/** How many of each owned product's player cards the decks ever ran, most cards first. A reprint
 *  counts as played when any printing was. The old Core Set is left out: the Revised Core Set
 *  holds every card of it. */
export function productUsage(cardStats: CardStats, ownedProducts: Product[] | null): ProductUse[] {
	const by = new Map<Product, ProductUse>();
	for (const c of getAllCards()) {
		if (
			!cardUtils.deckbuildingPlayerCardsFilter(c) ||
			c.product === Product.CoreSet ||
			!isCardOwned(c.product, ownedProducts)
		)
			continue;
		const u = by.get(c.product) ?? { product: c.product, played: 0, total: 0 };
		u.total++;
		if (decksOf(cardStats, c.code)) u.played++;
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

/** A card's name with its level: "Vicious Blow (2)". */
export const cardLabel = (c: Card): string => (c.xp ? `${c.name} (${c.xp})` : c.name);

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
			return [c.code, clash && c.subname ? cardLabel({ ...c, name: c.subname }) : cardLabel(c)];
		})
	);
}

/** The investigators whose decks ran the most cards of a class, most first. */
export function classCardUsers(
	careers: InvestigatorCareer[],
	cls: string,
	count: number
): InvestigatorCareer[] {
	return careers
		.filter((c) => (c.classCards[cls] ?? 0) > 0)
		.sort((a, b) => (b.classCards[cls] ?? 0) - (a.classCards[cls] ?? 0) || b.decks - a.decks)
		.slice(0, count);
}

/** Splits a list into two columns, the first taking the odd one. */
export function halves<T>(list: T[]): [T[], T[]] {
	const mid = Math.ceil(list.length / 2);
	return [list.slice(0, mid), list.slice(mid)];
}

/** A card with the figure shown beside it. */
interface CardFigure {
	code: CardCode;
	text: string;
	/** A muted figure after the text. */
	sub?: string;
}

/** A ranking of the cards the decks ran, as lines with its footnote and its empty line. */
export function rankFigures(
	ranks: CardRank[],
	mode: 'bought' | 'cut' | 'pick',
	count: number,
	lists: number
): { items: CardFigure[]; note: string; empty: string } {
	if (mode === 'bought')
		return {
			items: topBy(ranks, (r) => r.stat.bought, count).map((r) => ({
				code: r.card.code,
				text: m.cards_decks({ count: r.stat.bought })
			})),
			note: m.cards_purchases_note(),
			empty: m.cards_purchases_empty()
		};
	if (mode === 'cut')
		return {
			items: topBy(ranks, (r) => r.stat.cut, count).map((r) => ({
				code: r.card.code,
				text: m.cards_of_decks({ count: r.stat.cut, total: r.stat.decks })
			})),
			note: m.cards_cuts_note(),
			empty: m.cards_cuts_empty()
		};
	const floor = pickRateFloor(lists);
	return {
		items: topPickRates(ranks, floor, count).map((r) => ({
			code: r.card.code,
			text: `${Math.round(pickRate(r) * 100)}%`,
			sub: `${r.stat.decks}/${r.stat.eligible}`
		})),
		note: m.cards_pick_rate_note({ count: floor }),
		empty: m.cards_pick_rate_empty()
	};
}

/** Cards with the share of `lists` decklists each was in. */
export function shareFigures(cards: CardCount[], lists: number): CardFigure[] {
	return cards.map((c) => ({
		code: c.code,
		text: m.cards_of_decks({ count: c.decks, total: lists })
	}));
}

/** A square tile of a card, lit by a count. */
interface CardTile {
	id: string;
	code: CardCode;
	count: number;
	detail: string;
}

/** Cards as tiles lit by the share of `lists` decklists each was in. */
export function shareTiles(cards: CardCount[], lists: number): CardTile[] {
	return cards.map((c) => ({
		id: c.code,
		code: c.code,
		count: c.decks,
		detail: m.cards_of_decks({ count: c.decks, total: lists })
	}));
}

/** Cards as tiles lit by the decks that ran each. */
export function deckTiles(cards: CardCount[]): CardTile[] {
	return cards.map((c) => ({
		id: c.code,
		code: c.code,
		count: c.decks,
		detail: m.cards_decks({ count: c.decks })
	}));
}

/** Every basic weakness there is to draw as a tile, the most drawn first, each naming who drew
 *  it. */
export function weaknessTiles(pool: Card[], draws: ProfilePayload['weaknessDraws']): CardTile[] {
	const drawn = new Map(draws.map((d) => [d.code, d]));
	return pool
		.map((card) => {
			const d = drawn.get(card.code);
			const names = (d?.investigators ?? []).map((c) => cardByCode(c)?.name ?? c).join(', ');
			return {
				id: card.code,
				code: card.code,
				count: d?.decks ?? 0,
				detail: d ? m.cards_weakness_drawn({ count: d.decks, names }) : m.cards_weakness_never()
			};
		})
		.sort((a, b) => b.count - a.count);
}

/** A product's player cards that went into exactly one deck, by card number, with that deck. */
export function usedOnceCards(
	product: Product,
	usedOnce: UsedOnceMap
): { code: CardCode; use: UsedOnceEntry }[] {
	return getAllCards()
		.filter((c) => c.product === product && cardUtils.deckbuildingPlayerCardsFilter(c))
		.sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
		.flatMap((c) => {
			const use = usedOnce[canonCardCode(c.code)];
			return use ? [{ code: c.code, use }] : [];
		});
}
