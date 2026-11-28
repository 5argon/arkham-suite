/** Slices of the deck career for one page: every deck, one investigator class, or one investigator. */
import type { CardCode } from '@5argon/arkham-kohaku';
import type {
	DeckHistoryEntry,
	DeckSums,
	DeckTotals,
	InvestigatorCareer,
	ProfilePayload
} from '$lib/profile/profile-types';
import { CARD_ROLES, type CardRole } from './card-roles';
import { emptyDeckTotals } from './deck-career';
import { emptyPlayRecord } from './deck-history';

/** Which decks a widget covers; both null covers them all. */
export interface DeckScope {
	cls: string | null;
	investigator: CardCode | null;
}

type CareerData = Pick<ProfilePayload, 'deckCareer' | 'deckHistory' | 'investigatorCareers'>;

const EMPTY_SUMS: DeckSums = {
	decks: 0,
	record: emptyPlayRecord(),
	xp: 0,
	upgrades: 0,
	totals: emptyDeckTotals(),
	archetypes: []
};

/** The sums of the scope's decks. */
export function scopedSums(p: CareerData, scope: DeckScope): DeckSums {
	if (scope.investigator)
		return p.investigatorCareers.find((i) => i.code === scope.investigator) ?? EMPTY_SUMS;
	if (scope.cls) return p.deckCareer.classes.find((c) => c.cls === scope.cls) ?? EMPTY_SUMS;
	return p.deckCareer;
}

/** The scope's investigators, most decks first. */
export function scopedCareers(p: CareerData, scope: DeckScope): InvestigatorCareer[] {
	if (scope.investigator) return p.investigatorCareers.filter((i) => i.code === scope.investigator);
	return scope.cls
		? p.investigatorCareers.filter((i) => i.cls === scope.cls)
		: p.investigatorCareers;
}

/** The scope's decks, newest first. */
export function scopedDecks(p: CareerData, scope: DeckScope): DeckHistoryEntry[] {
	if (scope.investigator) return p.deckHistory.filter((d) => d.investigator === scope.investigator);
	return scope.cls ? p.deckHistory.filter((d) => d.cls === scope.cls) : p.deckHistory;
}

export interface RoleShare {
	role: CardRole;
	copies: number;
	/** 0–1 of the lists' cards. */
	share: number;
}

/** How much of the lists each play role takes, in `CARD_ROLES` order. */
export function roleShares(totals: DeckTotals): RoleShare[] {
	return CARD_ROLES.map((role, i) => {
		const copies = totals.roles[i] ?? 0;
		return { role, copies, share: totals.size ? copies / totals.size : 0 };
	});
}

/** A sum per decklist, to one decimal; null without a list. */
export function perList(sum: number, totals: DeckTotals): number | null {
	return totals.lists ? Math.round((sum / totals.lists) * 10) / 10 : null;
}

export interface DeckRecordLine {
	id: 'xp' | 'upgrades' | 'size' | 'slim';
	deck: DeckHistoryEntry;
	value: number;
}

/** The standout decks of a set: most XP, most upgrades, the largest and the smallest list. */
export function deckRecordLines(decks: DeckHistoryEntry[]): DeckRecordLine[] {
	const best = (
		id: DeckRecordLine['id'],
		value: (d: DeckHistoryEntry) => number,
		pool: DeckHistoryEntry[] = decks,
		lowest = false
	): DeckRecordLine[] => {
		let top: DeckHistoryEntry | null = null;
		for (const d of pool)
			if (!top || (lowest ? value(d) < value(top) : value(d) > value(top))) top = d;
		return top && value(top) > 0 ? [{ id, deck: top, value: value(top) }] : [];
	};
	const listed = decks.filter((d) => d.totals.lists > 0);
	return [
		...best('xp', (d) => d.xp),
		...best('upgrades', (d) => d.upgrades),
		...best('size', (d) => d.totals.size, listed),
		...best('slim', (d) => d.totals.size, listed, true)
	];
}

/** Investigators most often at the same table as the scope's, most first. */
export function tablePartners(
	careers: InvestigatorCareer[],
	cap: number
): { code: CardCode; decks: number }[] {
	const counts = new Map<CardCode, number>();
	for (const c of careers)
		for (const p of c.partners) counts.set(p.code, (counts.get(p.code) ?? 0) + p.decks);
	return [...counts]
		.map(([code, decks]) => ({ code, decks }))
		.sort((a, b) => b.decks - a.decks || a.code.localeCompare(b.code))
		.slice(0, cap);
}
