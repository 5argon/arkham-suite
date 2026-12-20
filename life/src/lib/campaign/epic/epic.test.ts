import { describe, expect, it } from 'vitest';

import {
	addDeck,
	addEpicCampaign,
	addParticipant,
	changeCampaignCode,
	createCampaign,
	createEpic,
	epicCampaigns,
	epicOf,
	removeRecord,
	renameEpic,
	setDeckEpicFresh,
	setDeckExperienceEarned,
	setDeckTrauma,
	setEpicUltimatumsBoons,
	setRecordUltimatumsBoons,
	settleEpics,
	updateRecordGeneral,
	type CampaignRecord,
	type DatabaseDocument,
	type DeckRecord
} from '$lib/database/document';
import { databaseWithPlayer } from '$lib/database/test-database';
import {
	carriedExperience,
	continuedFrom,
	easierThanBefore,
	epicRuns,
	recordUltimatumsBoons,
	sameInvestigatorBefore,
	takenOutBefore
} from './epic';

const ROLAND = '01001';
const DAISY = '01002';
const ROLAND_REVISED = '01501';

/** An Epic Campaign of three campaigns, Roland and Daisy in each, each deck earning `xp`. */
function epicOfThree(xp = [5, 7, 9]) {
	const doc = databaseWithPlayer({ name: 'Anna' });
	const anna = doc.players[0].playerCode;
	const first = createEpic(doc, { campaignCode: 'the_dunwich_legacy', title: 'Long Night' });
	addParticipant(doc, first.id, { playerCode: anna, name: '' });
	const epic = epicOf(doc, first.id)!;
	addEpicCampaign(doc, epic.id, 'the_path_to_carcosa');
	addEpicCampaign(doc, epic.id, 'the_forgotten_age');
	const campaigns = epicCampaigns(doc, epic);
	const decks = campaigns.map((c, i) => {
		const roland = addDeck(doc, c.id, { ownerCode: anna, investigator: ROLAND, versions: [] })!;
		const daisy = addDeck(doc, c.id, { ownerCode: anna, investigator: DAISY, versions: [] })!;
		setDeckExperienceEarned(doc, c.id, roland.id, xp[i]);
		setDeckExperienceEarned(doc, c.id, daisy.id, xp[i] + 1);
		return { roland, daisy };
	});
	return { doc, epic, campaigns, decks };
}

const step = (doc: DatabaseDocument, campaign: CampaignRecord, deck: DeckRecord) => ({
	campaign: doc.campaigns.find((c) => c.id === campaign.id)!,
	deck: doc.campaigns.find((c) => c.id === campaign.id)!.decks.find((d) => d.id === deck.id)!
});

