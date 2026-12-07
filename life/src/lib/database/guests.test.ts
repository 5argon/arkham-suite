import { describe, expect, it } from 'vitest';

import {
	addDeck,
	addOneOffGuest,
	addParticipant,
	addPlayer,
	createCampaign,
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
import { databaseWithPlayer } from './test-database';

function build() {
	const doc = databaseWithPlayer({ name: 'Anna' });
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
		addParticipant(doc, early.id, { playerCode: bob.playerCode, name: '' });
		addParticipant(doc, early.id, {
			playerCode: 'ABC-2DE-FGH',
			name: 'Cass',
			iconCardCode: '01001'
		});
		addParticipant(doc, late.id, {
			playerCode: 'ABC-2DE-FGH',
			name: 'Cassidy',
			iconCardCode: '01002'
		});
		const once = addOneOffGuest(doc, early.id, { name: 'Dee', iconCardCode: '01003' })!;
		expect(pastGuests(doc)).toEqual([
			{
				playerCode: 'ABC-2DE-FGH',
				name: 'Cassidy',
				iconCardCode: '01002',
				plays: 2,
				lastPlayed: Date.UTC(2024, 0, 1)
			},
			{
				playerCode: once.playerCode,
				name: 'Dee',
				iconCardCode: '01003',
				plays: 1,
				lastPlayed: Date.UTC(2023, 0, 1)
			}
		]);
	});

	it('a removed player who played becomes a guest', () => {
		const { doc, bob, early } = build();
		addParticipant(doc, early.id, { playerCode: bob.playerCode, name: '' });
		removePlayer(doc, bob.playerCode);
		expect(pastGuests(doc).map((g) => [g.playerCode, g.name])).toEqual([[bob.playerCode, 'Bob']]);
	});

	it('never lists a player or a play group', () => {
		const { doc, bob, early } = build();
		const group = createPlayGroup(doc, { name: 'Table', memberCodes: [bob.playerCode] });
		addParticipant(doc, early.id, { playerCode: doc.players[0].playerCode, name: '' });
		findRecord(doc, early.id)!.participants.push({
			playerCode: group.playerCode,
			name: 'Table',
			iconCardCode: '01001'
		});
		expect(pastGuests(doc)).toEqual([]);
	});
});

describe('promoting a guest', () => {
	it('makes them a player with their playerCode, written through to every record and deck', () => {
		const { doc, early, late } = build();
		addParticipant(doc, early.id, {
			playerCode: 'ABC-2DE-FGH',
			name: 'Cass',
			iconCardCode: '01001'
		});
		addParticipant(doc, late.id, {
			playerCode: 'ABC-2DE-FGH',
			name: 'Cassidy',
			iconCardCode: '01002'
		});
		addDeck(doc, early.id, { ownerCode: 'ABC-2DE-FGH', investigator: '01001', versions: [] });

		const player = promoteGuest(doc, 'ABC-2DE-FGH');
		expect(player).toEqual({ playerCode: 'ABC-2DE-FGH', name: 'Cassidy', iconCardCode: '01002' });
		expect(doc.players.map((p) => p.playerCode)).toContain('ABC-2DE-FGH');
		for (const r of [early, late]) {
			const p = findRecord(doc, r.id)!.participants.find((x) => x.playerCode === 'ABC-2DE-FGH')!;
			expect(p).toMatchObject({ name: 'Cassidy', iconCardCode: '01002' });
			expect(resolveParticipant(doc, p).isGuest).toBe(false);
		}
		expect(findRecord(doc, early.id)!.decks[0].ownerCode).toBe('ABC-2DE-FGH');
		expect(pastGuests(doc)).toEqual([]);
	});

	it('a player made a guest leaves every sub-profile and play group, and comes back to none', () => {
		const { doc, bob, early } = build();
		const cara = addPlayer(doc, { name: 'Cara' });
		const group = createPlayGroup(doc, {
			name: 'Table',
			memberCodes: [bob.playerCode, cara.playerCode]
		});
		setSubProfiles(doc, doc.players[0].playerCode, [bob.playerCode, group.playerCode]);
		setSubProfiles(doc, cara.playerCode, [bob.playerCode]);
		setSubProfiles(doc, bob.playerCode, [cara.playerCode]);
		addParticipant(doc, early.id, { playerCode: bob.playerCode, name: '' });

		removePlayer(doc, bob.playerCode);
		expect(doc.players[0].subProfiles).toEqual([group.playerCode]);
		expect(doc.players.find((p) => p.playerCode === cara.playerCode)).not.toHaveProperty(
			'subProfiles'
		);
		expect(doc.playGroups[0].memberCodes).toEqual([cara.playerCode]);

		const back = promoteGuest(doc, bob.playerCode)!;
		expect(back).not.toHaveProperty('subProfiles');
		expect(doc.players[0].subProfiles).toEqual([group.playerCode]);
		expect(doc.playGroups[0].memberCodes).toEqual([cara.playerCode]);
	});

	it('does nothing for a playerCode that is not a guest', () => {
		const { doc, bob } = build();
		expect(promoteGuest(doc, bob.playerCode)).toBeUndefined();
		expect(promoteGuest(doc, 'ZZZ-ZZZ-ZZZ')).toBeUndefined();
		expect(doc.players).toHaveLength(2);
	});
});
