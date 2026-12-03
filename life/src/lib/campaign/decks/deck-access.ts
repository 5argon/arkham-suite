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
import {
	canonPlayerCards,
	cardClasses,
	investigatorClass,
	investigatorPrintings,
	parallelPrinting,
	PLAYER_CLASSES
} from './card-identity';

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

/** An option that lets in a few level 0 cards ("up to five level 0 cards from any other classes"). */
const isSplashOption = (o: DeckOption): boolean => o.limit !== undefined && o.level?.max === 0;

/** Whether the investigator has any splash allowance. */
export const canSplash = ({ investigator }: DeckBuilder): boolean =>
	!!investigator?.deckOptions?.some(isSplashOption);

/** A card the deck can only include by the investigator's splash allowance. */
export function isSplash({ investigator, meta }: DeckBuilder, card: Card): boolean {
	if (!investigator?.deckOptions) return false;
	let splash = false;
	for (const o of investigator.deckOptions) {
		const result = cardUtils.doesCardQualifiedDeckOption(investigator, card, o, meta);
		if (result === 'fail') return false;
		if (result === 'pass' && !isSplashOption(o)) return false;
		splash ||= result === 'pass';
	}
	return splash;
}

/** The player cards meeting `pred` on any of an investigator's printings, so a parallel back counts,
 *  by canonical code. */
function cardsOfPrintings(
	investigator: CardCode,
	pred: (printing: Card, card: Card) => boolean
): ReadonlySet<CardCode> {
	const printings = investigatorPrintings(investigator);
	return new Set(
		canonPlayerCards()
			.filter((card) => printings.some((p) => pred(p, card)))
			.map((card) => card.code)
	);
}

const _usable = new Map<CardCode, ReadonlySet<CardCode>>();
/** Every player card an investigator can build with, under any deckbuilding choice. */
export function usableCards(investigator: CardCode): ReadonlySet<CardCode> {
	let usable = _usable.get(investigator);
	if (!usable) {
		usable = cardsOfPrintings(investigator, (p, card) =>
			cardUtils.canUseWithMetaExpansion(p, {}, card)
		);
		_usable.set(investigator, usable);
	}
	return usable;
}

const _splashable = new Map<CardCode, ReadonlySet<CardCode>>();
/** Every player card an investigator can splash. */
export function splashableCards(investigator: CardCode): ReadonlySet<CardCode> {
	let splashable = _splashable.get(investigator);
	if (!splashable) {
		splashable = cardsOfPrintings(investigator, (p, card) =>
			isSplash({ investigator: p, meta: {} }, card)
		);
		_splashable.set(investigator, splashable);
	}
	return splashable;
}

/** The classes an option lets in as such, named or to choose from; none when it asks for a trait or the
 *  like. */
const namedClasses = (o: DeckOption): readonly string[] =>
	isClassOption(o) && !o.not ? (o.faction ?? o.factionSelect ?? []) : [];

/** An option of a secondary class: it names classes, none of them the printing's own or neutral, and
 *  is no splash allowance. */
function isSecondaryOption(printing: Card, o: DeckOption): boolean {
	const own = investigatorClass(printing.code);
	const classes = namedClasses(o);
	return (
		own !== 'neutral' &&
		classes.length > 0 &&
		!isSplashOption(o) &&
		classes.every((c) => c !== own && c !== 'neutral')
	);
}

const secondaryClassesOn = (printing: Card): Set<string> =>
	new Set(
		(printing.deckOptions ?? [])
			.filter((o) => isSecondaryOption(printing, o))
			.flatMap((o) => namedClasses(o))
	);

/** An investigator's secondary classes, on any printing: Roland Banks's Seeker, the three Mandy
 *  Thompson picks from. */
export function secondaryClasses(investigator: CardCode): string[] {
	const classes = new Set(
		investigatorPrintings(investigator).flatMap((p) => [...secondaryClassesOn(p)])
	);
	return PLAYER_CLASSES.filter((c) => classes.has(c));
}

/** A card of a printing's secondary class that its own class doesn't let in already. A splash
 *  allowance of the same class belongs to it (Daniela Reyes's level 0 Survivor cards beside the level
 *  1–5 ones). */
function isSecondaryClassCard(printing: Card, card: Card): boolean {
	const classes = secondaryClassesOn(printing);
	if (!cardClasses(card).some((c) => classes.has(c))) return false;
	const options = printing.deckOptions ?? [];
	const own = investigatorClass(printing.code);
	return cardUtils.expandInvestigatorMetas(printing).some(({ meta }) => {
		let secondary = false;
		for (const o of options) {
			const result = cardUtils.doesCardQualifiedDeckOption(printing, card, o, meta);
			if (result === 'fail') return false;
			if (result !== 'pass') continue;
			if (namedClasses(o).includes(own)) return false;
			secondary ||= isSecondaryOption(printing, o) || isSplashOption(o);
		}
		return secondary;
	});
}

const _secondary = new Map<CardCode, ReadonlySet<CardCode>>();
/** Every player card an investigator can take as their secondary class. */
export function secondaryClassCards(investigator: CardCode): ReadonlySet<CardCode> {
	let secondary = _secondary.get(investigator);
	if (!secondary) {
		secondary = cardsOfPrintings(investigator, isSecondaryClassCard);
		_secondary.set(investigator, secondary);
	}
	return secondary;
}

/** The player cards an investigator's parallel back lets in, by canonical code; only those it lets in by
 *  its splash allowance with `splash`. */
export function parallelBackCards(
	investigator: CardCode,
	{ splash = false }: { splash?: boolean } = {}
): ReadonlySet<CardCode> {
	const parallel = parallelPrinting(investigator);
	if (!parallel) return new Set();
	return new Set(
		canonPlayerCards()
			.filter((card) =>
				splash
					? isSplash({ investigator: parallel, meta: {} }, card)
					: cardUtils.canUseWithMetaExpansion(parallel, {}, card)
			)
			.map((card) => card.code)
	);
}
