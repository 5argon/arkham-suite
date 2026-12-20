/** What a customizable card can become. Its upgrades are part of the card, so a list of cards has it when
 *  any of them fits; what an investigator can take is judged with the level its boxes make the card. */
import type { Card, CustomizationOption } from '@5argon/arkham-kohaku';
import { isTabooForm, narrowTags, tabooTags } from './card-tags';
import { hasTabooForm, tabooFields } from './taboo';
import { getAllCards } from '$lib/card-data';

/** A customizable card as printed or with one of its upgrades. Any other card has only itself. */
interface CardForm {
	card: Card;
	/** The boxes checked for it. */
	boxes: number;
}

/** A customizable card's level is at most this, however many boxes. */
const MAX_LEVEL = 5;

/** The card with what a customization option adds to it. */
const withOption = (card: Card, { traits, tags, health, sanity }: CustomizationOption): Card => ({
	...card,
	traits: traits ? [...new Set([...(card.traits ?? []), ...traits])] : card.traits,
	tags: tags ? [...new Set([...(card.tags ?? []), ...tags])] : card.tags,
	health: health ? (card.health ?? 0) + health : card.health,
	sanity: sanity ? (card.sanity ?? 0) + sanity : card.sanity
});

/** Which versions of a card of the latest taboo list are counted: as printed, as that list has it, or
 *  both at the same time. */
export type TabooVersions = 'regular' | 'taboo' | 'both';

/** The profile on the page's `tabooVersions` setting. */
let versionsCounted: TabooVersions = 'regular';
/** Each deck counts only for the version it holds, whichever versions are counted (`respectDeckTaboo`):
 *  a deck holding the other one doesn't count toward the card. */
let respectingDecks = false;

/** Count cards in these versions, each deck only in the one it holds when `respectDecks`: the profile on
 *  the page's settings. The forms are kept apart for each, so switching gives no stale ones. */
export function countTaboo(versions: TabooVersions, respectDecks = false): void {
	versionsCounted = versions;
	respectingDecks = respectDecks;
}

/** The versions of a card counted. */
export const tabooVersionsCounted = (): TabooVersions => versionsCounted;

/** Whether each deck counts only the version of a card it holds. */
export const decksRespected = (): boolean => respectingDecks;

const FORMS = {
	regular: new WeakMap<Card, readonly CardForm[]>(),
	taboo: new WeakMap<Card, readonly CardForm[]>(),
	both: new WeakMap<Card, readonly CardForm[]>()
} satisfies Record<TabooVersions, WeakMap<Card, readonly CardForm[]>>;
/** The customization option an upgraded form has. */
const FORM_OPTION = new WeakMap<Card, number>();

/** The forms of a card, the printed one first; as the latest taboo list has it in its place, or after
 *  it, by the versions counted. */
export function cardForms(card: Card): readonly CardForm[] {
	const known = FORMS[versionsCounted].get(card);
	if (known) return known;
	const forms: CardForm[] = [];
	if (card.customizationOptions) {
		const printed = { ...card };
		narrowTags(printed);
		forms.push({ card: printed, boxes: 0 });
		card.customizationOptions.forEach((option, i) => {
			if (!option.xp) return;
			const form = withOption(card, option);
			narrowTags(form, i);
			FORM_OPTION.set(form, i);
			forms.push({ card: form, boxes: option.xp });
		});
	} else {
		forms.push({ card, boxes: 0 });
	}
	// The card under the latest taboo list, in the printed one's place or beside it: its whole box of
	// tags, and the Exceptional and deck limit the list gives it. Its level stays: a chained card only
	// costs more to buy.
	if (versionsCounted !== 'regular' && hasTabooForm(card.code)) {
		const tabooed: Card = { ...card, ...tabooFields(card.code) };
		tabooTags(tabooed);
		if (versionsCounted === 'taboo') forms[0] = { card: tabooed, boxes: 0 };
		else forms.push({ card: tabooed, boxes: 0 });
	}
	FORMS[versionsCounted].set(card, forms);
	return forms;
}

/** A version of a card of the latest taboo list a deck holds. */
export type TabooVersion = 'regular' | 'taboo';

/** Which decks a count of a card takes: every deck that ran it, or only those that unlocked one of
 *  `options` or hold it in one of `versions`. */
