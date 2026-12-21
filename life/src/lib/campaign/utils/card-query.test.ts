import { describe, expect, it } from 'vitest';
import {
	asksCardTags,
	cardFields,
	compileBuildQl,
	fieldsOf,
	tokenizeBuildQl,
	type BuildQlTag
} from '@5argon/arkham-life-ui/buildql';
import { card as cardUtils, CardType, Slot, type Card } from '@5argon/arkham-kohaku';
import { cardByCode } from '$lib/card-data';
import { canonPlayerCards } from '$lib/campaign/decks/card-identity';
import cardTags from '$lib/data/card-tags.json';
import cardTagParameters from '$lib/data/card-tag-parameters.json';
import { DEFAULT_PROFILE_SETTINGS } from '$lib/campaign/profile/profile-settings';
import { WIDGET_CATALOGUE } from '$lib/campaign/profile/profile-widgets';
import { buildSubjectPayload } from '$lib/database/profile-local';
import { ACCOUNT_SUBJECT } from '$lib/database/profile-cache';
import { WIDGET_RENDERERS } from '$lib/components/profile/_framework/widget-renderers';
import type { RenderContext } from '$lib/components/profile/_framework/widget-renderer';
import {
	allOf,
	allQueries,
	anyOf,
	noneOf,
	oneOf,
	searchQueryOf,
	type CardFilter
} from './card-query';
import * as filters from './card-filters';
import { hasTag, hasTagWhere, lacksTag, lacksTagWhere } from './card-tags';
import { databaseWithPlayer } from '$lib/database/test-database';

const { hasTrait, levelBetween, typeWithTrait } = filters;

const TAG_IDS = (cardTags as { cards: Record<string, string[]> }).cards;
const PARAMETERS = cardTagParameters as unknown as Record<string, BuildQlTag[]>;

/** The fields as life reads them: a card's tags with their parameters, and the ids that have none. */
const fields = cardFields({
	// A card has the tags of the cards bonded to it too, but `keyword-bonded`.
	tags: (c) =>
		[c.code, ...(c.bondedCardsCardCodes ?? [])].flatMap((code) => {
			const own = PARAMETERS[code] ?? [];
			const bare = (TAG_IDS[code] ?? []).filter((id) => !own.some((t) => t.type === id));
			const all = [...own, ...bare.map((type) => ({ type }))];
			return code === c.code ? all : all.filter((t) => t.type !== 'keyword-bonded');
		}),
	access: (c, code) => {
		const investigator = cardByCode(code);
		return !!investigator && cardUtils.canUseWithMetaExpansion(investigator, {}, c);
	}
});

/** The player cards a query finds against those the filter does, by name, where they differ. A
 *  customizable card is read whole, as the query reads it. */
function disagreement(filter: CardFilter): string[] {
	const compiled = compileBuildQl(filter.query!, fields);
	if ('error' in compiled) return [JSON.stringify(compiled.error)];
	return canonPlayerCards()
		.filter((c: Card) => compiled.test(c) !== filter(c))
		.map((c) => `${c.name} (${c.code}): query ${compiled.test(c)}, filter ${filter(c)}`);
}

