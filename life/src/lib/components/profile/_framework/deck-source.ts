/** Where a widget of the deck pages finds its decks and counts. */
import type { Card, CardCode } from '@5argon/arkham-kohaku';
import {
	canonCardCode,
	hasParallelBack,
	hasParallelFront,
	parallelPrinting
} from '$lib/campaign/decks/card-identity';
import type { CardBack } from '$lib/campaign/decks/deck-access';
import type { CardFront } from '$lib/campaign/decks/specialists';
import {
	careerOf,
	countedDecks,
	decksOf,
	type CountedDecks,
	type CountSource
} from '$lib/campaign/decks/deck-views';
import { shows } from '$lib/campaign/profile/profile-settings';
import { isCardTracked, trackedProductList } from '$lib/campaign/utils/ownership';
import type { CardCount, DeckHistoryEntry, TabooHeld } from '$lib/profile/profile-types';
import { cardByCode } from '$lib/card-data';
import { decksWith } from '$lib/campaign/decks/card-views';
import { takesDeck, type Upgrades } from '$lib/campaign/utils/card-forms';

/** Which decks a card's count takes, by the card. */
export type UpgradesOf = (card: Card) => Upgrades;

/** `upgradesOf` for a card by code; every deck for a code that is no card. */
export function upgradesOfCode(upgradesOf: UpgradesOf, code: CardCode): Upgrades {
	const card = cardByCode(code);
	return card ? upgradesOf(card) : 'any';
}
import type { RenderContext } from './widget-renderer';

/** Whether a deck-page widget shows what comes from campaign records (wins, endings). */
export const campaignsShown = (c: RenderContext): boolean => shows('campaigns', c.payload.settings);

/** Where a count finds its decks; an investigator's page counts theirs. */
export const deckSource = (c: RenderContext): CountSource => ({
	decks: c.investigator ? decksOf(c.payload, c.investigator) : c.payload.deckHistory,
	campaigns: campaignsShown(c)
});

/** The page's investigator's parallel printing, when tracked: a profile without the product shows
 *  nothing about parallels, even where a deck used one. */
export function ownedParallel(
	c: Pick<RenderContext, 'payload' | 'investigator'>
): Card | undefined {
	const parallel = c.investigator ? parallelPrinting(c.investigator) : undefined;
	return parallel &&
		isCardTracked(parallel.product, trackedProductList(c.payload.settings.untrackedProducts))
		? parallel
		: undefined;
}

const onBack =
	(back: CardBack) =>
	(d: DeckHistoryEntry): boolean =>
		hasParallelBack(d.parallel) === (back === 'parallel');

/** What some decks unlocked, taken from what all of them did. */
function lessUnlocked(
	all: Record<string, number>,
	some: Record<string, number> | undefined
): Record<string, number> {
	return Object.fromEntries(
		Object.entries(all).flatMap(([key, decks]) => {
			const rest = decks - (some?.[key] ?? 0);
			return rest > 0 ? [[key, rest]] : [];
		})
	);
}

/** What some decks held as the latest taboo list has it, taken from what all of them did. */
function lessTaboo(all: TabooHeld, some: TabooHeld | undefined): TabooHeld | undefined {
	const decks = all.decks - (some?.decks ?? 0);
	if (decks <= 0) return undefined;
	return all.unlocked ? { decks, unlocked: lessUnlocked(all.unlocked, some?.unlocked) } : { decks };
}

/** Counts less the counts of some of their decks. */
function lessCounts(all: CardCount[], some: CardCount[]): CardCount[] {
	const counted = new Map(some.map((x) => [x.code, x]));
	return all.flatMap(({ code, decks, unlocked, taboo }) => {
		const less = counted.get(code);
		const rest = decks - (less?.decks ?? 0);
		if (rest <= 0) return [];
		const restTaboo = taboo && lessTaboo(taboo, less?.taboo);
		return [
			{
				code,
				decks: rest,
				...(unlocked ? { unlocked: lessUnlocked(unlocked, less?.unlocked) } : {}),
				...(restTaboo ? { taboo: restTaboo } : {})
			}
		];
	});
}

/** Whether a deck ran the card in a form `upgrades` takes. */
export const ranWith = (d: DeckHistoryEntry, code: CardCode, upgrades: Upgrades): boolean =>
	d.cards.includes(code) &&
	takesDeck(
		d.customized?.[code]?.options,
		d.tabooHeld?.includes(code) ? 'taboo' : 'regular',
		upgrades
	);

/** What an investigator's decks with a back ran; the regular back's are all of theirs less the
 *  parallel's. */
export function ranOnBack(c: RenderContext, back: CardBack): CardCount[] {
	const career = careerOf(c.payload, c.investigator);
	if (!career) return [];
	return back === 'parallel'
		? career.parallelBackCards
		: lessCounts(career.cards, career.parallelBackCards);
}

/** The decks with a back behind a card's count, for the count to open: those `upgradesOf` takes. */
export const decksOnBack =
	(c: RenderContext, back: CardBack, upgradesOf: UpgradesOf = () => 'any') =>
	(printing: CardCode): CountedDecks => {
		const code = canonCardCode(printing);
		const upgrades = upgradesOfCode(upgradesOf, code);
		const total = decksWith(
			ranOnBack(c, back).find((x) => x.code === code),
			upgrades
		);
		return countedDecks(deckSource(c), total, (d) => onBack(back)(d) && ranWith(d, code, upgrades));
	};

/** What an investigator's decks with a front ran, on either back; the regular front's are all of theirs
 *  less the parallel's. */
export function ranOnFront(c: RenderContext, front: CardFront): CardCount[] {
	const career = careerOf(c.payload, c.investigator);
	if (!career) return [];
	return front === 'parallel'
		? career.parallelFrontCards
		: lessCounts(career.cards, career.parallelFrontCards);
}

/** The decks with a front behind a card's count, for the count to open: those `upgradesOf` takes. */
export const decksOnFront =
	(c: RenderContext, front: CardFront, upgradesOf: UpgradesOf = () => 'any') =>
	(printing: CardCode): CountedDecks => {
		const code = canonCardCode(printing);
		const upgrades = upgradesOfCode(upgradesOf, code);
		const total = decksWith(
			ranOnFront(c, front).find((x) => x.code === code),
			upgrades
		);
		return countedDecks(
			deckSource(c),
			total,
			(d) => hasParallelFront(d.parallel) === (front === 'parallel') && ranWith(d, code, upgrades)
		);
	};
