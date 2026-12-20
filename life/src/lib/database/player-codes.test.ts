import { describe, expect, it } from 'vitest';

import {
	addDeck,
	addFreeDecks,
	addOneOffGuest,
	addParticipant,
	addPlayer,
	changePlayerCode,
	checkPlayerCode,
	createCampaign,
	createPlayGroup,
	findRecord,
	pastGuests,
	setSubProfiles
} from './document';
import { collectPlayerCodes } from './player-code';
import { databaseWithPlayer } from './test-database';

const GUEST = 'ABC-2DE-FGH';
const THEIRS = 'XYZ-234-567';

function build() {
	const doc = databaseWithPlayer({ name: 'Anna' });
	const bob = addPlayer(doc, { name: 'Bob' });
	const group = createPlayGroup(doc, {
		name: 'Table',
		memberCodes: [doc.players[0].playerCode, bob.playerCode]
	})!;
	const c = createCampaign(doc, { campaignCode: 'notz', title: 'Night' });
	addParticipant(doc, c.id, { playerCode: bob.playerCode, name: '' });
	addParticipant(doc, c.id, { playerCode: GUEST, name: 'Cass', iconCardCode: '01001' });
	addDeck(doc, c.id, { ownerCode: bob.playerCode, investigator: '01002', versions: [] });
	addDeck(doc, c.id, { ownerCode: GUEST, investigator: '01001', versions: [] });
	addFreeDecks(doc, bob.playerCode, [{ investigator: '01003', versions: [] }]);
	setSubProfiles(doc, doc.players[0].playerCode, [bob.playerCode, group.playerCode]);
	return { doc, bob, group, c };
}

describe('checking a typed player code', () => {
	it('normalizes a valid code no one here has', () => {
		const { doc } = build();
		expect(checkPlayerCode(doc, ' xyz-234-567 ')).toEqual({ ok: true, playerCode: THEIRS });
	});

	it('refuses a malformed code, and the letters O and I codes are never made of', () => {
		for (const raw of ['ABC-DEF', 'ABC-2DE-FG1', 'ABC-2DE-FGO', 'ABC-2DE-FGI'])
			expect(checkPlayerCode(null, raw)).toEqual({ ok: false, reason: 'invalid' });
	});

	it('refuses a code a player, a play group or a guest holds, but not their own', () => {
		const { doc, bob, group } = build();
		expect(checkPlayerCode(doc, bob.playerCode)).toEqual({
			ok: false,
			reason: 'taken',
			holder: { kind: 'player', name: 'Bob' }
		});
		expect(checkPlayerCode(doc, group.playerCode)).toMatchObject({ holder: { kind: 'group' } });
		expect(checkPlayerCode(doc, GUEST)).toMatchObject({ holder: { kind: 'guest', name: 'Cass' } });
		expect(checkPlayerCode(doc, bob.playerCode, bob.playerCode).ok).toBe(true);
	});

	it('counts guests among the codes in use, so a new code never lands on one', () => {
		const { doc } = build();
		expect(collectPlayerCodes(doc).has(GUEST)).toBe(true);
	});
});

describe('adding with a player code', () => {
	it('gives a new player the code they bring', () => {
		const doc = databaseWithPlayer({ name: 'Anna', playerCode: 'xyz-234-567' });
		expect(doc.players[0].playerCode).toBe(THEIRS);
		expect(addPlayer(doc, { name: 'Bob', playerCode: GUEST }).playerCode).toBe(GUEST);
	});

	it('refuses a code someone here already has', () => {
		const { doc, bob } = build();
		expect(() => addPlayer(doc, { name: 'Bobby', playerCode: bob.playerCode })).toThrow();
		expect(() => addPlayer(doc, { name: 'Cass', playerCode: GUEST })).toThrow();
		expect(doc.players).toHaveLength(2);
	});
});

describe('changing a player code', () => {
	it('moves a player and everything of theirs to the new code', () => {
		const { doc, bob, group, c } = build();
		const old = bob.playerCode;
		expect(changePlayerCode(doc, old, 'xyz-234-567')).toBe(true);
		const record = findRecord(doc, c.id)!;
		expect(bob.playerCode).toBe(THEIRS);
		expect(record.participants.map((p) => p.playerCode)).toEqual([THEIRS, GUEST]);
		expect(record.decks.map((d) => d.ownerCode)).toEqual([THEIRS, GUEST]);
		expect(doc.freeDecks.map((d) => d.ownerCode)).toEqual([THEIRS]);
		expect(group.memberCodes).toEqual([doc.players[0].playerCode, THEIRS]);
		expect(doc.players[0].subProfiles).toEqual([group.playerCode, THEIRS]);
		expect(collectPlayerCodes(doc).has(old)).toBe(false);
	});

	it('moves a guest across every record, so they stay one guest', () => {
		const { doc, c } = build();
		const other = createCampaign(doc, { campaignCode: 'dwl', title: 'Dunwich' });
		addParticipant(doc, other.id, { playerCode: GUEST, name: 'Cass', iconCardCode: '01001' });
		expect(changePlayerCode(doc, GUEST, THEIRS)).toBe(true);
		expect(pastGuests(doc).map((g) => [g.playerCode, g.plays])).toEqual([[THEIRS, 2]]);
		expect(findRecord(doc, c.id)!.decks.map((d) => d.ownerCode)).toContain(THEIRS);
	});

	it('changes the owner too', () => {
		const { doc } = build();
		expect(changePlayerCode(doc, doc.players[0].playerCode, THEIRS)).toBe(true);
		expect(doc.players[0].playerCode).toBe(THEIRS);
		expect(doc.playGroups[0].memberCodes[0]).toBe(THEIRS);
	});

	it('refuses a code in use, a malformed code, and a play group, changing nothing', () => {
		const { doc, bob, group, c } = build();
		const once = addOneOffGuest(doc, c.id, { name: 'Dee' })!;
		const before = JSON.stringify(doc);
		expect(changePlayerCode(doc, bob.playerCode, GUEST)).toBe(false);
		expect(changePlayerCode(doc, once.playerCode, bob.playerCode)).toBe(false);
		expect(changePlayerCode(doc, GUEST, doc.players[0].playerCode)).toBe(false);
		expect(changePlayerCode(doc, bob.playerCode, 'nope')).toBe(false);
		expect(changePlayerCode(doc, group.playerCode, THEIRS)).toBe(false);
		expect(changePlayerCode(doc, 'QQQ-QQQ-QQQ', THEIRS)).toBe(false);
		expect(JSON.stringify(doc)).toBe(before);
	});
});
