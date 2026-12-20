import { describe, expect, it } from 'vitest';

import { GUESTS, deckCounts, deckListData, decksOf, type DeckListParams } from './deck-list';
import {
	addDeck,
	addFreeDecks,
	addPlayer,
	createCampaign,
	createStandalone,
	updateRecordGeneral,
	type DeckVersion
} from './document';
import { databaseWithPlayer } from './test-database';

/** Deck versions, oldest first, each `[name, slots, xp_spent]`. */
function chain(...versions: [string, Record<string, number>, number?][]): DeckVersion[] {
	return versions.map(([name, slots, xp], i) => ({
		sequenceIndex: i,
		ahdbJson: JSON.stringify({ id: `${name}-${i}`, name, slots, xp_spent: xp ?? null })
	}));
}

const params = (p: Partial<DeckListParams> = {}): DeckListParams => ({
	page: 1,
	pageSize: 20,
	name: '',
	sort: 'date',
	...p
});

/**
 * Anna owns: a Roland deck in campaign "Zealot run" (finished 2024), a draft campaign's Daisy
 * deck, a standalone Agnes deck, a free Skids deck (2023) and a free Wendy entry without a deck.
 * Bob owns one deck in the campaign.
 */
function build() {
	const doc = databaseWithPlayer({ name: 'Anna' });
	const bob = addPlayer(doc, { name: 'Bob' });
	const a = doc.players[0].playerCode;
	const c = createCampaign(doc, { campaignCode: 'notz', title: 'Zealot run' });
	updateRecordGeneral(doc, c.id, { finishDate: Date.UTC(2024, 0, 1) });
	addDeck(doc, c.id, {
		ownerCode: a,
		investigator: '01001',
		versions: chain(['Roland', { '01021': 2 }], ['Roland', { '01021': 2, '01022': 1 }, 3])
	});
	addDeck(doc, c.id, { ownerCode: bob.playerCode, investigator: '01002', versions: [] });
	const draft = createCampaign(doc, { campaignCode: 'dwl', title: 'Draft' });
	updateRecordGeneral(doc, draft.id, { draft: true, finishDate: Date.UTC(2022, 0, 1) });
	addDeck(doc, draft.id, {
		ownerCode: a,
		investigator: '01002',
		versions: chain(['Daisy', { '01030': 1 }])
	});
	const sa = createStandalone(doc, {
		source: 'pack',
		campaignCode: 'side',
		scenario: 'curse_of_the_rougarou',
		title: 'Rougarou'
	});
	updateRecordGeneral(doc, sa.id, { finishDate: Date.UTC(2021, 0, 1) });
	addDeck(doc, sa.id, {
		ownerCode: a,
		investigator: '01004',
		versions: chain(['Agnes', { '01060': 2 }])
	});
	addFreeDecks(doc, a, [
		{
			investigator: '01003',
			versions: chain(['Skids', { '01039': 1 }]),
			date: Date.UTC(2023, 0, 1)
		},
		{ investigator: '01005', versions: [] }
	]);
	return { doc, a, b: bob.playerCode };
}

const names = (items: { name: string }[]) => items.map((d) => d.name);

describe('decksOf', () => {
	it('lists every deck the player owns, wherever it was recorded', () => {
		const { doc, a, b } = build();
		const decks = decksOf(doc, a);
		expect(decks.map((d) => d.source)).toEqual([
			'campaign',
			'campaign',
			'standalone',
			'detached',
			'detached'
		]);
		expect(decks[0]).toMatchObject({
			name: 'Roland',
			upgrades: 1,
			xp: 3,
			investigatorCode: '01001',
			cls: 'guardian',
			record: { title: 'Zealot run', campaignCode: 'notz', draft: false }
		});
		expect(decks[1].record?.draft).toBe(true);
		expect(decks[3]).toMatchObject({ record: null, date: Date.UTC(2023, 0, 1) });
		expect(decks[4]).toMatchObject({ name: '', upgrades: 0, xp: 0, date: null });
		expect(decksOf(doc, b)).toHaveLength(1);
	});

	it('counts each roster member’s decks, in all and of each kind, then no player’s', () => {
		const { doc, a, b } = build();
		expect(deckCounts(doc)).toEqual([
			{ playerCode: a, decks: 5, archive: 3, detached: 1, investigator: 1 },
			// B's one deck is a campaign's, recorded without its list: tied to the campaign.
			{ playerCode: b, decks: 1, archive: 1, detached: 0, investigator: 0 },
			{ playerCode: null, decks: 0, archive: 0, detached: 0, investigator: 0 },
			{ playerCode: GUESTS, decks: 0, archive: 0, detached: 0, investigator: 0 }
		]);
	});
});

