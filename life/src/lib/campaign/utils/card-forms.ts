/** What a customizable card can become. Its upgrades are part of the card, so a list of cards has it when
 *  any of them fits; what an investigator can take is judged with the level its boxes make the card. */
import type { Card, CustomizationOption } from '@5argon/arkham-kohaku';
import { narrowTags } from './card-tags';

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

const FORMS = new WeakMap<Card, readonly CardForm[]>();

/** The forms of a card, the printed one first. */
export function cardForms(card: Card): readonly CardForm[] {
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
			forms.push({ card: form, boxes: option.xp });
		});
	} else {
		forms.push({ card, boxes: 0 });
	}
	FORMS.set(card, forms);
	return forms;
}

/** Whether a form of the card meets `pred`. */
export const anyForm =
	(pred: (form: Card) => boolean) =>
	(card: Card): boolean =>
		cardForms(card).some((form) => pred(form.card));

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
