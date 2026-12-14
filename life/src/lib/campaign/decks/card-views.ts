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
import { COVERAGE_AWARDS, type CoverageAward } from '$lib/campaign/profile/profile-settings';
import { anyForm, upgradesWhere, type Upgrades } from '$lib/campaign/utils/card-forms';
import { isCardTracked, tickedUnder } from '$lib/campaign/utils/ownership';
import type {
	CardCount,
	CardStat,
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
	PLAYER_CLASSES,
	type PlayerCardType
} from './card-identity';
import {
	chapterOf,
	productGroupOf,
	productGroupRank,
	productRank,
	REWARD_CARDS_GROUP,
	type Chapter
} from './product-groups';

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
	/** Only cards with a core set printing (true), only cards without one (false), or both. */
	core?: boolean;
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
		if (filter.core !== undefined && hasCorePrinting(card.code) !== filter.core) continue;
		out.push({ card, stat });
	}
	return out;
}

/** Counted cards as card stats, in no order. */
export const countStats = (counts: CardCount[]): CardStats =>
	Object.fromEntries(
		counts.map(({ code, decks, unlocked, taboo }) => [
			code,
			{ decks, bought: 0, ...(unlocked ? { unlocked } : {}), ...(taboo ? { taboo } : {}) }
		])
	);

/** The decks of a count that `upgrades` takes: all of them, or those of a customizable card that
 *  unlocked one of its options or that hold the card in one of its versions. */
export function decksWith(
	count: Pick<CardCount, 'decks' | 'unlocked' | 'taboo'> | undefined,
	upgrades: Upgrades = 'any'
): number {
	if (!count) return 0;
	if (upgrades === 'any') return count.decks;
	const { options, versions } = upgrades;
	const held = count.taboo?.decks ?? 0;
	const byVersion =
		(versions.has('regular') ? count.decks - held : 0) + (versions.has('taboo') ? held : 0);
	if (!options.size) return byVersion;
	// A deck counts once: by an option it unlocked, or else by the version it holds.
	const tabooKeys = count.taboo?.unlocked ?? {};
	return Object.entries(count.unlocked ?? {}).reduce((sum, [key, decks]) => {
		const unlockedOne = !!key && key.split(',').some((o) => options.has(Number(o)));
		const asTaboo = tabooKeys[key] ?? 0;
		return (
			sum +
			(unlockedOne || versions.has('regular') ? decks - asTaboo : 0) +
			(unlockedOne || versions.has('taboo') ? asTaboo : 0)
		);
	}, 0);
}

/** Counted cards by card type. */
export function ranksByType(counts: CardCount[]): Record<PlayerCardType, CardRank[]> {
	const ranks = counts.flatMap(({ code, decks }): CardRank[] => {
		const card = cardByCode(code);
		return card ? [{ card, stat: { decks, bought: 0 } }] : [];
	});
	const of = (type: PlayerCardType) => ranks.filter((r) => r.card.cardType === TYPE_OF[type]);
	return { asset: of('asset'), event: of('event'), skill: of('skill') };
}

/** Every player card with an owned printing, one per card, optionally of one class. */
export function trackedCanonCards(trackedProducts: Product[] | null, cls: string | null): Card[] {
	return canonPlayerCards().filter(
		(c) =>
			(!cls || cardClasses(c).includes(cls)) &&
			cardPrintings(c.code).some((p) => isCardTracked(p.product, trackedProducts))
	);
}

/** Decks that ran a card, whatever its printing. */

/** An icon-grid item lit by the decks that ran the card. */
export const litItem = (card: Card, decks: number): CardItem => ({
	card,
	quantity: card.quantity,
	id: card.code,
	greyedOutQuantity: decks > 0 ? 0 : card.quantity,
	iconCount: decks
});

/** Icon-grid items lit by the decks that ran each card, those `upgradesOf` takes. */
function litItems(
	cards: Card[],
	cardStats: CardStats,
	upgradesOf: (card: Card) => Upgrades = () => 'any'
): { items: CardItem[]; played: number } {
	const items = cards.map((c) =>
		litItem(c, decksWith(cardStats[canonCardCode(c.code)], upgradesOf(c)))
	);
	return { items, played: items.filter((i) => (i.iconCount ?? 0) > 0).length };
}

