/** What a deck's investigator can build with, from the side that carries the deckbuilding options. */
import {
	card as cardUtils,
	decodeMeta,
	type Card,
	type CardClass,
	type CardCode,
	type DeckOption,
	type DecodedMeta
} from '@5argon/arkham-kohaku';
import { cardByCode, createCardResolver } from '$lib/card-data';
import { cardClasses } from './card-identity';

interface DeckBuilder {
	/** The investigator card whose options apply; null for an unknown code. */
	investigator: Card | null;
	meta: DecodedMeta;
}

/** The investigator and decoded deck meta a deck is built under. The back side carries the
 *  deckbuilding options, so a parallel back replaces the printed one. An unreadable meta reads as
 *  no choices made. */
export function deckBuilder(
	investigator: { investigatorCode: CardCode; alternateBackCode: CardCode | null },
	meta: string | undefined
): DeckBuilder {
	const card =
		cardByCode(investigator.alternateBackCode || investigator.investigatorCode) ??
		cardByCode(investigator.investigatorCode) ??
		null;
	let decoded: DecodedMeta = {};
	try {
		if (meta) decoded = decodeMeta(meta, createCardResolver());
	} catch {
		decoded = {};
	}
	return { investigator: card, meta: decoded };
}

/** Whether the deck may include the card. */
export function canInclude(builder: DeckBuilder, card: Card): boolean {
	return !!builder.investigator && cardUtils.canUse(builder.investigator, builder.meta, card);
}

/** An option that lets cards in by their class: one that names classes, or a few cards of any class
 *  ("up to five level 0 cards from any other classes"). One that asks for a trait or the like lets
 *  them in another way, whatever class it also names. */
const isClassOption = (o: DeckOption): boolean =>
	(o.faction !== undefined || o.factionSelect !== undefined || o.limit !== undefined) &&
	!o.trait &&
	!o.tag &&
	!o.uses &&
	!o.text;

/** Which of a card's classes lets the deck include it: each one it could include the card through
 *  if that were its only class. None when it gets in another way. */
export function classAccess({ investigator, meta }: DeckBuilder, card: Card): string[] {
	if (!investigator?.deckOptions) return [];
	const options = investigator.deckOptions;
	return cardClasses(card).filter((cls) => {
		const single = { ...card, cardClass: { class1: cls as CardClass } };
		const allows = (o: DeckOption) =>
			cardUtils.doesCardQualifiedDeckOption(investigator, single, o, meta);
		return (
			options.some((o) => isClassOption(o) && allows(o) === 'pass') &&
			!options.some((o) => allows(o) === 'fail')
		);
	});
}
