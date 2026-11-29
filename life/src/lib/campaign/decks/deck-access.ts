/** What a deck's investigator can build with, from the side that carries the deckbuilding options. */
import {
	card as cardUtils,
	decodeMeta,
	type Card,
	type CardCode,
	type DecodedMeta
} from '@5argon/arkham-kohaku';
import { cardByCode, createCardResolver } from '$lib/card-data';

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

/** Whether the deck takes the card only through a limited option (the five off-class cards of a
 *  Dunwich investigator, a secondary class's ten): the first option it passes is one with a limit. */
export function isSplash(builder: DeckBuilder, card: Card): boolean {
	if (!builder.investigator) return false;
	for (const option of builder.investigator.deckOptions ?? []) {
		const result = cardUtils.doesCardQualifiedDeckOption(
			builder.investigator,
			card,
			option,
			builder.meta
		);
		if (result === 'pass') return option.limit !== undefined;
		if (result === 'fail') return false;
	}
	return false;
}