describe('deckListData', () => {
	it('sorts newest first, undated last', () => {
		const { doc, a } = build();
		expect(names(deckListData(doc, a, params()).items)).toEqual([
			'Roland',
			'Skids',
			'Daisy',
			'Agnes',
			''
		]);
	});

	it('sorts by XP, then upgrades, then name (an unnamed entry goes by its investigator)', () => {
		const { doc, a } = build();
		expect(names(deckListData(doc, a, params({ sort: 'xp' })).items)[0]).toBe('Roland');
		expect(names(deckListData(doc, a, params({ sort: 'name' })).items)).toEqual([
			'Agnes',
			'Daisy',
			'Roland',
			'Skids',
			'' // Wendy Adams
		]);
	});

	it('filters by a card any version ran', () => {
		const { doc, a } = build();
		// 01022 only joins in Roland's upgrade.
		expect(names(deckListData(doc, a, params({ cards: ['01022'] })).items)).toEqual(['Roland']);
		expect(names(deckListData(doc, a, params({ cards: ['01022', '01039'] })).items)).toEqual([
			'Roland',
			'Skids'
		]);
	});

	it('filters by source, kind, investigator and campaign', () => {
		const { doc, a } = build();
		const only = (p: Partial<DeckListParams>) => names(deckListData(doc, a, params(p)).items);
		expect(only({ sources: ['detached'] })).toEqual(['Skids', '']);
		expect(only({ kind: 'investigator' })).toEqual(['']);
		expect(only({ kind: 'detached' })).toEqual(['Skids']);
		expect(only({ kind: 'archive' })).not.toContain('Skids');
		expect(only({ kind: 'archive' })).not.toContain('');
		expect(only({ investigators: ['01004'] })).toEqual(['Agnes']);
		expect(only({ campaigns: ['notz'] })).toEqual(['Roland']);
		expect(only({ classes: ['seeker'] })).toEqual(['Daisy']);
	});

	it('searches the deck name, the investigator and the campaign title', () => {
		const { doc, a } = build();
		const search = (name: string) => names(deckListData(doc, a, params({ name })).items);
		expect(search('zealot')).toEqual(['Roland']);
		expect(search('wendy')).toEqual(['']);
		expect(search('SKI')).toEqual(['Skids']);
	});

	it('offers only the values some deck has, and counts before and after filtering', () => {
		const { doc, a } = build();
		const data = deckListData(doc, a, params({ sources: ['detached'] }));
		expect(data).toMatchObject({ totalCount: 2, allCount: 5 });
		expect(data.options.sources).toEqual(['campaign', 'standalone', 'detached']);
		expect(data.options.campaigns.map((c) => c.code).sort()).toEqual(['dwl', 'notz']);
		expect(data.options.investigators).toHaveLength(5);
	});

	it('filters by the Draft Mode of the campaign or standalone, which a detached deck has none of', () => {
		const { doc, a, b } = build();
		const only = (p: Partial<DeckListParams>) => names(deckListData(doc, a, params(p)).items);
		expect(only({ draftModes: ['on'] })).toEqual(['Daisy']);
		expect(only({ draftModes: ['off'] })).toEqual(['Roland', 'Agnes']);
		expect(only({ draftModes: ['on', 'off'] })).toEqual(['Roland', 'Daisy', 'Agnes']);
		expect(deckListData(doc, a, params()).options.draftModes).toEqual(['on', 'off']);
		// Bob's one deck is of a finished campaign, so there is nothing to choose between.
		expect(deckListData(doc, b, params()).options.draftModes).toEqual(['off']);
	});
});