describe('Epic Campaigns', () => {
	it('start with one campaign and take the next with the same name, players and difficulty', () => {
		const { doc, epic, campaigns } = epicOfThree();
		expect(campaigns.map((c) => c.campaignCode)).toEqual([
			'the_dunwich_legacy',
			'the_path_to_carcosa',
			'the_forgotten_age'
		]);
		expect(campaigns.every((c) => c.title === 'Long Night')).toBe(true);
		expect(campaigns[2].participants.map((p) => p.playerCode)).toEqual([doc.players[0].playerCode]);
		// Nothing picked yet, on the epic or its campaigns.
		expect(campaigns.every((c) => c.ultimatums === undefined)).toBe(true);
		expect(epic.ultimatums).toBeUndefined();
	});

	it('start the next campaign at the difficulty of the one before', () => {
		const doc = databaseWithPlayer({ name: 'Anna' });
		const first = createEpic(doc, { campaignCode: 'the_dunwich_legacy', title: 'E' });
		updateRecordGeneral(doc, first.id, { difficulty: 'hard' });
		const next = addEpicCampaign(doc, epicOf(doc, first.id)!.id, 'the_path_to_carcosa')!;
		expect(next.difficulty).toBe('hard');
	});

	it('rename every campaign with the epic', () => {
		const { doc, epic } = epicOfThree();
		renameEpic(doc, epic.id, 'Longer Night');
		expect(epicCampaigns(doc, epic).map((c) => c.title)).toEqual(Array(3).fill('Longer Night'));
	});

	it('count the epic Ultimatums and Boons for every campaign of it', () => {
		const { doc, epic, campaigns } = epicOfThree();
		setEpicUltimatumsBoons(doc, epic.id, { ultimatums: ['ultimatum_of_the_eye'], boons: [] });
		expect(recordUltimatumsBoons(doc, campaigns[1]).ultimatums).toEqual(['ultimatum_of_the_eye']);
		const lone = createCampaign(doc, { campaignCode: 'the_dunwich_legacy', title: 'Lone' });
		expect(recordUltimatumsBoons(doc, lone).ultimatums).toBeUndefined();
		setRecordUltimatumsBoons(doc, lone.id, { ultimatums: ['ultimatum_of_agony'], boons: [] });
		expect(recordUltimatumsBoons(doc, lone).ultimatums).toEqual(['ultimatum_of_agony']);
	});

	it('keep only the Refractions their campaigns offer, in campaign order', () => {
		const doc = databaseWithPlayer({ name: 'Anna' });
		const first = createEpic(doc, { campaignCode: 'cob', title: 'Blood and Masks' });
		const epic = epicOf(doc, first.id)!;
		const second = addEpicCampaign(doc, epic.id, 'ptc')!;
		const third = addEpicCampaign(doc, epic.id, 'fhv')!;
		setEpicUltimatumsBoons(doc, epic.id, {
			ultimatums: ['ultimatum_of_the_man', 'ultimatum_of_agony', 'ultimatum_of_bloodlust'],
			boons: ['boon_of_the_dance']
		});
		settleEpics(doc);
		expect(epic.ultimatums).toEqual([
			'ultimatum_of_agony',
			'ultimatum_of_bloodlust',
			'ultimatum_of_the_man'
		]);
		// Its last campaign deleted, that campaign's go with it.
		removeRecord(doc, third.id);
		expect(epic.boons).toBeUndefined();
		// A campaign switched to another campaign, the old one's go too.
		changeCampaignCode(doc, second.id, 'eote');
		settleEpics(doc);
		expect(epic.ultimatums).toEqual(['ultimatum_of_agony', 'ultimatum_of_bloodlust']);
	});

	it('name only campaigns still there and go with their last campaign', () => {
		const { doc, epic, campaigns } = epicOfThree();
		removeRecord(doc, campaigns[2].id);
		expect(epicOf(doc, campaigns[0].id)?.campaignIds).toEqual([campaigns[0].id, campaigns[1].id]);
		removeRecord(doc, campaigns[0].id);
		removeRecord(doc, campaigns[1].id);
		expect(doc.epics).toBeUndefined();
		expect(epicOf(doc, campaigns[1].id)).toBeUndefined();
		expect(epic.campaignIds).toEqual([]);
	});

	it('keep a campaign in one epic at most', () => {
		const { doc, epic, campaigns } = epicOfThree();
		doc.epics!.push({ ...epic, id: 'other', campaignIds: [campaigns[1].id, 'gone'] });
		expect(settleEpics(doc)).toBe(true);
		expect(doc.epics!.map((e) => e.id)).toEqual([epic.id]);
		expect(settleEpics(doc)).toBe(false);
	});
});

