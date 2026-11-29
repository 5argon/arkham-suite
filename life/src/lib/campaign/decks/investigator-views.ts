/** The investigator roster and what the played ones have in common, for the Investigators pages. */
import type { Card, CardCode, Product } from '@5argon/arkham-kohaku';
import { cardByCode } from '$lib/card-data';
import { isCardOwned } from '$lib/campaign/utils/ownership';
import type { InvestigatorCareer, PlayRecord, ProfilePayload } from '$lib/profile/profile-types';
import {
	PLAYER_CLASSES,
	investigatorClass,
	investigatorIdentities,
	investigatorPrintings
} from './card-identity';
import { cardInsights } from './card-views';
import { emptyPlayRecord } from './play-record';

let _printings: Map<CardCode, Card[]> | null = null;
/** Each investigator's printings, the canonical one first. */
function printings(): Map<CardCode, Card[]> {
	return (_printings ??= new Map(
		investigatorIdentities().map((c) => [c.code, investigatorPrintings(c.code)])
	));
}

/** An investigator on the roster, under the one class they are counted in. */
export interface RosterEntry {
	card: Card;
	/** A played investigator's class is their career's; an unplayed one's is that of their first
	 *  owned printing. */
	cls: string;
	/** Decks the subject played with them. */
	decks: number;
}

/** The investigator roster: one per investigator, optionally of one class. An investigator is on it
 *  when a printing is owned, so one from a product the subject doesn't own is never a blank to fill,
 *  or when the subject played them anyway (a borrowed deck). */
export function ownedInvestigatorRoster(
	ownedProducts: Product[] | null,
	cls: string | null,
	careers: InvestigatorCareer[]
): RosterEntry[] {
	const played = new Map(careers.map((c) => [c.code, c]));
	return investigatorIdentities().flatMap((card): RosterEntry[] => {
		const career = played.get(card.code);
		const owned = (printings().get(card.code) ?? []).find((p) =>
			isCardOwned(p.product, ownedProducts)
		);
		if (!career && !owned) return [];
		const own = career?.cls ?? investigatorClass((owned ?? card).code);
		return !cls || own === cls ? [{ card, cls: own, decks: career?.decks ?? 0 }] : [];
	});
}

/** How many of a roster the subject has played. */
export const playedOf = (roster: RosterEntry[]): number => roster.filter((r) => r.decks > 0).length;

/** A roster by class, in class order, classes without an investigator left out. */
export function rosterByClass(
	roster: RosterEntry[]
): { cls: string; entries: RosterEntry[]; played: number }[] {
	return PLAYER_CLASSES.flatMap((cls) => {
		const entries = roster.filter((r) => r.cls === cls);
		return entries.length ? [{ cls, entries, played: playedOf(entries) }] : [];
	});
}

const INVESTIGATOR_STATS = [
	'willpower',
	'intellect',
	'combat',
	'agility',
	'health',
	'sanity'
] as const;
type InvestigatorStatId = (typeof INVESTIGATOR_STATS)[number];

/** The four skills of the stat line; the rest are health and sanity. */
export const SKILL_STATS: readonly InvestigatorStatId[] = INVESTIGATOR_STATS.slice(0, 4);

const STAT_OF: Record<InvestigatorStatId, (c: Card) => number> = {
	willpower: (c) => c.skillWillpower ?? 0,
	intellect: (c) => c.skillIntellect ?? 0,
	combat: (c) => c.skillCombat ?? 0,
	agility: (c) => c.skillAgility ?? 0,
	health: (c) => c.health ?? 0,
	sanity: (c) => c.sanity ?? 0
};

/** An investigator card's stat line, in `INVESTIGATOR_STATS` order. */
export function statLine(card: Card): { stat: InvestigatorStatId; value: number }[] {
	return INVESTIGATOR_STATS.map((stat) => ({ stat, value: STAT_OF[stat](card) }));
}

export interface StatAverage {
	stat: InvestigatorStatId;
	/** The played investigators' average, each weighted by its decks. */
	played: number;
	/** The average over every investigator there is to play. */
	roster: number;
	/** `played` less `roster`, to one decimal. */
	gap: number;
}

/** The stat line the subject tends to pick, against the roster's. */
export function statAverages(careers: InvestigatorCareer[], roster: RosterEntry[]): StatAverage[] {
	const decks = careers.reduce((n, c) => n + c.decks, 0);
	return INVESTIGATOR_STATS.map((stat) => {
		const of = STAT_OF[stat];
		const sum = careers.reduce((n, c) => {
			const card = cardByCode(c.code);
			return card ? n + of(card) * c.decks : n;
		}, 0);
		const played = decks ? sum / decks : 0;
		const average = roster.length ? roster.reduce((n, r) => n + of(r.card), 0) / roster.length : 0;
		return { stat, played, roster: average, gap: Math.round((played - average) * 10) / 10 };
	});
}

/** The investigators a campaign's ending killed or drove insane, most often first. */
export interface Fates {
	killed: { code: CardCode; count: number }[];
	insane: { code: CardCode; count: number }[];
	killedTotal: number;
	insaneTotal: number;
}

export function investigatorFates(careers: InvestigatorCareer[]): Fates {
	const list = (pick: (c: InvestigatorCareer) => number) =>
		careers
			.filter((c) => pick(c) > 0)
			.map((c) => ({ code: c.code, count: pick(c) }))
			.sort((a, b) => b.count - a.count);
	const killed = list((c) => c.killed);
	const insane = list((c) => c.insane);
	const total = (rows: { count: number }[]) => rows.reduce((n, r) => n + r.count, 0);
	return { killed, insane, killedTotal: total(killed), insaneTotal: total(insane) };
}

/** How far the subject has gone with one class. */
export interface ClassAffinity {
	cls: string;
	decks: number;
	/** 0–1 of every deck. */
	share: number;
	/** Investigators of the class played, out of the class's roster (`ownedInvestigatorRoster`). */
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
	p: Pick<ProfilePayload, 'deckCareer' | 'investigatorCareers' | 'cardStats' | 'settings'>
): ClassAffinity[] {
	const owned = p.settings.ownedProducts;
	return PLAYER_CLASSES.map((cls, order) => {
		const career = p.deckCareer.classes.find((c) => c.cls === cls);
		const cards = cardInsights(p.cardStats, owned, cls);
		const roster = ownedInvestigatorRoster(owned, cls, p.investigatorCareers);
		return {
			order,
			cls,
			decks: career?.decks ?? 0,
			share: career && p.deckCareer.decks ? career.decks / p.deckCareer.decks : 0,
			played: playedOf(roster),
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
