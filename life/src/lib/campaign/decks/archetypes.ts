/** Deck archetypes: what a decklist is built around, told from the themes and types of its cards. */
import { CardType, type Card, type CardCode } from '@5argon/arkham-kohaku';
import { cardTags } from './card-roles';

export interface ArchetypeSlot {
	code: CardCode;
	qty: number;
	type: 'asset' | 'event' | 'skill';
}

export interface DeckArchetype {
	id: string;
	/** A card whose art stands for the archetype. */
	emblem: CardCode;
	/** Whether a list of these player cards meets it. */
	test: (slots: ArchetypeSlot[]) => boolean;
	/** The themed cards it is built from; absent for an archetype any collection can build. */
	needs?: { theme: string; min: number; assets: boolean };
}

const copies = (slots: ArchetypeSlot[], pick: (s: ArchetypeSlot) => boolean): number =>
	slots.reduce((n, s) => (pick(s) ? n + s.qty : n), 0);

/** An archetype of at least `min` copies of cards with the theme; `assets` counts only assets (a
 *  Spell deck is one of spell assets, not of one-shot spell events). */
const themed = (
	id: string,
	emblem: CardCode,
	theme: string,
	min: number,
	assets = false
): DeckArchetype => ({
	id,
	emblem,
	needs: { theme, min, assets },
	test: (slots) =>
		copies(slots, (s) => (!assets || s.type === 'asset') && cardTags(s.code).has(theme)) >= min
});

/** At least `share` of the list is the type. */
const mostly =
	(type: ArchetypeSlot['type'], share: number) =>
	(slots: ArchetypeSlot[]): boolean => {
		const size = copies(slots, () => true);
		return size >= 20 && copies(slots, (s) => s.type === type) / size >= share;
	};

/** In display order. */
export const DECK_ARCHETYPES: DeckArchetype[] = [
	themed('firearms', '01029', 'firearm', 4),
	themed('melee', '01020', 'melee', 4),
	themed('spells', '01060', 'spell', 5, true),
	themed('tomes', '01031', 'tome', 4),
	themed('allies', '02158', 'ally', 7),
	themed('tools', '09120', 'tool', 6),
	themed('relics', '02157', 'relic', 4),
	themed('tricks', '04232', 'trick', 6),
	themed('science', '09040', 'science', 4),
	themed('bless', '07019', 'bless', 5),
	themed('curse', '07028', 'curse', 5),
	themed('seal', '03312', 'seal', 3),
	themed('doom', '02191', 'doom', 4),
	themed('oversucceed', '02229', 'oversucceed', 6),
	themed('failure', '01080', 'failure', 6),
	themed('recursion', '01073', 'recursion', 4),
	themed('bigMoney', '05028', 'bigMoney', 4),
	themed('lowMoney', '02234', 'lowMoney', 2),
	themed('bigHand', '02187', 'bigHand', 4),
	themed('topdeck', '01061', 'topdeck', 5),
	themed('parley', '04105', 'parley', 4),
	themed('exile', '02271', 'exile', 3),
	themed('customizable', '09021', 'customizable', 3),
	{ id: 'events', emblem: '01024', test: mostly('event', 0.5) },
	{ id: 'skills', emblem: '01093', test: mostly('skill', 0.35) }
];

export const DECK_ARCHETYPE_BY_ID: Record<string, DeckArchetype> = Object.fromEntries(
	DECK_ARCHETYPES.map((a) => [a.id, a])
);

/** The ids of the archetypes a list of player cards meets. */
export function archetypesOf(slots: ArchetypeSlot[]): string[] {
	return DECK_ARCHETYPES.filter((a) => a.test(slots)).map((a) => a.id);
}

/** The ids of the archetypes a collection can build: it holds enough copies of the themed cards.
 *  An archetype made of cards from products the subject doesn't own is not a blank to fill. */
export function buildableArchetypes(collection: Card[]): Set<string> {
	return new Set(
		DECK_ARCHETYPES.filter((a) => {
			if (!a.needs) return true;
			const { theme, min, assets } = a.needs;
			let copies = 0;
			for (const c of collection) {
				if (assets && c.cardType !== CardType.Asset) continue;
				if (cardTags(c.code).has(theme)) copies += c.deckLimit ?? 2;
				if (copies >= min) return true;
			}
			return false;
		}).map((a) => a.id)
	);
}
