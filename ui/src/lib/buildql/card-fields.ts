import type { Card } from '@5argon/arkham-kohaku';
import type { BuildQlFieldReader, BuildQlTag } from './evaluate.js';

/**
 * The fields of a player card a query can ask here, read the way arkham.build reads them. The site
 * brings what the card itself doesn't hold: its tags, and which investigators can take it.
 */
export function cardFields(site: {
	tags: (card: Card) => readonly BuildQlTag[];
	/** Whether the investigator of this code can take the card. */
	access: (card: Card, investigator: string) => boolean;
}): Record<string, BuildQlFieldReader<Card>> {
	const strings = (
		values: (c: Card) => (string | null | undefined)[]
	): BuildQlFieldReader<Card> => ({
		kind: 'string',
		values: (c) => values(c).filter((v): v is string => !!v)
	});
	const text = (value: (c: Card) => string | undefined): BuildQlFieldReader<Card> => ({
		kind: 'text',
		values: (c) => [value(c) ?? '']
	});
	const number = (value: (c: Card) => number | null | undefined): BuildQlFieldReader<Card> => ({
		kind: 'number',
		value
	});
	const flag = (value: (c: Card) => boolean | undefined): BuildQlFieldReader<Card> => ({
		kind: 'boolean',
		value
	});
	return {
		card_tag: { kind: 'tag', tags: site.tags },
		investigator_access: { kind: 'access', allows: site.access },
		id: strings((c) => [c.code]),
		name: strings((c) => [c.name]),
		subname: strings((c) => [c.subname]),
		text: text((c) => c.text),
		flavor: text((c) => c.flavor),
		type: strings((c) => [c.cardType]),
		subtype: strings((c) => [c.subtypeCode]),
		trait: strings((c) => c.traits ?? []),
		faction: strings((c) => {
			const classes = [c.cardClass?.class1, c.cardClass?.class2, c.cardClass?.class3];
			return classes.some(Boolean) ? classes : ['neutral'];
		}),
		slot: strings((c) => c.slots ?? []),
		illustrator: strings((c) => [c.illustrator]),
		level: number((c) => c.xp),
		cost: number((c) => (typeof c.cost === 'number' ? c.cost : null)),
		health: number((c) => c.health),
		sanity: number((c) => c.sanity),
		willpower: number((c) => c.skillWillpower ?? 0),
		intellect: number((c) => c.skillIntellect ?? 0),
		combat: number((c) => c.skillCombat ?? 0),
		agility: number((c) => c.skillAgility ?? 0),
		wild: number((c) => c.skillWild ?? 0),
		deck_limit: number((c) => c.deckLimit),
		quantity: number((c) => c.quantity),
		permanent: flag((c) => c.permanent),
		exceptional: flag((c) => c.exceptional),
		myriad: flag((c) => c.myriad),
		exile: flag((c) => c.exile),
		unique: flag((c) => c.unique),
		customizable: flag((c) => c.customizationOptions !== undefined),
		multiclass: flag((c) => c.cardClass?.class2 !== undefined),
		bonded: flag((c) => c.bondedToCardName !== undefined),
		specialist: flag((c) => (c.restrictions?.trait?.length ?? 0) > 0)
	};
}
