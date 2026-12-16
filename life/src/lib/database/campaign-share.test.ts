import { describe, expect, it } from 'vitest';

import {
	insertSharedRecords,
	readCampaignShare,
	remapRecord,
	serializeCampaignShare
} from './campaign-share';
import {
	addDeck,
	addEpicCampaign,
	addParticipant,
	addPlayer,
	createCampaign,
	createEpic,
	createStandalone,
	epicCampaigns,
	epicOf,
	resolveParticipant,
	updatePlayer
} from './document';
import { DatabaseError } from './errors';
import { databaseWithPlayer } from './test-database';

const CASS = 'CCC-2DE-FGH';

/** A's database: owner Anna, player Bryn, a campaign with both and guest Cass, and a standalone. */
function databaseA() {
	const doc = databaseWithPlayer({ name: 'Anna' });
	updatePlayer(doc, doc.players[0].playerCode, { name: 'Anna' });
	const b = addPlayer(doc, { name: 'Bryn', iconCardCode: '02002' });
	const c = createCampaign(doc, { campaignCode: 'the_dunwich_legacy', title: 'Our Game' });
	addParticipant(doc, c.id, { playerCode: doc.players[0].playerCode, name: '' });
	addParticipant(doc, c.id, { playerCode: b.playerCode, name: '' });
	addParticipant(doc, c.id, { playerCode: CASS, name: 'Cass', iconCardCode: '05005' });
	addDeck(doc, c.id, { ownerCode: b.playerCode, investigator: '01001', versions: [] });
	addDeck(doc, c.id, { ownerCode: CASS, investigator: '01002', versions: [] });
	const s = createStandalone(doc, {
		source: 'pack',
		campaignCode: 'side',
		scenario: 'curse_of_the_rougarou',
		title: 'Bayou'
	});
	addParticipant(doc, s.id, { playerCode: CASS, name: 'Cass', iconCardCode: '05005' });
	return {
		doc,
		campaignId: c.id,
		standaloneId: s.id,
		aCode: doc.players[0].playerCode,
		bCode: b.playerCode
	};
}

const read = (json: string) => readCampaignShare(JSON.parse(json)).records;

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
		const docD = databaseWithPlayer({ name: 'Dana' });
		expect(insertSharedRecords(docD, [remapRecord(docD, rec, {})])).toEqual({
			campaigns: 1,
			standalones: 0
		});
		for (const p of docD.campaigns[0].participants)
			expect(resolveParticipant(docD, p).isGuest).toBe(true);
	});

	it('a player with the same playerCode is matched and shown as they are here', () => {
		const a = databaseA();
		const [rec] = read(serializeCampaignShare(a.doc, [a.campaignId])!);
		const docC = databaseWithPlayer({ name: 'Cassidy', iconCardCode: '06006' });
		docC.players[0].playerCode = CASS;
		insertSharedRecords(docC, [remapRecord(docC, rec, {})]);
		const c = docC.campaigns[0].participants.find((p) => p.playerCode === CASS)!;
		expect(resolveParticipant(docC, c)).toMatchObject({
			name: 'Cassidy',
			iconCardCode: '06006',
			isGuest: false
		});
	});

	it('sends players and their decks where the mapping says, merging those sent to one', () => {
		const a = databaseA();
		const [rec] = read(serializeCampaignShare(a.doc, [a.campaignId])!);
		const docD = databaseWithPlayer({ name: 'Dana' });
		const dana = docD.players[0].playerCode;
		const out = remapRecord(docD, rec, { [a.bCode]: dana, [CASS]: dana });
		expect(out.participants.map((p) => [p.playerCode, p.name])).toEqual([
			[a.aCode, 'Anna'],
			[dana, 'Dana']
		]);
		expect(out.decks.map((d) => d.ownerCode)).toEqual([dana, dana]);
	});

	it('a player sent to an earlier guest here takes how that guest shows', () => {
		const a = databaseA();
		const [camp, solo] = read(serializeCampaignShare(a.doc, [a.campaignId, a.standaloneId])!);
		const docD = databaseWithPlayer({ name: 'Dana' });
		insertSharedRecords(docD, [remapRecord(docD, solo, {})]);
		const out = remapRecord(docD, camp, { [a.bCode]: CASS });
		expect(out.participants.find((p) => p.playerCode === CASS)).toMatchObject({ name: 'Cass' });
		expect(out.decks.map((d) => d.ownerCode)).toEqual([CASS, CASS]);
	});

	it('carries a whole Epic Campaign, named by the fresh ids, even when one campaign is asked for', () => {
		const a = databaseA();
		const first = createEpic(a.doc, { campaignCode: 'the_dunwich_legacy', title: 'Long' });
		const epic = epicOf(a.doc, first.id)!;
		const second = addEpicCampaign(a.doc, epic.id, 'the_path_to_carcosa')!;
		const share = readCampaignShare(JSON.parse(serializeCampaignShare(a.doc, [second.id])!));
		expect(share.records.map((r) => r.campaignCode)).toEqual([
			'the_dunwich_legacy',
			'the_path_to_carcosa'
		]);
		expect(share.epics).toHaveLength(1);
		expect(share.epics[0].id).not.toBe(epic.id);
		expect(share.epics[0].campaignIds).toEqual(share.records.map((r) => r.id));

		const docD = databaseWithPlayer({ name: 'Dana' });
		const counts = insertSharedRecords(docD, share.records.slice(0, 1), share.epics);
		expect(counts.campaigns).toBe(1);
		const imported = epicCampaigns(docD, docD.epics![0]);
		expect(imported.map((r) => r.id)).toEqual([share.records[0].id]);
	});

	it('keeps campaigns apart from any Epic Campaign as they were', () => {
		const a = databaseA();
		const share = readCampaignShare(JSON.parse(serializeCampaignShare(a.doc, [a.campaignId])!));
		expect(share.epics).toEqual([]);
		expect(JSON.parse(serializeCampaignShare(a.doc, [a.campaignId])!).epics).toBeUndefined();
	});
});