describe('card queries', () => {
	it('say lists and joins the way BuildQL reads them', () => {
		expect(oneOf('tr', ['Tactic'])).toBe('tr == "tactic"');
		expect(oneOf('tr', ['spell', 'insight'])).toBe('tr ?? ["spell", "insight"]');
		expect(noneOf('cls', ['guardian', 'neutral'])).toBe('cls !?? ["guardian", "neutral"]');
		expect(allQueries('a = 1 | b = 2', 'c = 3')).toBe('(a = 1 | b = 2) & c = 3');
		expect(searchQueryOf({ scope: 'ia = "02002"', query: 'ct == "a" | ct == "b"' })).toBe(
			'ia = "02002" & lvl >= 0 & (ct == "a" | ct == "b")'
		);
		expect(allQueries('a = 1', undefined)).toBeUndefined();
		expect(typeWithTrait(CardType.Event, 'tactic').buildQl).toBe('t == "event" & tr == "tactic"');
		expect(levelBetween(1, 2).buildQl).toBe('lvl >= 1 & lvl <= 2');
		// One filter BuildQL can't say leaves the whole without a query.
		expect(allOf(hasTrait('ally'), () => true).buildQl).toBeUndefined();
		expect(anyOf(hasTag('c-draw'), allOf(hasTrait('ally'), hasTrait('tome'))).buildQl).toBe(
			'ct == "c-draw" | (tr == "ally" & tr == "tome")'
		);
		expect(
			hasTagWhere('clue-place-your-location', { value: 1, fromBank: { not: true } }).buildQl
		).toBe('ct == "clue-place-your-location{value:1,fromBank:!true}"');
		expect(lacksTag('c-seal', 'c-bless').buildQl).toBe('ct !?? ["c-seal", "c-bless"]');
		expect(filters.addsTwoCurses.buildQl).toBe(
			'ct ?? ["chaos-bag-add-curse{value:2}", "chaos-bag-add-curse{comparison:max,value:>=2}", "chaos-bag-add-curse{comparison:max,value:dynamic}"]'
		);
	});

	it('say nothing where a customizable card in a query parts from its forms in a list', () => {
		// Hunter's Armor has `c-thorns` by Armor of Thorns: a query never finds it lacking that, a list of
		// cards takes it with Hexdrinker.
		expect(lacksTag('c-thorns').query).toBe('ct !== "c-thorns"');
		expect(lacksTag('c-thorns').buildQl).toBeUndefined();
		// Hunter's Armor and Runic Axe are Relics only by an upgrade, which a query doesn't know.
		expect(filters.typeWithTrait(CardType.Asset, 'relic').buildQl).toBeUndefined();
		expect(hasTag('c-thorns').buildQl).toBe('ct == "c-thorns"');
	});

	it('find the same cards as their filters', () => {
		const said = Object.entries(filters).filter(
			(entry): entry is [string, CardFilter] =>
				typeof entry[1] === 'function' && 'query' in entry[1] && !!entry[1].query
		);
		const made: [string, CardFilter][] = [
			['hasTrait', hasTrait('spell', 'tome')],
			['hasSlot', filters.hasSlot(Slot.Hand, Slot.HandX2)],
			['levelBetween', levelBetween(1, 2)],
			['costsBetween', filters.costsBetween(2, Infinity)],
			['typeWithTrait', typeWithTrait(CardType.Event, 'tactic')],
			['lacksTag', lacksTag('c-draw', 'c-seal')],
			['hasTagWhere', hasTagWhere('chaos-bag-add-curse', { value: { not: 2 } })],
			['hasTagWhere atLeast', hasTagWhere('chaos-bag-add-curse', { value: { atLeast: 3 } })],
			['lacksTagWhere', lacksTagWhere('uses-replenish', { conditional: false })],
			['hasTagWhere several', hasTagWhere('chaos-reveal-token', { token: 'skull' })],
			['lacksTagWhere several', lacksTagWhere('chaos-reveal-token', { token: 'skull' })]
		];
		// A text search only roughly follows the tags of the bold actions and Fast.
		const exact = [...said, ...made].filter(
			([, f]) => !fieldsOf(tokenizeBuildQl(f.query!)).some((field) => field.alias === 'text')
		);
		expect(exact.map(([name]) => name)).toContain('isBigSpending');
		expect(exact.map(([name]) => name)).toContain('isInvestigationSucceedBy');
		expect(exact.map(([name]) => name)).toContain('isValueAlly');
		for (const [name, filter] of exact) expect(disagreement(filter), name).toEqual([]);
	});

	it('of every widget use fields BuildQL has', () => {
		const doc = databaseWithPlayer({ name: 'x' });
		const payload = buildSubjectPayload(doc, ACCOUNT_SUBJECT);
		const searched: string[] = [];
		const tagSearched: string[] = [];
		for (const def of WIDGET_CATALOGUE) {
			const search = WIDGET_RENDERERS[def.id]?.search;
			if (!search) continue;
			const c = {
				payload,
				def,
				slot: { id: def.id },
				family: null,
				classFilter: def.investigators ? null : 'guardian',
				stat: null,
				investigator: def.investigators?.[0] ?? null,
				ctx: DEFAULT_PROFILE_SETTINGS,
				blob: null,
				slice: (x: unknown) => x,
				pick: () => null
			} as unknown as RenderContext;
			const s = search(c);
			if (!s) continue;
			const tokens = tokenizeBuildQl([s.scope, s.query].filter(Boolean).join(' & '));
			expect(
				tokens.filter((t) => t.kind === 'other').map((t) => t.text),
				def.id
			).toEqual([]);
			expect(fieldsOf(tokens).length, def.id).toBeGreaterThan(0);
			const query = searchQueryOf(s);
			const compiled = compileBuildQl(query, fields);
			if ('error' in compiled) throw new Error(`${def.id}: ${JSON.stringify(compiled.error)}`);
			// Nothing it finds is out of its scope.
			if (s.scope) {
				const scope = compileBuildQl(s.scope, fields);
				if ('error' in scope) throw new Error(`${def.id}: ${JSON.stringify(scope.error)}`);
				const outside = canonPlayerCards().filter(
					(card) => compiled.test(card) && !scope.test(card)
				);
				expect(
					outside.map((card) => card.name),
					def.id
				).toEqual([]);
			}
			if (asksCardTags(query)) tagSearched.push(def.id);
			searched.push(def.id);
		}
		expect(searched).toContain('regularTactic');
		expect(searched).toContain('weaponAssets');
		expect(searched).toContain('evadeActionUsage');
		expect(searched).toContain('fightEvents');
		expect(searched).toContain('agnesSpellEvents');
		expect(searched).toContain('playerCardUsage');
		expect(searched).toContain('secondaryClassUsage');
		expect(searched).toContain('rolandInsightEvents');
		expect(searched).toContain('fastEvents');
		// Tags go to arkham-starter.com's tag search; the bold actions to arkham.build's text search.
		expect(tagSearched).toContain('harveyDraws');
		expect(tagSearched).toContain('evadePayoffUsage');
		expect(tagSearched).toContain('evadePayoffCards');
		expect(tagSearched).toContain('rexClueDropping');
		expect(tagSearched).toContain('rexTwoCurses');
		expect(tagSearched).toContain('bigSpendingUsage');
		expect(tagSearched).toContain('dianaCancel');
		expect(tagSearched).toContain('healingCards');
		// A bold Evade, or taking an evade action without one, which only the tags say.
		expect(tagSearched).toContain('evadeActionUsage');
		// Arithmetic, which arkham.build reads the same way.
		expect(searched).toContain('leoValueAllies');
		expect(tagSearched).not.toContain('leoValueAllies');
		expect(tagSearched).not.toContain('fastEvents');
	});
});
