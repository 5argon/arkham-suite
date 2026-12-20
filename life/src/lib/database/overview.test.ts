import { describe, expect, it } from 'vitest';

import * as ops from './document';
import { databaseOverview } from './overview';
import { databaseWithPlayer } from './test-database';

const investigator = '01001';
const versions = [{ sequenceIndex: 0, ahdbJson: '{}' }];

describe('databaseOverview', () => {
	it('counts a new database', () => {
		const doc = databaseWithPlayer({ name: 'Owner' });
		expect(databaseOverview(doc)).toEqual({
			campaigns: 0,
			standalones: 0,
			decks: 0,
			players: 1,
			playGroups: 0,
			campaignDates: null
		});
	});

	it('counts decks with a decklist, people and the span of campaign dates', () => {
		const doc = databaseWithPlayer({ name: 'Owner' });
		const player = ops.addPlayer(doc, { name: 'Player' });
		ops.createPlayGroup(doc, {
			name: 'Group',
			memberCodes: [doc.players[0].playerCode, player.playerCode]
		});

		const a = ops.createCampaign(doc, { campaignCode: 'notz', title: 'A' });
		ops.updateRecordGeneral(doc, a.id, { startDate: 100, finishDate: 200 });
		ops.addDeck(doc, a.id, { investigator, versions });
		ops.addDeck(doc, a.id, { investigator, versions: [] });
		const guest = ops.addOneOffGuest(doc, a.id, { name: 'Guest' })!;

		const b = ops.createCampaign(doc, { campaignCode: 'dwl', title: 'B' });
		ops.updateRecordGeneral(doc, b.id, { startDate: 50, finishDate: null });
		ops.addParticipant(doc, b.id, guest);

		ops.addFreeDecks(doc, player.playerCode, [{ investigator, versions }]);

		expect(databaseOverview(doc)).toMatchObject({
			campaigns: 2,
			decks: 2,
			players: 2,
			playGroups: 1,
			campaignDates: { first: 50, last: 200 }
		});
	});
});
