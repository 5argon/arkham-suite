/** Slices of the deck career for one page: every deck, one investigator class, or one investigator. */
import type { CardCode } from '@5argon/arkham-kohaku';
import type { InvestigatorStatSlug } from '$lib/campaign/profile/investigator-stat-slugs';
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

/** Which decks a widget covers: one investigator's, one class's, one stat's (`dominantStats`), or all
 *  of them with none set. */
export interface DeckScope {
	cls: string | null;
	stat: InvestigatorStatSlug | null;
	investigator: CardCode | null;
}

type CareerData = Pick<ProfilePayload, 'deckCareer' | 'investigatorCareers'>;

const EMPTY_SUMS: DeckSums = {
	decks: 0,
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
	if (scope.cls) return p.deckCareer.classes.find((c) => c.class === scope.cls) ?? EMPTY_SUMS;
	if (scope.stat) return p.deckCareer.stats.find((c) => c.stat === scope.stat) ?? EMPTY_SUMS;
	return p.deckCareer;
}

/** One investigator's decks, newest first. */
export const decksOf = (
	p: Pick<ProfilePayload, 'deckHistory'>,
	investigator: CardCode | null
): DeckHistoryEntry[] => p.deckHistory.filter((d) => d.investigator === investigator);

/** A sum per decklist, to one decimal; null without a list. */
export function perList(sum: number, totals: DeckTotals): number | null {
	return totals.withList ? Math.round((sum / totals.withList) * 10) / 10 : null;
}

/** The commit icons, in the order `DeckTotals.commitIcons` holds them. */
const COMMIT_ICONS = ['willpower', 'intellect', 'combat', 'agility', 'wild'] as const;

/** The commit icons an average list of the totals carries, to one decimal. */
export function commitIcons(
	totals: DeckTotals
): { icon: (typeof COMMIT_ICONS)[number]; count: number }[] {
	return COMMIT_ICONS.map((icon, i) => ({
		icon,
		count: perList(totals.commitIcons[i], totals) ?? 0
	}));
}

/** One investigator's decks as a list: those of a listed campaign or of none (detached decks), and how
 *  many are left out. */
export interface DeckListing {
	listed: DeckHistoryEntry[];
	/** Decks of a campaign that is not listed on the profile. */
	hidden: number;
	/** Decks of a Standalone Archive. */
	standalone: number;
}

export function deckListing(decks: DeckHistoryEntry[]): DeckListing {
	const listed = decks.filter((d) => d.campaign || d.source === 'detached');
	const standalone = decks.filter((d) => d.source === 'standalone').length;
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
	/** Each deck's recorded trauma, death or insanity, beside its investigator. */
	traumaLine?: boolean;
	/** False: each deck's investigator is plain text, not a link to their page. */
	investigatorLinks?: boolean;
}

/** Where a count finds its decks. */
export interface CountSource {
	decks: DeckHistoryEntry[];
	campaigns: boolean;
}

/** The decks a count of `total` is of: the listed ones that meet `pred`, and the rest of it. */
export function countedDecks(
	{ decks, campaigns }: CountSource,
	total: number,
	pred: (deck: DeckHistoryEntry) => boolean
): CountedDecks {
	const listed = decks.filter((d) => (d.campaign || d.source === 'detached') && pred(d));
	return { listed, hidden: Math.max(0, total - listed.length), campaigns };
}

/** A deck's deckbuilding choices as one line: "Guardian · 30 cards". */
export function deckOptionsLabel(o: DeckOptions): string {
	const cls = (id: string) => m.shared_class({ class: id });
	return [
		o.class ? cls(o.class) : null,
		o.classes ? o.classes.map(cls).join(' / ') : null,
		o.option ? m.shared_deck_option({ id: o.option }) : null,
		o.deckSize ? m.shared_deck_option_deck_size({ count: o.deckSize }) : null
	]
		.filter((part) => part)
		.join(' · ');
}
