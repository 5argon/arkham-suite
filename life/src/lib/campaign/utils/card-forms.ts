/** What a customizable card can become. Its upgrades are part of the card, so a list of cards has it when
 *  any of them fits; what an investigator can take is judged with the level its boxes make the card. */
import type { Card, CustomizationOption } from '@5argon/arkham-kohaku';
import { hasTabooBox, narrowTags, tabooTags } from './card-tags';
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

/** Whether a card is its latest taboo list's text too, by the profile's `taboo` setting. */
let tabooCounted = false;

/** Count every card as its latest taboo list's text too, or not: the profile on the page's setting.
 *  The forms are kept apart for each, so switching gives no stale ones. */
export function countTaboo(on: boolean): void {
	tabooCounted = on;
}

/** Whether cards are counted as their latest taboo list's text too. */
export const tabooIsCounted = (): boolean => tabooCounted;

const FORMS_PRINTED = new WeakMap<Card, readonly CardForm[]>();
const FORMS_WITH_TABOO = new WeakMap<Card, readonly CardForm[]>();
/** The customization option an upgraded form has. */
const FORM_OPTION = new WeakMap<Card, number>();

/** The forms of a card, the printed one first. */
export function cardForms(card: Card): readonly CardForm[] {
	const FORMS = tabooCounted ? FORMS_WITH_TABOO : FORMS_PRINTED;
	const known = FORMS.get(card);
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
	// The card under the latest taboo list, the whole box: every deck counts it, as the printed one.
	if (tabooCounted && hasTabooBox(card.code)) {
		const tabooed = { ...card };
		tabooTags(tabooed);
		forms.push({ card: tabooed, boxes: 0 });
	}
	FORMS.set(card, forms);
	return forms;
}

/** Which decks a count of a card takes: every deck that ran it, or only those that unlocked one of
 *  these customization options. */
export type Upgrades = 'any' | ReadonlySet<number>;

/** The decks a count of these forms of a card takes: every deck when one is the printed card, else those
 *  that unlocked one of their options (Empirical Hypothesis is a discount only with Research Grant). */
export function upgradesOfForms(forms: readonly Card[]): Upgrades {
	const options = new Set<number>();
	for (const form of forms) {
		const option = FORM_OPTION.get(form);
		if (option === undefined) return 'any';
		options.add(option);
	}
	return options;
}

/** The decks a count of the card's forms meeting `pred` takes. */
export const upgradesWhere =
	(pred: (form: Card) => boolean) =>
	(card: Card): Upgrades =>
		upgradesOfForms(
			cardForms(card)
				.map((form) => form.card)
				.filter(pred)
		);

/** Whether a deck that customized a card like this counts for `upgrades`. */
export const unlockedOne = (options: readonly number[] | undefined, upgrades: Upgrades): boolean =>
	upgrades === 'any' || (options ?? []).some((o) => upgrades.has(o));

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
	tabooedCards ??= getAllCards().filter((c) => hasTabooBox(c.code));
	const forms = tabooCounted ? [...customizableCards, ...tabooedCards] : customizableCards;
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
