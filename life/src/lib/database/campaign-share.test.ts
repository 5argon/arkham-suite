import { describe, expect, it } from 'vitest';

import {
	insertSharedRecords,
	readCampaignShare,
	remapRecord,
	serializeCampaignShare
} from './campaign-share';
import {
	addDeck,
	addParticipant,
	addPlayer,
	createCampaign,
	createEmptyDatabase,
	createStandalone,
	resolveParticipant,
	updatePlayer
} from './document';
import { DatabaseError } from './errors';

const CASS = 'CCC-2DE-FGH';

/** A's database: owner Anna, player Bryn, a campaign with both and guest Cass, and a standalone. */
function databaseA() {
	const doc = createEmptyDatabase({ name: 'Anna' });
	updatePlayer(doc, doc.owner.uid, { name: 'Anna' });
	const b = addPlayer(doc, { name: 'Bryn', iconCardCode: '02002' });
	const c = createCampaign(doc, { campaignCode: 'the_dunwich_legacy', title: 'Our Game' });
	addParticipant(doc, c.id, { uid: doc.owner.uid, name: '' });
	addParticipant(doc, c.id, { uid: b.uid, name: '' });
	addParticipant(doc, c.id, { uid: CASS, name: 'Cass', iconCardCode: '05005' });
	addDeck(doc, c.id, { ownerUid: b.uid, investigator: '01001', versions: [] });
	addDeck(doc, c.id, { ownerUid: CASS, investigator: '01002', versions: [] });
	const s = createStandalone(doc, {
		source: 'pack',
		campaignCode: 'side',
		scenario: 'curse_of_the_rougarou',
		title: 'Bayou'
	});
	addParticipant(doc, s.id, { uid: CASS, name: 'Cass', iconCardCode: '05005' });
	return { doc, campaignId: c.id, standaloneId: s.id, aUid: doc.owner.uid, bUid: b.uid };
}

const read = (json: string) => readCampaignShare(JSON.parse(json));

describe('the .ahlifecam file', () => {
	it('holds several records, campaigns and standalones alike, under fresh ids on reading', () => {
		const a = databaseA();
		const records = read(serializeCampaignShare(a.doc, [a.campaignId, a.standaloneId])!);
		expect(records.map((r) => r.title)).toEqual(['Our Game', 'Bayou']);
		expect(records.map((r) => r.id)).not.toContain(a.campaignId);
	});

	it('is null when none of the records exists', () => {
		expect(serializeCampaignShare(databaseA().doc, ['nope'])).toBeNull();
	});

	it('refuses other, newer, empty or incomplete files', () => {
		const code = (value: unknown) => {
			try {
				readCampaignShare(value);
			} catch (e) {
				return (e as DatabaseError).code;
			}
		};
		expect(code({ nope: true })).toBe('share-unrecognized');
		expect(code({ shareVersion: 99, records: [] })).toBe('share-newer');
		expect(code({ shareVersion: 1, records: [] })).toBe('share-incomplete');
		expect(
			code({ shareVersion: 1, records: [{ title: 'Old', participants: [], decks: [] }] })
		).toBe('share-incomplete');
	});
});

describe('importing', () => {
	it('a stranger keeping everyone gets them all as guests', () => {
		const a = databaseA();
		const [rec] = read(serializeCampaignShare(a.doc, [a.campaignId])!);
		const docD = createEmptyDatabase({ name: 'Dana' });
		expect(insertSharedRecords(docD, [remapRecord(docD, rec, {})])).toEqual({
			campaigns: 1,
			standalones: 0
		});
		for (const p of docD.campaigns[0].participants)
			expect(resolveParticipant(docD, p).isGuest).toBe(true);
	});

	it('a player with the same uid is matched and shown as they are here', () => {
		const a = databaseA();
		const [rec] = read(serializeCampaignShare(a.doc, [a.campaignId])!);
		const docC = createEmptyDatabase({ name: 'Cassidy', iconCardCode: '06006' });
		docC.owner.uid = CASS;
		insertSharedRecords(docC, [remapRecord(docC, rec, {})]);
		const c = docC.campaigns[0].participants.find((p) => p.uid === CASS)!;
		expect(resolveParticipant(docC, c)).toMatchObject({
			name: 'Cassidy',
			iconCardCode: '06006',
			isGuest: false
		});
	});

	it('sends players and their decks where the mapping says, merging those sent to one', () => {
		const a = databaseA();
		const [rec] = read(serializeCampaignShare(a.doc, [a.campaignId])!);
		const docD = createEmptyDatabase({ name: 'Dana' });
		const dana = docD.owner.uid;
		const out = remapRecord(docD, rec, { [a.bUid]: dana, [CASS]: dana });
		expect(out.participants.map((p) => [p.uid, p.name])).toEqual([
			[a.aUid, 'Anna'],
			[dana, 'Dana']
		]);
		expect(out.decks.map((d) => d.ownerUid)).toEqual([dana, dana]);
	});

	it('a player sent to an earlier guest here takes how that guest shows', () => {
		const a = databaseA();
		const [camp, solo] = read(serializeCampaignShare(a.doc, [a.campaignId, a.standaloneId])!);
		const docD = createEmptyDatabase({ name: 'Dana' });
		insertSharedRecords(docD, [remapRecord(docD, solo, {})]);
		const out = remapRecord(docD, camp, { [a.bUid]: CASS });
		expect(out.participants.find((p) => p.uid === CASS)).toMatchObject({ name: 'Cass' });
		expect(out.decks.map((d) => d.ownerUid)).toEqual([CASS, CASS]);
	});
});
