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
	totals: emptyDeckTotals()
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

/** A sum per decklist, to one decimal; null without a list. */
export function perList(sum: number, totals: DeckTotals): number | null {
	return totals.lists ? Math.round((sum / totals.lists) * 10) / 10 : null;
}

/** The commit icons, in the order `DeckTotals.icons` holds them. */
const COMMIT_ICONS = ['willpower', 'intellect', 'combat', 'agility', 'wild'] as const;

/** The commit icons an average list of the totals carries, to one decimal. */
export function commitIcons(
	totals: DeckTotals
): { icon: (typeof COMMIT_ICONS)[number]; count: number }[] {
	return COMMIT_ICONS.map((icon, i) => ({ icon, count: perList(totals.icons[i], totals) ?? 0 }));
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

/** One investigator's decks as a list: those of a listed campaign or of none (free decks), and how
 *  many are left out. */
export interface DeckListing {
	listed: DeckHistoryEntry[];
	/** Decks of a campaign that is not listed on the profile. */
	hidden: number;
	/** Decks of a Standalone Archive. */
	standalone: number;
}

export function deckListing(decks: DeckHistoryEntry[]): DeckListing {
	const listed = decks.filter((d) => d.campaign || d.free);
	const standalone = decks.filter((d) => d.standalone).length;
	return { listed, standalone, hidden: decks.length - listed.length - standalone };
}

/** The decks behind a count. */
export interface CountedDecks {
	/** Those the profile lists, newest first. */
	listed: DeckHistoryEntry[];
	/** How many it doesn't. */
	hidden: number;
	/** Whether the profile shows campaigns. */
	campaigns: boolean;
	/** What each deck counts for, beside its investigator. */
	figure?: (deck: DeckHistoryEntry) => string;
}

/** Where a count finds its decks. */
export interface DeckSource {
	decks: DeckHistoryEntry[];
	campaigns: boolean;
}

/** The decks a count of `total` is of: the listed ones that meet `pred`, and the rest of it. */
export function countedDecks(
	{ decks, campaigns }: DeckSource,
	total: number,
	pred: (deck: DeckHistoryEntry) => boolean
): CountedDecks {
	const listed = decks.filter((d) => (d.campaign || d.free) && pred(d));
	return { listed, hidden: Math.max(0, total - listed.length), campaigns };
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
