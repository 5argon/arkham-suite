/** The deckbuilding choices an investigator offers (Tony Morgan's second class, Mandy Thompson's deck
 *  size, parallel Wendy Adams's traits) and what decks chose. */
import type { Card, CardCode } from '@5argon/arkham-kohaku';
import type { DeckChoice, DeckOptions } from '$lib/profile/profile-types';
import { investigatorPrintings, parallelPrinting, PLAYER_CLASSES } from './card-identity';

/** One choice, with every option it offers. */
export interface ChoiceSet {
	key: keyof DeckOptions;
	options: DeckOptions[];
}

const classOrder = (cls: string): number => PLAYER_CLASSES.indexOf(cls);

/** Two classes in class order, whichever was picked first. */
const pairOf = (a: string, b: string): [string, string] =>
	classOrder(a) <= classOrder(b) ? [a, b] : [b, a];

/** An option as text, to compare by. */
function optionKey(o: DeckOptions, key: keyof DeckOptions): string {
	const value = key === 'factions' && o.factions ? pairOf(...o.factions) : o[key];
	return value === undefined ? '' : String(value);
}

function offeredBy(printing: Card): ChoiceSet[] {
	const options = printing.deckOptions ?? [];
	const classes = options.flatMap((o) => (o.factionSelect ? [o.factionSelect] : []));
	const named = options.flatMap((o) => o.optionSelect ?? []).flatMap((o) => o.id ?? []);
	const sizes = options.flatMap((o) => o.deckSizeSelect ?? []);
	const sets: ChoiceSet[] = [];
	if (classes.length === 1)
		sets.push({ key: 'faction', options: classes[0].map((faction) => ({ faction })) });
	if (classes.length === 2)
		sets.push({
			key: 'factions',
			options: classes[0].flatMap((a, i) =>
				classes[1].slice(i + 1).map((b) => ({ factions: pairOf(a, b) }))
			)
		});
	if (named.length) sets.push({ key: 'option', options: named.map((option) => ({ option })) });
	if (sizes.length)
		sets.push({ key: 'deckSize', options: sizes.map((deckSize) => ({ deckSize })) });
	return sets;
}

/** Every choice an investigator offers, their parallel's only with `parallel`. */
export function choiceSets(investigator: CardCode, parallel: boolean): ChoiceSet[] {
	const own = parallelPrinting(investigator);
	const sets = new Map<keyof DeckOptions, ChoiceSet>();
	for (const printing of investigatorPrintings(investigator)) {
		if (printing === own && !parallel) continue;
		for (const set of offeredBy(printing)) if (!sets.has(set.key)) sets.set(set.key, set);
	}
	return [...sets.values()];
}

/** Whether a deck took this option of the choice. */
export const tookOption =
	(key: keyof DeckOptions, option: DeckOptions) =>
	(deck: { options?: DeckOptions }): boolean =>
		!!deck.options && optionKey(deck.options, key) === optionKey(option, key);

/** Every option of a choice with the decks that took it, any recorded one it doesn't offer last. */
export function choiceCounts({ key, options }: ChoiceSet, choices: DeckChoice[]): DeckChoice[] {
	const counts = new Map<string, DeckChoice>(
		options.map((o) => [optionKey(o, key), { options: o, decks: 0 }])
	);
	for (const choice of choices) {
		const id = optionKey(choice.options, key);
		if (!id) continue;
		const row = counts.get(id);
		if (row) row.decks += choice.decks;
		else counts.set(id, { options: { [key]: choice.options[key] }, decks: choice.decks });
	}
	return [...counts.values()];
}
