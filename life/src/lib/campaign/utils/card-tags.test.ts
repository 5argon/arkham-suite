import { describe, expect, it } from 'vitest';
import { BasicAction, type Card } from '@5argon/arkham-kohaku';
import { canonPlayerCards } from '$lib/campaign/decks/card-identity';
import { INVESTIGATOR_RENDERERS } from '$lib/components/profile/_framework/investigator-renderers';
import { SHARED_RENDERERS } from '$lib/components/profile/_framework/shared-renderers';
import {
	eventWithAction,
	hasAction,
	healsDamage,
	healsHorror,
	isFastEvent,
	isResourceTalent,
	isTarot
} from './card-filters';
import { askedTags, hasTag, isKnownTag, isTagged } from './card-tags';

describe('card tags', () => {
	it('every tag a widget asks for is one some card has', () => {
		// Loading the renderers made their filters.
		expect(Object.keys(SHARED_RENDERERS).length).toBeGreaterThan(0);
		expect(Object.keys(INVESTIGATOR_RENDERERS).length).toBeGreaterThan(0);
		expect(askedTags.size).toBeGreaterThan(20);
		expect([...askedTags].filter((id) => !isKnownTag(id))).toEqual([]);
	});

	it('covers every player card', () => {
		expect(
			canonPlayerCards()
				.filter((c) => !isTagged(c))
				.map((c) => c.name)
		).toEqual([]);
	});

	it('needs nothing of the card text', () => {
		const filters = [
			hasAction(BasicAction.Fight),
			eventWithAction(BasicAction.Evade),
			hasTag(...askedTags),
			healsDamage,
			healsHorror,
			isFastEvent,
			isResourceTalent,
			isTarot
		];
		for (const c of canonPlayerCards()) {
			const stripped: Card = {
				...c,
				text: undefined,
				tags: undefined,
				fast: undefined,
				researched: undefined
			};
			for (const has of filters) expect(has(stripped), c.name).toBe(has(c));
		}
	});
});
