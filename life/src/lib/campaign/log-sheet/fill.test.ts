import { describe, expect, it } from 'vitest';
import { getCampaignLog } from '@5argon/arkham-campaign-data';
import {
	addDeck,
	addEpicCampaign,
	createEpic,
	epicCampaigns,
	epicOf,
	setDeckExperienceEarned,
	type DeckRecord
} from '$lib/database/document';
import { databaseWithPlayer } from '$lib/database/test-database';
import { epicLogLines } from '$lib/campaign/epic/epic';
import { earnedStoryCards, fillSheet } from './fill';

/** A deck whose versions hold these slots, oldest first. */
function deck(...versions: Record<string, number>[]): DeckRecord {
	return {
		versions: versions.map((slots, i) => ({
			sequenceIndex: i,
			ahdbJson: JSON.stringify({ slots })
		}))
	} as unknown as DeckRecord;
}

describe('earnedStoryCards', () => {
	it('leaves out a reward card and the basic weakness drawn for the start', () => {
		// Blood Drinker replaced the random basic weakness; Collector is a reward; the Fang is a
		// story asset.
		expect(
			earnedStoryCards(
				deck({ '01000': 1, '01021': 2 }, { '60554': 1, '01021': 2, '12181': 1, '13030': 1 })
			)
		).toEqual(['Fang of Zburamoarte']);
	});

	it('counts the start weakness even when the first version had none', () => {
		expect(earnedStoryCards(deck({ '01021': 2 }, { '60554': 1, '01021': 2 }))).toEqual([]);
	});

	it('keeps a basic weakness the campaign added on top of the start one', () => {
		expect(earnedStoryCards(deck({ '01096': 1 }, { '01096': 1, '01097': 1 }))).toEqual([
			'Paranoia'
		]);
	});
});

describe('the Epic Campaign Mode lines', () => {
	it('go at the top of the Campaign Notes, for each investigator carried on', () => {
		const doc = databaseWithPlayer({ name: 'Anna' });
		const first = createEpic(doc, { campaignCode: 'notz', title: 'Long Night' });
		const epic = epicOf(doc, first.id)!;
		addEpicCampaign(doc, epic.id, 'dwl');
		const [a, b] = epicCampaigns(doc, epic);
		const roland = addDeck(doc, a.id, { ownerCode: null, investigator: '01001', versions: [] })!;
		setDeckExperienceEarned(doc, a.id, roland.id, 12);
		addDeck(doc, b.id, { ownerCode: null, investigator: '01001', versions: [] });
		const lines = epicLogLines(doc, epicCampaigns(doc, epic)[1]).map((l) => l.text);
		expect(lines).toEqual(["Roland Banks's total experience earned: 12."]);
		const sheet = fillSheet(b, getCampaignLog('dwl')!, [], { epicLines: lines });
		expect(sheet.get('section.campaign_notes')).toEqual({
			kind: 'lines',
			lines: [{ text: "Roland Banks's total experience earned: 12." }]
		});
		// The first campaign has no one carried on.
		expect(epicLogLines(doc, a)).toEqual([]);
	});
});