describe('who carries on', () => {
	it('is the same investigator in the campaign before, whoever plays them', () => {
		const { doc, campaigns, decks } = epicOfThree();
		const s = step(doc, campaigns[1], decks[1].roland);
		expect(continuedFrom(doc, s)?.deck.id).toBe(decks[0].roland.id);
		expect(continuedFrom(doc, step(doc, campaigns[0], decks[0].roland))).toBeNull();
	});

	it('matches a reprint of the investigator', () => {
		const { doc, campaigns, decks } = epicOfThree();
		const revised = addDeck(doc, campaigns[1].id, {
			ownerCode: null,
			investigator: ROLAND_REVISED,
			versions: []
		})!;
		expect(continuedFrom(doc, step(doc, campaigns[1], revised))?.deck.id).toBe(decks[0].roland.id);
	});

	it('matches only the same back: a parallel back is another deck', () => {
		const { doc, campaigns, decks } = epicOfThree();
		const parallel = (front: string | null, back: string | null) => ({
			investigatorCode: ROLAND,
			alternateFrontCode: front,
			alternateBackCode: back,
			factionSelected: null,
			faction1: null,
			faction2: null,
			optionSelected: null,
			deckSizeSelected: null
		});
		const add = (front: string | null, back: string | null) =>
			addDeck(doc, campaigns[1].id, {
				ownerCode: null,
				investigator: parallel(front, back),
				versions: []
			})!;
		// The regular back carries on, whichever front.
		expect(continuedFrom(doc, step(doc, campaigns[1], add('90024', null)))?.deck.id).toBe(
			decks[0].roland.id
		);
		expect(continuedFrom(doc, step(doc, campaigns[1], add(null, '90024')))).toBeNull();
		// A parallel back carries on a parallel back.
		const first = addDeck(doc, campaigns[0].id, {
			ownerCode: null,
			investigator: parallel(null, '90024'),
			versions: []
		})!;
		expect(continuedFrom(doc, step(doc, campaigns[1], add('90024', '90024')))?.deck.id).toBe(
			first.id
		);
	});

	it('is nobody when the investigator was taken out of the campaign before', () => {
		const { doc, campaigns, decks } = epicOfThree();
		setDeckTrauma(doc, campaigns[0].id, decks[0].roland.id, { end: 'killed' });
		expect(continuedFrom(doc, step(doc, campaigns[1], decks[1].roland))).toBeNull();
		expect(takenOutBefore(doc, step(doc, campaigns[1], decks[1].roland))?.id).toBe(campaigns[0].id);
		expect(takenOutBefore(doc, step(doc, campaigns[1], decks[1].daisy))).toBeNull();
	});

	it('is nobody for a deck marked a new one, though the one before is still offered', () => {
		const { doc, campaigns, decks } = epicOfThree();
		setDeckEpicFresh(doc, campaigns[1].id, decks[1].roland.id, true);
		const s = step(doc, campaigns[1], decks[1].roland);
		expect(continuedFrom(doc, s)).toBeNull();
		expect(sameInvestigatorBefore(doc, s)?.deck.id).toBe(decks[0].roland.id);
	});
});

describe('runs and experience', () => {
	it('follow each investigator through the epic', () => {
		const { doc, epic } = epicOfThree();
		const runs = epicRuns(doc, epic);
		expect(runs).toHaveLength(2);
		expect(runs.map((r) => r.length)).toEqual([3, 3]);
	});

	it('split where a deck is a new one', () => {
		const { doc, epic, campaigns, decks } = epicOfThree();
		setDeckEpicFresh(doc, campaigns[2].id, decks[2].roland.id, true);
		const lengths = epicRuns(doc, epic).map((r) => r.length);
		expect(lengths.sort()).toEqual([1, 2, 3]);
	});

	it('carry the experience of every campaign before this one', () => {
		const { doc, campaigns, decks } = epicOfThree([5, 7, 9]);
		expect(carriedExperience(doc, step(doc, campaigns[0], decks[0].roland))).toBeNull();
		expect(carriedExperience(doc, step(doc, campaigns[1], decks[1].roland))).toBe(5);
		expect(carriedExperience(doc, step(doc, campaigns[2], decks[2].roland))).toBe(12);
		expect(carriedExperience(doc, step(doc, campaigns[2], decks[2].daisy))).toBe(14);
	});
});

describe('difficulty', () => {
	it('warns of a campaign easier than the one before', () => {
		const { doc, campaigns } = epicOfThree();
		updateRecordGeneral(doc, campaigns[0].id, { difficulty: 'hard' });
		updateRecordGeneral(doc, campaigns[1].id, { difficulty: 'standard' });
		updateRecordGeneral(doc, campaigns[2].id, { difficulty: 'expert' });
		expect(campaigns.map((c) => easierThanBefore(doc, c))).toEqual([false, true, false]);
	});
});
