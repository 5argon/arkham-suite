import { describe, expect, it } from 'vitest';
import { linkedAhdbDeckToDeck } from '@5argon/arkham-kohaku';
import { parseDeckJson } from '@5argon/arkham-life-ui';
import { createCardResolver } from '$lib/card-data';
import { importedVersions } from './deck-records';

/** The shape of arkham.build's Export JSON of an upgraded deck: its links are already empty. */
const exported = {
	date_creation: '2026-12-03T16:43:54+00:00',
	date_update: '2026-12-03T16:43:54+00:00',
	description_md: '',
	exile_string: null,
	ignoreDeckLimitSlots: null,
	id: 6488483,
	investigator_code: '60301',
	investigator_name: 'Winifred Habbamock',
	meta: '',
	name: 'Chuck Fergus Deck',
	next_deck: null,
	previous_deck: null,
	problem: null,
	sideSlots: { '60323': 2 },
	slots: { '60302': 1, '60303': 1, '01093': 1, '06026': 3 },
	taboo_id: 10,
	tags: 'rogue',
	user_id: 1,
	version: '0.1',
	xp_adjustment: null,
	xp_spent: null,
	xp: 7
};

describe('deck JSON files', () => {
	it('reads an arkham.build export as one lone deck', () => {
		const [linked, ...rest] = parseDeckJson(JSON.stringify(exported));
		expect(rest).toHaveLength(0);
		const deck = linkedAhdbDeckToDeck(linked, createCardResolver(), []);
		expect(deck.name).toBe('Chuck Fergus Deck');
		expect(deck.xp).toBe(7);
		const { versions, chain } = importedVersions(deck, false);
		expect(chain).toHaveLength(1);
		expect(versions).toHaveLength(1);
	});

	it("drops ArkhamDB's links to versions the file doesn't have", () => {
		const fromArkhamDb = { ...exported, previous_deck: 6473603 };
		const [linked] = parseDeckJson(JSON.stringify(fromArkhamDb));
		expect(linked.deck.previous_deck).toBeNull();
		expect(() => linkedAhdbDeckToDeck(linked, createCardResolver(), [])).not.toThrow();
	});

	it('reads an array of decks', () => {
		const two = [exported, { ...exported, id: 6488484, name: 'Second' }];
		expect(parseDeckJson(JSON.stringify(two)).map((l) => l.deck.name)).toEqual([
			'Chuck Fergus Deck',
			'Second'
		]);
	});

	it('fills what a minimal deck leaves out', () => {
		const [linked] = parseDeckJson(
			JSON.stringify({ id: 'abc', investigator_code: '01001', slots: { '01006': 1 } })
		);
		expect(linked.deck.sideSlots).toEqual({});
		expect(linked.deck.tags).toBe('');
		expect(() => linkedAhdbDeckToDeck(linked, createCardResolver(), [])).not.toThrow();
	});

	it.each([
		['not JSON', 'nope'],
		['an empty array', '[]'],
		['no investigator', JSON.stringify({ id: 1, slots: {} })],
		['no card list', JSON.stringify({ id: 1, investigator_code: '01001' })],
		['an arkham.build data export', JSON.stringify({ data: { decks: {} } })]
	])('refuses %s', (_, text) => {
		expect(() => parseDeckJson(text)).toThrow();
	});
});
