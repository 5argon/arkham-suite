/** Slices of the deck career for one page: every deck, one investigator class, or one investigator. */
import type { CardCode } from '@5argon/arkham-kohaku';
import type {
	DeckHistoryEntry,
	DeckOptions,
	DeckSums,
	DeckTotals,
	InvestigatorCareer,
	ProfilePayload
} from '$lib/profile/profile-types';
import * as m from '$lib/paraglide/messages.js';
import { CARD_TYPES, type PlayerCardType } from './card-identity';
import { CARD_ROLES, type CardRole } from './card-roles';
import { emptyDeckTotals } from './deck-totals';
import { emptyPlayRecord } from './play-record';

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

/** One investigator's career; undefined when the subject never played them. */
export function careerOf(
	p: Pick<ProfilePayload, 'investigatorCareers'>,
	investigator: CardCode | null
): InvestigatorCareer | undefined {
	return investigator ? p.investigatorCareers.find((i) => i.code === investigator) : undefined;
}

/** The sums of the scope's decks. */
export function scopedSums(p: CareerData, scope: DeckScope): DeckSums {
	if (scope.investigator) return careerOf(p, scope.investigator) ?? EMPTY_SUMS;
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

/** The commit icons, in the order `DeckTotals.icons` holds them. */
const COMMIT_ICONS = ['willpower', 'intellect', 'combat', 'agility', 'wild'] as const;

/** The average decklist: every figure is per list, to one decimal. */
interface DeckShape {
	size: number;
	/** The average resource cost of a card with a printed cost. */
	cost: number;
	/** Cards above level 0. */
	levelled: number;
	types: { type: PlayerCardType; copies: number }[];
	/** Copies at each resource cost; the last column holds that cost and above. */
	curve: { cost: number; orMore: boolean; copies: number }[];
	icons: { icon: (typeof COMMIT_ICONS)[number]; count: number }[];
}

/** What an average list of the totals looks like. */
export function deckShape(totals: DeckTotals): DeckShape {
	const average = (n: number) => perList(n, totals) ?? 0;
	return {
		size: average(totals.size),
		cost: totals.costed ? Math.round((totals.costSum / totals.costed) * 10) / 10 : 0,
		levelled: average(totals.levels.slice(1).reduce((n, c) => n + c, 0)),
		types: CARD_TYPES.map((type, i) => ({ type, copies: average(totals.types[i]) })),
		curve: totals.costs.map((copies, cost) => ({
			cost,
			orMore: cost === totals.costs.length - 1,
			copies: average(copies)
		})),
		icons: COMMIT_ICONS.map((icon, i) => ({ icon, count: average(totals.icons[i]) }))
	};
}

export interface DeckRecordLine {
	id: 'xp' | 'upgrades' | 'size' | 'slim';
	deck: DeckHistoryEntry;
	value: number;
}

/** The standout decks of a set: most XP, most upgrades, the largest list and, when it is another
 *  deck, the smallest. */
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
	const size = best('size', (d) => d.totals.size, listed);
	const slim = best('slim', (d) => d.totals.size, listed, true);
	return [
		...best('xp', (d) => d.xp),
		...best('upgrades', (d) => d.upgrades),
		...size,
		...slim.filter((line) => line.deck.id !== size[0]?.deck.id)
	];
}

/** One investigator's decks as a list: those of a listed campaign, and how many are left out. */
export interface DeckListing {
	listed: DeckHistoryEntry[];
	/** Decks of a campaign that is not listed on the profile. */
	hidden: number;
	/** Decks of a Standalone Archive. */
	standalone: number;
}

export function deckListing(decks: DeckHistoryEntry[]): DeckListing {
	const listed = decks.filter((d) => d.campaign);
	const standalone = decks.filter((d) => d.standalone).length;
	return { listed, standalone, hidden: decks.length - listed.length - standalone };
}

/** A deck's deckbuilding choices as one line: "Guardian · 30 cards". */
export function deckOptionsLabel(o: DeckOptions): string {
	const cls = (id: string) => m.shared_class({ class: id });
	return [
		o.faction ? cls(o.faction) : null,
		o.factions ? o.factions.map(cls).join(' / ') : null,
		o.option ? m.investigators_option({ id: o.option }) : null,
		o.deckSize ? m.investigators_option_deck_size({ count: o.deckSize }) : null
	]
		.filter((part) => part)
		.join(' · ');
}
