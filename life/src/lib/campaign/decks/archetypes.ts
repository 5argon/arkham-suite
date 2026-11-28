/** Deck archetypes: what a decklist is built around, told from the themes and types of its cards. */
import type { CardCode } from '@5argon/arkham-kohaku';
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
}

const copies = (slots: ArchetypeSlot[], pick: (s: ArchetypeSlot) => boolean): number =>
	slots.reduce((n, s) => (pick(s) ? n + s.qty : n), 0);

/** At least `min` copies of cards with the theme; `assets` counts only assets (a Spell deck is one
 *  of spell assets, not of one-shot spell events). */
const themed =
	(theme: string, min: number, assets = false) =>
	(slots: ArchetypeSlot[]): boolean =>
		copies(slots, (s) => (!assets || s.type === 'asset') && cardTags(s.code).has(theme)) >= min;

/** At least `share` of the list is the type. */
const mostly =
	(type: ArchetypeSlot['type'], share: number) =>
	(slots: ArchetypeSlot[]): boolean => {
		const size = copies(slots, () => true);
		return size >= 20 && copies(slots, (s) => s.type === type) / size >= share;
	};

/** In display order. */
export const DECK_ARCHETYPES: DeckArchetype[] = [
	{ id: 'firearms', emblem: '01029', test: themed('firearm', 4) },
	{ id: 'melee', emblem: '01020', test: themed('melee', 4) },
	{ id: 'spells', emblem: '01060', test: themed('spell', 5, true) },
	{ id: 'tomes', emblem: '01031', test: themed('tome', 4) },
	{ id: 'allies', emblem: '02158', test: themed('ally', 7) },
	{ id: 'tools', emblem: '09120', test: themed('tool', 6) },
	{ id: 'relics', emblem: '02157', test: themed('relic', 4) },
	{ id: 'tricks', emblem: '04232', test: themed('trick', 6) },
	{ id: 'science', emblem: '09040', test: themed('science', 4) },
	{ id: 'bless', emblem: '07019', test: themed('bless', 5) },
	{ id: 'curse', emblem: '07028', test: themed('curse', 5) },
	{ id: 'seal', emblem: '03312', test: themed('seal', 3) },
	{ id: 'doom', emblem: '02191', test: themed('doom', 4) },
	{ id: 'oversucceed', emblem: '02229', test: themed('oversucceed', 6) },
	{ id: 'failure', emblem: '01080', test: themed('failure', 6) },
	{ id: 'recursion', emblem: '01073', test: themed('recursion', 4) },
	{ id: 'bigMoney', emblem: '05028', test: themed('bigMoney', 4) },
	{ id: 'lowMoney', emblem: '02234', test: themed('lowMoney', 2) },
	{ id: 'bigHand', emblem: '02187', test: themed('bigHand', 4) },
	{ id: 'topdeck', emblem: '01061', test: themed('topdeck', 5) },
	{ id: 'parley', emblem: '04105', test: themed('parley', 4) },
	{ id: 'exile', emblem: '02271', test: themed('exile', 3) },
	{ id: 'customizable', emblem: '09021', test: themed('customizable', 3) },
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
