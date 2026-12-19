import { describe, expect, it } from 'vitest';
import { getCampaignLog } from '@5argon/arkham-campaign-data';
import {
	createCampaign,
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
import { makeCustomLine, makeEntry } from '$lib/campaign/records/recorded-state';
import { earnedStoryCards, fillSheet } from './fill';
import { wrap } from './layout';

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
				'cob',
				deck({ '01000': 1, '01021': 2 }, { '60554': 1, '01021': 2, '12181': 1, '13030': 1 })
			)
		).toEqual([{ text: 'Fang of Zburamoarte' }]);
	});

	it('counts the start weakness even when the first version had none', () => {
		expect(earnedStoryCards('notz', deck({ '01021': 2 }, { '60554': 1, '01021': 2 }))).toEqual([]);
	});

	it('keeps a basic weakness the campaign added on top of the start one', () => {
		expect(earnedStoryCards('ptc', deck({ '01096': 1 }, { '01096': 1, '01097': 1 }))).toEqual([
			{ text: 'Paranoia' }
		]);
	});

	it('strikes through a card that left the deck', () => {
		expect(
			earnedStoryCards('tcu', deck({ '01021': 2 }, { '01021': 2, '05228': 1 }, { '01021': 2 }))
		).toEqual([{ text: 'Puzzle Box', crossed: true }]);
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

describe('custom lines', () => {
	it('are written as worded, in their place among the Campaign Notes', () => {
		const doc = databaseWithPlayer({ name: 'Anna' });
		const campaign = createCampaign(doc, { campaignCode: 'notz', title: 'Long Night' });
		const sheet = fillSheet(campaign, getCampaignLog('notz')!, [
			makeEntry('campaign_notes', 'campaign_notes.house_burned'),
			makeCustomLine('campaign_notes', 'you have identified the solution.'),
			makeEntry('campaign_notes', 'campaign_notes.lita_finds_others')
		]);
		const notes = sheet.get('section.campaign_notes');
		const texts = notes?.kind === 'lines' ? notes.lines.map((l) => l.text) : [];
		expect(texts).toHaveLength(3);
		expect(texts[1]).toBe('you have identified the solution.');
		expect([...sheet.keys()].filter((k) => k.includes('__custom'))).toEqual([]);
	});
});

describe('wrapping a line', () => {
	// Outside a browser a letter measures 0.55 of the size: 10 letters to a width of 56 at size 10.
	const rows = (text: string) => wrap({ text }, 56, 10).map((r) => r.text);

	it('breaks between words', () => {
		expect(rows('one two three four')).toEqual(['one two', 'three four']);
	});

	it('breaks a word wider than the area by its letters', () => {
		expect(rows('go aaaaaaaaaaaaaaaaaaaaaaa')).toEqual(['go aaaaaaa', 'aaaaaaaaaa', 'aaaaaa']);
	});

	it('breaks writing without spaces between its words', () => {
		const text = '探索者たちは解決策を特定した。そして町に戻った。';
		expect(rows(text).length).toBeGreaterThan(1);
		expect(rows(text).join('')).toBe(text);
		for (const r of rows(text)) expect(r.length).toBeLessThanOrEqual(10);
	});
});
