/** The taboo lists a profile reads: the latest, which its `tabooVersions` setting counts, and the one each
 *  deck was built with, which decides the version a deck counts when the profile respects it. */
import type { Card, CardCode, Taboo } from '@5argon/arkham-kohaku';
import { cardByCode, loadAllTabooLists } from '$lib/card-data';
import { canonCardCode } from '$lib/campaign/decks/card-identity';
import { hasTabooBox, isTabooForm } from './card-tags';

let byDate: readonly Taboo[] | undefined;

/** Every taboo list, oldest first. */
function tabooListsByDate(): readonly Taboo[] {
	byDate ??= [...loadAllTabooLists()].sort((a, b) => a.date_start.localeCompare(b.date_start));
	return byDate;
}

/** The taboo list most recently in force. */
export function latestTaboo(): Taboo {
	return tabooListsByDate().at(-1)!;
}

let forbidden: ReadonlySet<CardCode> | undefined;

/** Forbidden by the latest taboo list (no copy may be in a deck), by canonical code. */
export function isForbidden(card: Card): boolean {
	forbidden ??= new Set(
		latestTaboo()
			.cards.filter((c) => c.deck_limit === 0)
			.map((c) => canonCardCode(c.code as CardCode))
	);
	return forbidden.has(canonCardCode(card.code));
}

/** A field each list writes its own way without changing the card: the card's whole new text. */
const RESTATED = new Set(['replacement_text']);

/** A taboo entry as it reads, for two lists' entries to compare: quotes, ellipses, spacing and how
 *  `exceptional` is written are each list's own typing, not a change to the card. */
function plainChange(value: unknown): unknown {
	if (typeof value === 'string')
		return value
			.replace(/[\u2018\u2019]/g, "'")
			.replace(/[\u201c\u201d]/g, '"')
			.replace(/\u2026/g, '...')
			.replace(/\s+/g, '');
	if (typeof value === 'boolean') return value ? 1 : 0;
	if (Array.isArray(value)) return value.map(plainChange);
	if (value && typeof value === 'object')
		return Object.fromEntries(
			Object.entries(value)
				.filter(([key]) => !RESTATED.has(key))
				.sort(([a], [b]) => a.localeCompare(b))
				.map(([key, v]) => [key, plainChange(v)])
		);
	return value;
}

/** Each list's entries by canonical code, written out to compare, without the code. */
const ENTRIES = new WeakMap<Taboo, ReadonlyMap<CardCode, string>>();

function entriesOf(list: Taboo): ReadonlyMap<CardCode, string> {
	let entries = ENTRIES.get(list);
	if (!entries) {
		entries = new Map(
			list.cards.map(({ code, ...change }) => [
				canonCardCode(code as CardCode),
				JSON.stringify(plainChange(change))
			])
		);
		ENTRIES.set(list, entries);
	}
	return entries;
}

/** Whether a deck built with the taboo list `tabooId` holds the card as the latest list has it: the
 *  deck's list changes the card, and every list after it up to the latest changes it the same way. A deck
 *  of no list, or of a list that didn't change the card, holds it as printed. */
export function heldAsLatestTaboo(code: CardCode, tabooId: number | null | undefined): boolean {
	if (!tabooId) return false;
	const lists = tabooListsByDate();
	const from = lists.findIndex((l) => l.id === tabooId);
	if (from < 0) return false;
	const canon = canonCardCode(code);
	const change = entriesOf(lists[from]).get(canon);
	if (change === undefined) return false;
	return lists.slice(from + 1).every((l) => entriesOf(l).get(canon) === change);
}

/** What the latest taboo list changes of the card's own fields: Exceptional and the deck limit. Its `xp`
 *  is the experience a chained card costs more to buy, not the card's level, so the card keeps its
 *  level. */
export type TabooFields = Partial<Pick<Card, 'exceptional' | 'deckLimit'>>;

let latestFields: ReadonlyMap<CardCode, TabooFields> | undefined;

/** The fields the latest taboo list changes, by canonical code; null when it changes none. */
export function tabooFields(code: CardCode): TabooFields | null {
	latestFields ??= new Map(
		latestTaboo().cards.flatMap((entry): [CardCode, TabooFields][] => {
			const fields: TabooFields = {
				...(entry.exceptional !== undefined ? { exceptional: Boolean(entry.exceptional) } : {}),
				...(typeof entry.deck_limit === 'number' ? { deckLimit: entry.deck_limit } : {})
			};
			return Object.keys(fields).length ? [[canonCardCode(entry.code as CardCode), fields]] : [];
		})
	);
	return latestFields.get(canonCardCode(code)) ?? null;
}

let latestChains: ReadonlyMap<CardCode, number> | undefined;

/** The experience the latest taboo list adds to the card's purchase (chained), negative when it is
 *  cheaper; 0 for none. */
export function tabooChain(code: CardCode): number {
	latestChains ??= new Map(
		latestTaboo().cards.flatMap((entry): [CardCode, number][] =>
			typeof entry.xp === 'number' && entry.xp !== 0
				? [[canonCardCode(entry.code as CardCode), entry.xp]]
				: []
		)
	);
	return latestChains.get(canonCardCode(code)) ?? 0;
}

/** Whether the card has a version under the latest taboo list: the list changes its text (its tags),
 *  one of its fields, or what it costs to buy. */
export const hasTabooForm = (code: CardCode): boolean =>
	hasTabooBox(code) || tabooFields(code) !== null || tabooChain(code) !== 0;

/** Whether the latest taboo list makes the card cheaper or costlier to buy: a negative or positive chain,
 *  or losing or gaining Exceptional, which doubles its cost. */
function tabooPriceChange(code: CardCode): -1 | 0 | 1 {
	const chain = tabooChain(code);
	if (chain) return chain < 0 ? -1 : 1;
	const exceptional = tabooFields(code)?.exceptional;
	if (exceptional === undefined) return 0;
	const printed = cardByCode(code)?.exceptional === true;
	return exceptional === printed ? 0 : exceptional ? 1 : -1;
}

/** The card as the latest taboo list has it, when that makes it cheaper to buy: a negative chain, or
 *  losing Exceptional. Only the taboo version is, so with each deck's own version counted, only the
 *  decks holding it count. */
export const isTabooCheaper = (form: Card): boolean =>
	isTabooForm(form) && tabooPriceChange(form.code) < 0;

/** The same for costlier: a positive chain, or gaining Exceptional. */
export const isTabooCostlier = (form: Card): boolean =>
	isTabooForm(form) && tabooPriceChange(form.code) > 0;
