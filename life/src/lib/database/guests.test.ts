import { describe, expect, it } from 'vitest';

import {
	addDeck,
	addOneOffGuest,
	addParticipant,
	addPlayer,
	createCampaign,
	createEmptyDatabase,
	createPlayGroup,
	createStandalone,
	findRecord,
	pastGuests,
	promoteGuest,
	removePlayer,
	resolveParticipant,
	setSubProfiles,
	updateRecordGeneral
} from './document';

function build() {
	const doc = createEmptyDatabase({ name: 'Anna' });
	const bob = addPlayer(doc, { name: 'Bob' });
	const early = createCampaign(doc, { campaignCode: 'notz', title: 'Early' });
	updateRecordGeneral(doc, early.id, { finishDate: Date.UTC(2023, 0, 1) });
	const late = createStandalone(doc, {
		source: 'pack',
		campaignCode: 'side',
		scenario: 'curse_of_the_rougarou',
		title: 'Late'
	});
	updateRecordGeneral(doc, late.id, { finishDate: Date.UTC(2024, 0, 1) });
	return { doc, bob, early, late };
}

describe('past guests', () => {
	it('lists each guest once, as in their latest record, most recently played first', () => {
		const { doc, bob, early, late } = build();
		addParticipant(doc, early.id, { uid: bob.uid, name: '' });
		addParticipant(doc, early.id, { uid: 'ABC-2DE-FGH', name: 'Cass', iconCardCode: '01001' });
		addParticipant(doc, late.id, { uid: 'ABC-2DE-FGH', name: 'Cassidy', iconCardCode: '01002' });
		const once = addOneOffGuest(doc, early.id, { name: 'Dee', iconCardCode: '01003' })!;
		expect(pastGuests(doc)).toEqual([
			{
				uid: 'ABC-2DE-FGH',
				name: 'Cassidy',
				iconCardCode: '01002',
				plays: 2,
				lastPlayed: Date.UTC(2024, 0, 1)
			},
			{
				uid: once.uid,
				name: 'Dee',
				iconCardCode: '01003',
				plays: 1,
				lastPlayed: Date.UTC(2023, 0, 1)
			}
		]);
	});

	it('a removed player who played becomes a guest', () => {
		const { doc, bob, early } = build();
		addParticipant(doc, early.id, { uid: bob.uid, name: '' });
		removePlayer(doc, bob.uid);
		expect(pastGuests(doc).map((g) => [g.uid, g.name])).toEqual([[bob.uid, 'Bob']]);
	});

	it('never lists a player or a play group', () => {
		const { doc, bob, early } = build();
		const group = createPlayGroup(doc, { name: 'Table', memberUids: [bob.uid] });
		addParticipant(doc, early.id, { uid: doc.owner.uid, name: '' });
		findRecord(doc, early.id)!.participants.push({
			uid: group.uid,
			name: 'Table',
			iconCardCode: '01001'
		});
		expect(pastGuests(doc)).toEqual([]);
	});
});

describe('promoting a guest', () => {
	it('makes them a player with their uid, written through to every record and deck', () => {
		const { doc, early, late } = build();
		addParticipant(doc, early.id, { uid: 'ABC-2DE-FGH', name: 'Cass', iconCardCode: '01001' });
		addParticipant(doc, late.id, { uid: 'ABC-2DE-FGH', name: 'Cassidy', iconCardCode: '01002' });
		addDeck(doc, early.id, { ownerUid: 'ABC-2DE-FGH', investigator: '01001', versions: [] });

		const player = promoteGuest(doc, 'ABC-2DE-FGH');
		expect(player).toEqual({ uid: 'ABC-2DE-FGH', name: 'Cassidy', iconCardCode: '01002' });
		expect(doc.players.map((p) => p.uid)).toContain('ABC-2DE-FGH');
		for (const r of [early, late]) {
			const p = findRecord(doc, r.id)!.participants.find((x) => x.uid === 'ABC-2DE-FGH')!;
			expect(p).toMatchObject({ name: 'Cassidy', iconCardCode: '01002' });
			expect(resolveParticipant(doc, p).isGuest).toBe(false);
		}
		expect(findRecord(doc, early.id)!.decks[0].ownerUid).toBe('ABC-2DE-FGH');
		expect(pastGuests(doc)).toEqual([]);
	});

	it('a player made a guest leaves every sub-profile and play group, and comes back to none', () => {
		const { doc, bob, early } = build();
		const cara = addPlayer(doc, { name: 'Cara' });
		const group = createPlayGroup(doc, { name: 'Table', memberUids: [bob.uid, cara.uid] });
		setSubProfiles(doc, doc.owner.uid, [bob.uid, group.uid]);
		setSubProfiles(doc, cara.uid, [bob.uid]);
		setSubProfiles(doc, bob.uid, [cara.uid]);
		addParticipant(doc, early.id, { uid: bob.uid, name: '' });

		removePlayer(doc, bob.uid);
		expect(doc.owner.subProfiles).toEqual([group.uid]);
		expect(doc.players.find((p) => p.uid === cara.uid)).not.toHaveProperty('subProfiles');
		expect(doc.playGroups[0].memberUids).toEqual([cara.uid]);

		const back = promoteGuest(doc, bob.uid)!;
		expect(back).not.toHaveProperty('subProfiles');
		expect(doc.owner.subProfiles).toEqual([group.uid]);
		expect(doc.playGroups[0].memberUids).toEqual([cara.uid]);
	});

	it('does nothing for a uid that is not a guest', () => {
		const { doc, bob } = build();
		expect(promoteGuest(doc, bob.uid)).toBeUndefined();
		expect(promoteGuest(doc, 'ZZZ-ZZZ-ZZZ')).toBeUndefined();
		expect(doc.players).toHaveLength(1);
	});
});
