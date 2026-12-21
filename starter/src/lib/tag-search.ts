import {
	card as cardUtil,
	CardType,
	type Card,
	type CustomizationOption
} from '@5argon/arkham-kohaku';
import type { CardTagChipArg } from '@5argon/arkham-life-ui';
import { COMPOUND_PREFIX } from '@5argon/arkham-tags';
import {
	cardFields,
	compileBuildQl,
	fieldName,
	readParameter,
	tokenizeBuildQl,
	type BuildQlError,
	type BuildQlToken
} from '@5argon/arkham-life-ui/buildql';
import { cardByCode, countedCards, tagRepo, tagsInDeck, tagsOn } from '$lib/tag-cards';

/**
 * Runs the Tag Explorer's searches: a query in the language of arkham.build that also asks the tags, with
 * `card_tag` (`ct`). arkham.build doesn't know that field, so nobody is shown such a query or asked to
 * write one. The search tab writes its own (`tag-conditions.ts`), and arkham.life's widgets link theirs.
 */

/** A `card_tag` value read for a chip: the tag, and the parameters it asks, with `≠`, `≥`
 *  and the like on those not asked to be equal. */
export function readCardTag(value: string): {
	id: string;
	compound: boolean;
	parameters: CardTagChipArg[];
} {
	const [, id = '', inBraces = ''] = /^([^{]*)(?:\{(.*)\})?$/.exec(value.trim()) ?? [];
	const signs = { '=': '', '!': '≠ ', '>=': '≥ ', '<=': '≤ ', '>': '> ', '<': '< ' };
	const parameters = inBraces
		.split(',')
		.map(readParameter)
		.filter((d) => d.key)
		.map((d) => ({ key: d.key, value: `${signs[d.comparison]}${d.value}` }));
	return { id, compound: id.startsWith(COMPOUND_PREFIX), parameters };
}

/** The card text from the tags, which the bundled card data leaves out. Deckbuilding reads it for
 *  "Uses (X charges)". */
const textByCode = new Map(tagRepo.cards.map((h) => [h.code, h.text]));

/** A customizable card's level is at most this, however many boxes. */
const MAX_LEVEL = 5;

/** The card with what a customization option adds to it. */
const withOption = (card: Card, { traits, tags }: CustomizationOption): Card => ({
	...card,
	traits: traits ? [...new Set([...(card.traits ?? []), ...traits])] : card.traits,
	tags: tags ? [...new Set([...(card.tags ?? []), ...tags])] : card.tags
});

/** A card as a deck may hold it. A customizable card is printed or has an upgrade that adds traits or
 *  tags, at each level its boxes allow, the way arkham.life judges what an investigator can take. */
function deckForms(card: Card): Card[] {
	const options = card.customizationOptions;
	if (!options) return [card];
	const builds = [
		{ card, boxes: 0 },
		...options
			.filter((o) => o.traits || o.tags)
			.map((o) => ({ card: withOption(card, o), boxes: o.xp }))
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

function canTake(c: Card, code: string): boolean {
	const investigator = cardByCode(code);
	if (investigator?.cardType !== CardType.Investigator) return false;
	const card = { ...c, text: textByCode.get(c.code) ?? c.text };
	return deckForms(card).some((form) => cardUtil.canUseWithMetaExpansion(investigator, {}, form));
}

const fields = cardFields({ tags: tagsOn, access: canTake });
/** As arkham.life asks: a card has the tags of the cards bonded to it too. */
const deckFields = cardFields({ tags: tagsInDeck, access: canTake });

function search(query: string, with_: typeof fields): { cards: Card[] } | { error: BuildQlError } {
	const compiled = compileBuildQl(query, with_);
	if ('error' in compiled) return compiled;
	return { cards: countedCards().filter(compiled.test) };
}

/** The cards a query finds, each by its own tags. */
export const searchCards = (query: string) => search(query, fields);

/** The cards a query linked from an arkham.life widget finds, as the widget counted them. */
export const searchAsLinked = (query: string) => search(query, deckFields);

/** A tag a query asks, as written (`chaos-bag-add-curse{value:2}`), and whether it wants the cards
 *  without it. */
export interface AskedTag {
	value: string;
	without: boolean;
}

/** A `card_tag` comparison in a query, by token index. */
interface TagComparison {
	start: number;
	end: number;
	/** The quoted values. */
	values: number[];
	negated: boolean;
}

const unquote = (text: string): string => text.slice(1, -1).replace(/\\(.)/g, '$1');

/** The token after `i` that isn't a space, by index, or -1. */
function nextAt(tokens: BuildQlToken[], i: number): number {
	for (let j = i + 1; j < tokens.length; j++) if (tokens[j].kind !== 'space') return j;
	return -1;
}

function tagComparisons(tokens: BuildQlToken[]): TagComparison[] {
	const found: TagComparison[] = [];
	tokens.forEach((token, start) => {
		if (token.kind !== 'field' || fieldName(token.text) !== 'card_tag') return;
		const op = nextAt(tokens, start);
		if (op < 0 || tokens[op].kind !== 'operator') return;
		const first = nextAt(tokens, op);
		if (first < 0) return;
		if (tokens[first].kind === 'string') {
			found.push({
				start,
				end: first,
				values: [first],
				negated: tokens[op].text.startsWith('!')
			});
			return;
		}
		if (tokens[first].text !== '[') return;
		const values: number[] = [];
		let end = first;
		while (end + 1 < tokens.length && tokens[end].text !== ']') {
			end++;
			if (tokens[end].kind === 'string') values.push(end);
		}
		found.push({ start, end, values, negated: tokens[op].text.startsWith('!') });
	});
	return found;
}

/** The tags a query asks, each once. */
export function askedTags(query: string): AskedTag[] {
	const tokens = tokenizeBuildQl(query);
	const asked: AskedTag[] = [];
	for (const comparison of tagComparisons(tokens)) {
		for (const i of comparison.values) {
			const value = unquote(tokens[i].text);
			if (!asked.some((a) => a.value === value && a.without === comparison.negated)) {
				asked.push({ value, without: comparison.negated });
			}
		}
	}
	return asked;
}
