import { describe, expect, it } from 'vitest';

import {
	addPlayer,
	type CampaignRecord,
	type PastGuest
} from '$lib/database/document';
import {
	changedIn,
	filePlayers,
	importTarget,
	pickForAll,
	pickForOne,
	recordMapping
} from './share-import';
import { databaseWithPlayer } from '$lib/database/test-database';

const rec = (participants: [string, string][], owners: string[]): CampaignRecord =>
	({
		participants: participants.map(([playerCode, name]) => ({
			playerCode,
			name,
			iconCardCode: '01001'
		})),
		decks: owners.map((ownerCode) => ({ ownerCode }))
	}) as unknown as CampaignRecord;

describe('people in the file', () => {
	it('counts each once, with their plays and decks, as in their last record', () => {
		const players = filePlayers([
			rec(
				[
					['AAA-AAA-AAA', 'Ann'],
					['BBB-BBB-BBB', 'Bo']
				],
				['AAA-AAA-AAA', 'BBB-BBB-BBB']
			),
			rec([['AAA-AAA-AAA', 'Anna']], ['AAA-AAA-AAA'])
		]);
		expect(players.map((p) => [p.playerCode, p.name, p.plays, p.decks])).toEqual([
			['AAA-AAA-AAA', 'Anna', 2, 2],
			['BBB-BBB-BBB', 'Bo', 1, 1]
		]);
	});
});

describe('who they become', () => {
	const doc = databaseWithPlayer({ name: 'Dana' });
	const eve = addPlayer(doc, { name: 'Eve' });
	const guests = [{ playerCode: 'GGG-GGG-GGG', name: 'Gil', iconCardCode: '01002' }] as PastGuest[];
	const from = { playerCode: 'XXX-XXX-XXX', name: 'Xan', iconCardCode: '01003' };

	it('a player here, a guest here, or a new guest as the file has them', () => {
		expect(importTarget(doc, guests, from, eve.playerCode)).toMatchObject({
			name: 'Eve',
			kind: 'player',
			sameCode: false
		});
		expect(importTarget(doc, guests, from, 'GGG-GGG-GGG')).toMatchObject({
			name: 'Gil',
			kind: 'guest'
		});
		expect(importTarget(doc, guests, from, from.playerCode)).toMatchObject({
			name: 'Xan',
			kind: 'new',
			sameCode: true
		});
		expect(
			importTarget(doc, guests, { ...from, playerCode: eve.playerCode }, eve.playerCode)
		).toMatchObject({
			name: 'Eve',
			kind: 'player',
			sameCode: true
		});
	});
});

describe('overview and own picks', () => {
	const A = 'AAA-AAA-AAA';
	const B = 'BBB-BBB-BBB';

	it('a record’s own pick wins over the overview and is counted on the overview row', () => {
		const own = pickForOne({ [A]: 'P' }, {}, 'r1', A, 'Q');
		expect(recordMapping({ [A]: 'P' }, own.r1)).toEqual({ [A]: 'Q' });
		expect(changedIn(own, A)).toBe(1);
	});

	it('picking what the overview says is not an own pick', () => {
		const own = pickForOne({ [A]: 'P' }, { r1: { [A]: 'Q' } }, 'r1', A, 'P');
		expect(own).toEqual({});
		expect(pickForOne({}, {}, 'r1', A, A)).toEqual({});
	});

	it('picking in the overview again takes back every record’s own pick of that player', () => {
		const { overview, own } = pickForAll(
			{ [A]: 'P' },
			{ r1: { [A]: 'Q', [B]: 'P' }, r2: { [A]: 'R' } },
			A,
			'S'
		);
		expect(overview).toEqual({ [A]: 'S' });
		expect(own).toEqual({ r1: { [B]: 'P' } });
		expect(changedIn(own, A)).toBe(0);
	});
});