/** The icon-grid items for a card-filter widget: every owned player card matching `predicate`, a
 *  customizable one in any of its forms, lit by the decks that had a form that matches (only those
 *  that unlocked Research Grant count Empirical Hypothesis as a discount). `upgradesOf` says it
 *  instead where `predicate` only says which cards. When no tracked card matches (every Dreamlands
 *  event is in an untracked Power of the Dreamlands), the matching cards of every product show,
 *  blank. */
export function utilizationItems(
	predicate: (c: Card) => boolean,
	cardStats: CardStats,
	trackedProducts: Product[] | null,
	cls: string | null,
	upgradesOf: (card: Card) => Upgrades = upgradesWhere(predicate)
): { items: CardItem[]; played: number } {
	const matches = anyForm(predicate);
	const tracked = trackedCanonCards(trackedProducts, cls).filter(matches);
	const cards = tracked.length
		? tracked
		: canonPlayerCards().filter((c) => (!cls || cardClasses(c).includes(cls)) && matches(c));
	return litItems(cards, cardStats, upgradesOf);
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

/** A share as a whole percentage, rounded down so 100 means every one; 0 of nothing. */
export const sharePercent = (s: UsageShare): number =>
	s.total ? Math.floor((s.played * 100) / s.total) : 0;

/** An award as its stars. */
export const awardStars = (award: CoverageAward): string =>
	'★'.repeat(COVERAGE_AWARDS.indexOf(award) + 1);

/** The highest of these awards a share reached; null below them all. */
export function coverageAward(
	s: UsageShare,
	awards: readonly CoverageAward[]
): CoverageAward | null {
	const percent = sharePercent(s);
	const reached = COVERAGE_AWARDS.filter((a) => awards.includes(a) && percent >= a);
	return reached.at(-1) ?? null;
}

/** How many owned player cards were ever put in a deck: overall, per class and per level. A
 *  multiclass card counts under each of its classes, matching the class pages. */
export function cardInsights(
	cardStats: CardStats,
	trackedProducts: Product[] | null,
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
	for (const c of trackedCanonCards(trackedProducts, cls)) {
		const used = !!cardStats[c.code];
		count(all, used);
		for (const own of cls ? [cls] : cardClasses(c)) count(entry(byClass, own), used);
		count(entry(byLevel, c.xp ?? 0), used);
	}
	return {
		...all,
		byClass: PLAYER_CLASSES.flatMap((own) => {
			const s = byClass.get(own);
			return s ? [{ cls: own, ...s }] : [];
		}),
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

/** Slot groups in display order; a two-handed asset is its own group. Tarot is not ranked. */
const SLOT_GROUPS = [
	Slot.Hand,
	Slot.HandX2,
	Slot.Arcane,
	Slot.Ally,
	Slot.Accessory,
	Slot.Body,
	Slot.Head
] as const;
type SlotGroup = (typeof SLOT_GROUPS)[number];

/** The most-run assets of each slot, slots nothing was run in left out. */
export function topBySlot(
	ranks: CardRank[],
	perSlot: number
): { slot: SlotGroup; cards: CardRank[] }[] {
	return SLOT_GROUPS.flatMap((slot) => {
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

/** The class run of a card of several classes, between the single classes and neutral. */
export const MULTICLASS = 'multiclass';
/** Class runs in display order: each class, the multiclass cards, then neutral. */
const CARD_RUNS: readonly string[] = [
	...PLAYER_CLASSES.filter((c) => c !== 'neutral'),
	MULTICLASS,
	'neutral'
];
const runRank = (run: string): number => CARD_RUNS.indexOf(run);

/** One square of the Player Card Usage widget. */
export interface CardUsageCell {
	/** The card's canonical code, which its decks count under. */
	code: CardCode;
	/** Its classes, `neutral` for a classless one. */
	classes: string[];
	/** Its class run: its class, or `MULTICLASS`. */
	run: string;
	/** The product of the printing it sits under, and its group: the product's (`productGroupOf`),
	 *  or `REWARD_CARDS_GROUP` for a reward card. The first of `placements`. */
	product: Product;
	group: string;
	chapter: Chapter;
	/** Every product group it is shown in: one per owned group that prints it, in release order. */
	placements: CardPlacement[];
	/** Its level, 0–5. */
	level: number;
	/** Decks that ran it, whatever the printing. */
	decks: number;
}

/** Where a card is shown: a printing's product, its group and chapter, and its card number there. */
export interface CardPlacement {
	product: Product;
	group: string;
	chapter: Chapter;
	position: number;
}

/** The printings a card is shown under, in release order: in each owned product group that prints
 *  it, the first owned printing. The old Core Set is shown as the Revised Core Set it goes with, and
 *  a Revised printing is picked before an old one. Its own when no printing is owned (a card played
 *  from someone else's collection). A reprint is shown in every box it comes in. */
function shownPrintings(card: Card, trackedProducts: Product[] | null): Card[] {
	const owned = cardPrintings(card.code)
		.filter((p) => isCardTracked(p.product, trackedProducts))
		.sort(
			(a, b) =>
				productRank(tickedUnder(a.product)) - productRank(tickedUnder(b.product)) ||
				Number(a.product === Product.CoreSet) - Number(b.product === Product.CoreSet) ||
				a.position - b.position
		);
	const byGroup = new Map<string, Card>();
	for (const p of owned) {
		const group = productGroupOf(tickedUnder(p.product));
		if (!byGroup.has(group)) byGroup.set(group, p);
	}
	return byGroup.size ? [...byGroup.values()] : [card];
}

/** Every player card there is to play, once each, in display order: by product group in release
 *  order, then by class run, then by card number. A card is placed in every owned product group
 *  that prints it, and sorts by the first; a reward card sits with the other reward cards of its
 *  chapter. Sorting by class first puts the boxes printed before Edge of the
 *  Earth in the class order of the later ones. With `usable`, only those cards. */
export function playerCardUsage(
	cardStats: CardStats,
	trackedProducts: Product[] | null,
	cls: string | null,
	usable: ReadonlySet<CardCode> | null = null
): CardUsageCell[] {
	const cards = trackedCanonCards(trackedProducts, cls).filter(
		(card) => !usable || usable.has(card.code)
	);
	const cells = cards.map((card) => {
		const placements = [
			...new Map(
				shownPrintings(card, trackedProducts).map((p): [string, CardPlacement] => {
					const product = tickedUnder(p.product);
					const group = card.reward ? REWARD_CARDS_GROUP : productGroupOf(product);
					return [
						`${chapterOf(product)}:${group}`,
						{ product, group, chapter: chapterOf(product), position: p.position }
					];
				})
			).values()
		];
		const [first] = placements;
		const classes = cardClasses(card);
		return {
			cell: {
				code: card.code,
				classes,
				run: classes.length > 1 ? MULTICLASS : classes[0],
				product: first.product,
				group: first.group,
				chapter: first.chapter,
				placements,
				level: card.xp ?? 0,
				decks: decksWith(cardStats[canonCardCode(card.code)])
			},
			position: first.position
		};
	});
	return cells
		.sort(
			(a, b) =>
				productGroupRank(a.cell.group) - productGroupRank(b.cell.group) ||
				runRank(a.cell.run) - runRank(b.cell.run) ||
				productRank(a.cell.product) - productRank(b.cell.product) ||
				a.position - b.position ||
				a.cell.code.localeCompare(b.cell.code)
		)
		.map((c) => c.cell);
}

/** Squares sharing the inner dimension: a class run inside a product, or a product inside a class. */
export interface CardUsageRun {
	key: string;
	cells: CardUsageCell[];
}

/** Which levels a section holds: level 0, levels 1–5, or every level when they aren't split. */
export type LevelBand = 'all' | 'zero' | 'upgraded';

/** A block's squares of one level band, and how many of them were played. */
export interface CardUsageSection {
	band: LevelBand;
	runs: CardUsageRun[];
	played: number;
	total: number;
}

/** Squares sharing the outer dimension, and how many of them were played. */
export interface CardUsageBlock {
	key: string;
	/** One section of every level, or level 0 then levels 1–5; a band without a card is left out. */
	sections: CardUsageSection[];
	played: number;
	total: number;
}

export interface CardUsageChapter {
	chapter: Chapter;
	blocks: CardUsageBlock[];
}

/** Items by key, the keys in the order they first come. */
function groupInOrder<T>(items: T[], keyOf: (item: T) => string): [string, T[]][] {
	const groups = new Map<string, T[]>();
	for (const item of items) {
		const group = groups.get(keyOf(item));
		if (group) group.push(item);
		else groups.set(keyOf(item), [item]);
	}
	return [...groups];
}

const playedIn = (cells: CardUsageCell[]): number => cells.filter((c) => c.decks > 0).length;

/** How many decks ran a played card, as one of three sizes: once, a few times, many times. */
export type UsageTier = 1 | 2 | 3;

/** The most decks that still count as a few times: half the most decks any card without a core
 *  printing ran, and at least 2. Core cards are left out of that most since nearly every deck runs
 *  some of them, so they would stretch the scale; they mostly land in the top tier. */
export function usageTierCut(cells: CardUsageCell[]): number {
	let most = 0;
	for (const c of cells) if (c.decks > most && !hasCorePrinting(c.code)) most = c.decks;
	return Math.max(2, Math.floor(most / 2));
}

/** The tier of a played card: 1 for exactly one deck, 2 up to `cut` decks, 3 beyond it. */
export function usageTier(decks: number, cut: number): UsageTier {
	return decks <= 1 ? 1 : decks <= cut ? 2 : 3;
}

/** The squares by chapter, then by product group with class runs inside, or by class run with
 *  products inside (each product apart, so each has its icon, and the reward cards apart from
 *  theirs). With `splitLevels`, each group splits into level 0 and levels 1–5 before the inner
 *  dimension. Display order is kept throughout. */
export function cardUsageChapters(
	cells: CardUsageCell[],
	outer: 'product' | 'class',
	splitLevels = false
): CardUsageChapter[] {
	const outerKey = (c: CardUsageCell) => (outer === 'product' ? c.group : c.run);
	const innerKey = (c: CardUsageCell) =>
		outer === 'product' ? c.run : c.group === REWARD_CARDS_GROUP ? c.group : c.product;
	const outerRank = outer === 'product' ? productGroupRank : runRank;
	const bands: LevelBand[] = splitLevels ? ['zero', 'upgraded'] : ['all'];
	const inBand = (band: LevelBand, c: CardUsageCell) =>
		band === 'all' || (band === 'zero') === (c.level === 0);
	// A card stands in every group it is placed in, in that group's own order.
	const placed = cells
		.flatMap((c) => c.placements.map((p) => ({ cell: { ...c, ...p }, position: p.position })))
		.sort(
			(a, b) =>
				productGroupRank(a.cell.group) - productGroupRank(b.cell.group) ||
				runRank(a.cell.run) - runRank(b.cell.run) ||
				productRank(a.cell.product) - productRank(b.cell.product) ||
				a.position - b.position ||
				a.cell.code.localeCompare(b.cell.code)
		)
		.map(({ cell }) => {
			const { position: _, ...rest } = cell;
			return rest;
		});
	return ([1, 2] as const).flatMap((chapter): CardUsageChapter[] => {
		const blocks = groupInOrder(
			placed.filter((c) => c.chapter === chapter),
			outerKey
		)
			.sort((a, b) => outerRank(a[0]) - outerRank(b[0]))
			.map(([key, inBlock]): CardUsageBlock => ({
				key,
				sections: bands.flatMap((band): CardUsageSection[] => {
					const of = inBlock.filter((c) => inBand(band, c));
					if (!of.length) return [];
					const runs = groupInOrder(of, innerKey).map(([k, c]) => ({ key: k, cells: c }));
					return [{ band, runs, played: playedIn(of), total: of.length }];
				}),
				played: playedIn(inBlock),
				total: inBlock.length
			}));
		return blocks.length ? [{ chapter, blocks }] : [];
	});
}

/** Every basic weakness there is to draw, one per card, by card number: those of the owned products,
 *  so an unowned one is never a blank to fill, plus any the decks drew anyway. */
export function basicWeaknessPool(
	trackedProducts: Product[] | null,
	drawn: CardCode[] = []
): Card[] {
	const codes = new Set<CardCode>(drawn);
	for (const c of getAllCards()) {
		if (c.subtypeCode !== 'basicweakness' || c.quantity > 10) continue;
		if (isCardTracked(c.product, trackedProducts)) codes.add(canonCardCode(c.code));
	}
	return [...codes]
		.map((code) => cardByCode(code))
		.filter((c): c is Card => !!c)
		.sort((a, b) => a.code.localeCompare(b.code));
}

/** A product group's basic weaknesses as card squares, and how many of them were drawn. */
export interface WeaknessGroup {
	key: string;
	items: { code: CardCode; count: number; detail: string }[];
	drawn: number;
}

/** The basic weakness pool by chapter, then by product group in release order, each weakness in
 *  every owned group that prints it (see `shownPrintings`), by card number. A draw's `decks` is its
 *  count; `detail` words a square's hover (by default the decks that drew it). */
export function weaknessChapters(
	pool: Card[],
	draws: Pick<ProfilePayload['weaknessDraws'][number], 'code' | 'decks'>[],
	trackedProducts: Product[] | null,
	detail: (code: CardCode, count: number) => string = (_, count) =>
		count ? m.cards_weakness_drawn_by({ count }) : m.cards_weakness_never()
): { chapter: Chapter; groups: WeaknessGroup[] }[] {
	const drawn = new Map(draws.map((d) => [d.code, d]));
	const placed = pool.flatMap((card) => {
		const d = drawn.get(card.code);
		const item = {
			code: card.code,
			count: d?.decks ?? 0,
			detail: detail(card.code, d?.decks ?? 0)
		};
		return shownPrintings(card, trackedProducts).map((shown) => {
			const product = tickedUnder(shown.product);
			return {
				group: productGroupOf(product),
				chapter: chapterOf(product),
				rank: productRank(product),
				position: shown.position,
				item
			};
		});
	});
	placed.sort((a, b) => a.rank - b.rank || a.position - b.position);
	return ([1, 2] as const).flatMap((chapter) => {
		const groups = new Map<string, WeaknessGroup>();
		for (const p of placed) {
			if (p.chapter !== chapter) continue;
			const g = groups.get(p.group) ?? { key: p.group, items: [], drawn: 0 };
			g.items.push(p.item);
			if (p.item.count) g.drawn++;
			groups.set(p.group, g);
		}
		const sorted = [...groups.values()].sort(
			(a, b) => productGroupRank(a.key) - productGroupRank(b.key)
		);
		return sorted.length ? [{ chapter, groups: sorted }] : [];
	});
}

const PLAYER_CARD_TYPES = new Set<CardType>(Object.values(TYPE_OF));

const nameKey = (c: Card): string => `${c.name}|${c.xp ?? 0}`;

let _subnames: Map<string, Set<string | undefined>> | null = null;
/** A card's subname, when it tells the card apart from another of the same name and level (Roland
 *  Banks's Directives). */
export function tellingSubname(c: Card): string | null {
	if (!_subnames) {
		_subnames = new Map();
		for (const card of getAllCards()) {
			if (!PLAYER_CARD_TYPES.has(card.cardType) || card.encounterSet !== undefined) continue;
			const subnames = _subnames.get(nameKey(card)) ?? new Set();
			_subnames.set(nameKey(card), subnames.add(card.subname));
		}
	}
	return c.subname && (_subnames.get(nameKey(c))?.size ?? 0) > 1 ? c.subname : null;
}

/** A card's name with its level, and its subname where it tells: "Vicious Blow (2)", "Directive: Red
 *  Tape". */
export function cardLabel(c: Card): string {
	const subname = tellingSubname(c);
	const name = subname ? `${c.name}: ${subname}` : c.name;
	return c.xp ? `${name} (${c.xp})` : name;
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
		names.set(nameKey(c), (names.get(nameKey(c)) ?? 0) + 1);
	}
	return new Map(
		cards.map((c) => {
			const clash = (names.get(nameKey(c)) ?? 0) > 1;
			return [c.code, clash && c.subname ? cardLabel({ ...c, name: c.subname }) : cardLabel(c)];
		})
	);
}

/** Splits a list into two columns, the first taking the odd one. */
export function halves<T>(list: T[]): [T[], T[]] {
	const mid = Math.ceil(list.length / 2);
	return [list.slice(0, mid), list.slice(mid)];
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
