import type { Card, CardClass, CardCode, Product } from '@5argon/arkham-kohaku';

/**
 * The two mutually exclusive core boxes a team can use. The setup page always
 * starts on Core Set 2026, Revised Core Set comes from older share links.
 */
export type EvergreenCore = Product.RevisedCoreSet | Product.CoreSet2026;

export type EvergreenZone = 'main' | 'side';

/**
 * Choices made on the setup page. Frozen once the user proceeds to planning;
 * only "Start Over" can change them.
 */
export interface EvergreenSetup {
	core: EvergreenCore;
	/**
	 * Subset of the 5 prebuilt deck products matching the chosen core
	 * (Investigator Starter Decks for Revised Core, Investigator Decks for Core Set 2026).
	 */
	deckProducts: Product[];
	/**
	 * Any other products whose cards join the shared pool: the rotating products
	 * picked on the setup page, or whatever an older share link carries. Only
	 * Chapter Two investigator expansions add their investigators to the roster.
	 */
	extraProducts: Product[];
	/**
	 * 1 to 4 investigators, no duplicates. Order = player order.
	 */
	investigators: CardCode[];
}

/**
 * One player's draft, without the signature cards, signature weaknesses and random basic weakness,
 * which follow from the investigator.
 */
export interface EvergreenDeckState {
	investigator: CardCode;
	/**
	 * Level 0 cards only, keyed by canonical pool code.
	 */
	main: Record<CardCode, number>;
	/**
	 * Level 1+ cards, keyed by canonical pool code.
	 */
	side: Record<CardCode, number>;
}

/**
 * How much one pickup carries: a single copy, the maximum allowed copies, or
 * a sweep of every card sharing the grabbed card's class (scoped to its
 * product section, or to all products when mergeProducts is on).
 */
export type EvergreenPickMode = 'max' | 'class' | 'one';

export const EVERGREEN_PICK_MODE_ORDER = [
	'max',
	'class',
	'one'
] as const satisfies readonly EvergreenPickMode[];

/**
 * A view filter over one thing beginners look for. Cards outside it are hidden, counts stay the
 * same.
 */
export type EvergreenFocus = 'none' | 'hand' | 'ally' | 'skill';

export interface EvergreenState {
	setup: EvergreenSetup;
	/**
	 * Parallel to setup.investigators.
	 */
	decks: EvergreenDeckState[];
	pickMode: EvergreenPickMode;
	/**
	 * Collection view: group by class across all products instead of per
	 * product; also widens the class pick mode's sweep to all products.
	 */
	mergeProducts: boolean;
	/**
	 * Pickups ignore how many copies are left, to make overlaps on purpose. Not saved.
	 */
	unlimited: boolean;
	info: TeamInfo;
}

/**
 * One printing of a card on the collection side. A reprint in another product is a stack of its own
 * in that product's section.
 */
export interface PoolEntry {
	card: Card;
	/**
	 * Copies of this printing in its box.
	 */
	total: number;
	/**
	 * Shared by the printings of a card at one level, which the deck limit counts together.
	 */
	titleKey: string;
}

/**
 * One line of an investigator's beginner-friendly deckbuilding access summary,
 * e.g. { cardClass: Guardian, min: 0, max: 5 }.
 */
export interface AccessLine {
	cardClass: CardClass;
	min: number;
	max: number;
}

/**
 * What the team's banner says. The builder edits it, pre-built teams have their own.
 */
export interface TeamInfo {
	name: string;
	author: string;
	description: string;
}

/**
 * Parallel to EvergreenState.decks, for exports and the full deck modal.
 */
export interface DeckMeta {
	name: string;
	description: string;
}
