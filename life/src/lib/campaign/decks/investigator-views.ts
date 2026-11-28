/** The investigator roster and what the played ones have in common, for the Investigators pages. */
import { CardClass, type Card, type CardCode, type Product } from '@5argon/arkham-kohaku';
import { cardByCode } from '$lib/card-data';
import { isCardOwned } from '$lib/campaign/utils/ownership';
import { cardInsights } from '$lib/campaign/utils/card-filters';
import type { InvestigatorCareer, PlayRecord, ProfilePayload } from '$lib/profile/profile-types';
import { emptyPlayRecord } from './deck-history';
import { investigatorClass, investigatorIdentities, investigatorPrintings } from './card-identity';

let _printingProducts: Map<CardCode, Product[]> | null = null;
function printingProducts(): Map<CardCode, Product[]> {
	return (_printingProducts ??= new Map(
		investigatorIdentities().map((c) => [
			c.code,
			investigatorPrintings(c.code).map((p) => p.product)
		])
	));
}

/** The investigator roster: one per investigator, optionally of one class. An investigator is on it
 *  when a printing is owned, so one from a product the subject doesn't own is never a blank to fill,
 *  or when the subject played them anyway (a borrowed deck). */
export function investigatorRoster(
	ownedProducts: Product[] | null,
	cls: string | null,
	careers: InvestigatorCareer[]
): Card[] {
	const played = new Set(careers.map((c) => c.code));
	return investigatorIdentities().filter(
		(c) =>
			(!cls || investigatorClass(c.code) === cls) &&
			(played.has(c.code) ||
				(printingProducts().get(c.code) ?? []).some((p) => isCardOwned(p, ownedProducts)))
	);
}

/** How many of a roster the subject has played. */
export function playedOf(roster: Card[], careers: InvestigatorCareer[]): number {
	const played = new Set(careers.map((c) => c.code));
	return roster.filter((c) => played.has(c.code)).length;
}

export const INVESTIGATOR_STATS = [
	'willpower',
	'intellect',
	'combat',
	'agility',
	'health',
	'sanity'
] as const;
export type InvestigatorStatId = (typeof INVESTIGATOR_STATS)[number];

const STAT_OF: Record<InvestigatorStatId, (c: Card) => number> = {
	willpower: (c) => c.skillWillpower ?? 0,
	intellect: (c) => c.skillIntellect ?? 0,
	combat: (c) => c.skillCombat ?? 0,
	agility: (c) => c.skillAgility ?? 0,
	health: (c) => c.health ?? 0,
	sanity: (c) => c.sanity ?? 0
};

export interface StatAverage {
	stat: InvestigatorStatId;
	/** The played investigators' average, each weighted by its decks. */
	played: number;
	/** The average over every investigator there is to play. */
	roster: number;
}

/** The stat line the subject tends to pick, against the roster's. */
export function statAverages(careers: InvestigatorCareer[], roster: Card[]): StatAverage[] {
	const decks = careers.reduce((n, c) => n + c.decks, 0);
	return INVESTIGATOR_STATS.map((stat) => {
		const of = STAT_OF[stat];
		const played = careers.reduce((n, c) => {
			const card = cardByCode(c.code);
			return card ? n + of(card) * c.decks : n;
		}, 0);
		return {
			stat,
			played: decks ? played / decks : 0,
			roster: roster.length ? roster.reduce((n, c) => n + of(c), 0) / roster.length : 0
		};
	});
}

/** How far the subject has gone with one class. */
export interface ClassAffinity {
	cls: string;
	decks: number;
	/** 0–1 of every deck. */
	share: number;
	/** Investigators of the class played, out of the class's roster (`investigatorRoster`). */
	played: number;
	roster: number;
	/** Player cards of the class ever run, out of those owned. */
	cardsPlayed: number;
	cardsOwned: number;
	record: PlayRecord;
	xp: number;
	/** Its most-played investigators, most first. */
	top: CardCode[];
}

/** Every class's affinity, most decks first (class order on ties). */
export function classAffinities(
	p: Pick<ProfilePayload, 'deckCareer' | 'investigatorCareers' | 'cardUsage' | 'settings'>
): ClassAffinity[] {
	const owned = p.settings.ownedProducts;
	return Object.values(CardClass)
		.map((cls, order) => {
			const career = p.deckCareer.classes.find((c) => c.cls === cls);
			const cards = cardInsights(p.cardUsage, owned, cls);
			const roster = investigatorRoster(owned, cls, p.investigatorCareers);
			return {
				order,
				cls: cls as string,
				decks: career?.decks ?? 0,
				share: career && p.deckCareer.decks ? career.decks / p.deckCareer.decks : 0,
				played: playedOf(roster, p.investigatorCareers),
				roster: roster.length,
				cardsPlayed: cards.played,
				cardsOwned: cards.total,
				record: career?.record ?? emptyPlayRecord(),
				xp: career?.xp ?? 0,
				top: p.investigatorCareers
					.filter((i) => i.cls === cls)
					.slice(0, 5)
					.map((i) => i.code)
			};
		})
		.sort((a, b) => b.decks - a.decks || a.order - b.order)
		.map(({ order: _order, ...rest }) => rest);
}
