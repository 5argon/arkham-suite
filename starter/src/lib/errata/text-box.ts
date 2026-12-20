import { CardType } from '@5argon/arkham-kohaku';

import type { ErratumCard } from './errata';

/**
 * Corners of an area on a card, in percent of its width and height.
 */
type Area = [x: number, y: number][];

function box(left: number, top: number, right: number, bottom: number): Area {
	return [
		[left, top],
		[right, top],
		[right, bottom],
		[left, bottom]
	];
}

/**
 * Where a card has its text, below the traits. The clue or doom number of an act or agenda is left out.
 */
const areas: Partial<Record<CardType, Area>> = {
	[CardType.Asset]: box(2, 64, 98, 86.5),
	[CardType.Enemy]: box(2, 22.7, 98, 50.7),
	[CardType.Location]: box(2, 60.2, 98, 86.5),
	[CardType.Treachery]: box(4, 67.8, 96, 95.5),
	[CardType.Story]: box(5, 18.5, 95, 92.5),
	[CardType.Scenario]: box(23.5, 30, 94, 87),
	[CardType.Act]: [
		[1.5, 25],
		[53, 25],
		[53, 77.5],
		[43, 77.5],
		[43, 89.5],
		[1.5, 89.5]
	],
	[CardType.Agenda]: [
		[47, 25],
		[98, 25],
		[98, 89.5],
		[54.5, 89.5],
		[54.5, 79],
		[47, 79]
	]
};
const actOrAgendaBack = box(19.5, 6.2, 94.5, 93);
const fullArtAgenda = box(1.5, 67.5, 98.5, 93);

/**
 * The area of the text on the side of a card that a patch shows, as a CSS `clip-path`.
 */
export function textBox(type: CardType, { back, fullArt }: ErratumCard): string {
	const wide = type === CardType.Act || type === CardType.Agenda;
	const area = fullArt ? fullArtAgenda : wide && back ? actOrAgendaBack : areas[type];
	if (area === undefined) throw new Error(`Where does this type of card have its text: ${type}`);
	return `polygon(${area.map(([x, y]) => `${x}% ${y}%`).join(', ')})`;
}