export type Upgrades =
	'any' | { options: ReadonlySet<number>; versions: ReadonlySet<TabooVersion> };

const NO_OPTIONS: ReadonlySet<number> = new Set();
const NO_VERSIONS: ReadonlySet<TabooVersion> = new Set();

/** The decks a count of these forms of a card takes: every deck when one is the printed card, else those
 *  that unlocked one of their options (Empirical Hypothesis is a discount only with Research Grant). When
 *  each deck counts the version it holds, the printed form takes the decks holding it as printed and the
 *  taboo form those holding the latest list's. */
export function upgradesOfForms(forms: readonly Card[]): Upgrades {
	const options = new Set<number>();
	const versions = new Set<TabooVersion>();
	for (const form of forms) {
		const option = FORM_OPTION.get(form);
		if (option !== undefined) options.add(option);
		else if (!respectingDecks || !hasTabooForm(form.code)) return 'any';
		else versions.add(isTabooForm(form) ? 'taboo' : 'regular');
	}
	return versions.size === 2 ? 'any' : { options, versions };
}

/** The decks either of two counts takes. */
export function eitherUpgrades(a: Upgrades, b: Upgrades): Upgrades {
	if (a === 'any' || b === 'any') return 'any';
	const versions = new Set([...a.versions, ...b.versions]);
	return versions.size === 2 ? 'any' : { options: new Set([...a.options, ...b.options]), versions };
}

/** Only the decks that unlocked one of these options. */
export const unlockedAnyOf = (options: Iterable<number>): Upgrades => ({
	options: new Set(options),
	versions: NO_VERSIONS
});

/** Only the decks holding the card in this version. */
export const heldAs = (version: TabooVersion): Upgrades => ({
	options: NO_OPTIONS,
	versions: new Set([version])
});

/** The decks a count of the card's forms meeting `pred` takes. */
export const upgradesWhere =
	(pred: (form: Card) => boolean) =>
	(card: Card): Upgrades =>
		upgradesOfForms(
			cardForms(card)
				.map((form) => form.card)
				.filter(pred)
		);

/** Whether a deck that customized a card like this, and holds it in `version`, counts for `upgrades`. */
export const takesDeck = (
	options: readonly number[] | undefined,
	version: TabooVersion,
	upgrades: Upgrades
): boolean =>
	upgrades === 'any' ||
	upgrades.versions.has(version) ||
	(options ?? []).some((o) => upgrades.options.has(o));

/** Whether a form of the card meets `pred`. */
export const anyForm =
	(pred: (form: Card) => boolean) =>
	(card: Card): boolean =>
		cardForms(card).some((form) => pred(form.card));

let customizableCards: Card[] | undefined;
let tabooedCards: Card[] | undefined;

/** Whether a query of the filter finds the cards it takes. A query reads a customizable card with every
 *  upgrade at once, a list takes it when one of its forms fits, so the two part when the filter lacks what
 *  only another upgrade gives (Hunter's Armor with Hexdrinker lacks `c-thorns`, the card has it). */
export function saysExactly(filter: (c: Card) => boolean): boolean {
	customizableCards ??= getAllCards().filter((c) => c.customizationOptions);
	tabooedCards ??= getAllCards().filter((c) => hasTabooForm(c.code));
	const forms =
		versionsCounted === 'regular' ? customizableCards : [...customizableCards, ...tabooedCards];
	return forms.every((card) => filter(card) === anyForm(filter)(card));
}

/** The form as a deck may hold it, for a deckbuilding check: at each level it can be, with its own boxes
 *  or more, and beside an upgrade whose trait or tag can be what lets it in. */
export function formInDecks({ card, boxes }: CardForm): Card[] {
	const options = card.customizationOptions;
	if (!options) return [card];
	const builds = [
		{ card, boxes },
		...options
			.filter((o) => o.traits || o.tags)
			.map((o) => ({ card: withOption(card, o), boxes: boxes + o.xp }))
	];
	return builds.flatMap((build) => {
		const min = Math.ceil(build.boxes / 2);
		return Array.from({ length: Math.max(0, MAX_LEVEL - min + 1) }, (_, i) => ({
			...build.card,
			customizationOptions: undefined,
			xp: min + i
		}));
	});
}
