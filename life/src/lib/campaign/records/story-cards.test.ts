import { describe, expect, it } from 'vitest';
import { allStoryCardCodes, getCampaignLog } from '@5argon/arkham-campaign-data';
import { cardByCode, getAllCards } from '$lib/card-data';
import { RESERVED, type LocalLog } from './recorded-state';
import {
	deckStoryCodes,
	earnedStoryBox,
	playStoryCards,
	storyCardEdits,
	campaignStoryCodes,
	storyCardPool,
	storyEditsFor,
	withStoryCardEdits
} from './story-cards';

/** A deck whose versions hold these slots, oldest first. */
function deck(id: string, ...versions: Record<string, number>[]) {
	return {
		id,
		versions: versions.map((slots, i) => ({
			sequenceIndex: i,
			ahdbJson: JSON.stringify({ slots })
		}))
	};
}

// Fang of Zburamoarte is a Children of Blood story asset; Roland's .38 Special is a player card.
const withFang = deck('d1', { '01006': 1 }, { '01006': 1, '13030': 1 });

describe('Earned Story Assets/Weaknesses boxes', () => {
	it("fills a box with the story cards of the deck's last version", () => {
		expect(deckStoryCodes(withFang)).toEqual(['13030']);
		expect(earnedStoryBox(withFang)).toEqual(['13030']);
	});

	it('puts hand edits on top of the deck', () => {
		expect(earnedStoryBox(withFang, { added: ['13066'], removed: [] })).toEqual(['13030', '13066']);
		expect(earnedStoryBox(withFang, { added: [], removed: ['13030'] })).toEqual([]);
	});

	it('saves only the difference from the deck, and nothing when the box matches it', () => {
		expect(storyEditsFor(withFang, ['13066'])).toEqual({ added: ['13066'], removed: ['13030'] });
		const logs = withStoryCardEdits([], 'd1', storyEditsFor(withFang, ['13066']));
		expect(logs.map((l) => [l.section, l.key])).toEqual([[RESERVED.storyCards, 'd1']]);
		expect(storyCardEdits(logs).get('d1')).toEqual({ added: ['13066'], removed: ['13030'] });
		expect(withStoryCardEdits(logs, 'd1', storyEditsFor(withFang, ['13030']))).toEqual([]);
	});

	it('gathers every box of the play, a deck without cards holding only what was added', () => {
		const bare = deck('d2');
		const logs: LocalLog[] = withStoryCardEdits([], 'd2', { added: ['13105'], removed: [] });
		expect(playStoryCards([withFang, bare], logs)).toEqual(new Set(['13030', '13105']));
	});

	const codesOf = (campaign: string, sideStories: string[] = []) =>
		new Set(
			storyCardPool(getAllCards(), campaignStoryCodes(campaign, sideStories)).map((c) => c.code)
		);

	it("offers a campaign's story cards and every basic weakness, but no card a log section keeps", () => {
		const cob = codesOf('cob');
		expect(cob.has('13066')).toBe(true);
		expect(cob.has('01096')).toBe(true);
		expect(cob.has('01006')).toBe(false);
		// The Drowned City's Tidal Tablet is an artifact; Edge of the Earth's Dyer is a partner.
		expect(codesOf('tdc').has('11611')).toBe(false);
		expect(codesOf('eote').has('08714')).toBe(false);
		// The Circle Undone's Ace of Rods is a player card the campaign gives.
		expect(codesOf('tcu').has('05040')).toBe(true);
	});

	it("adds a Return-to campaign's original and the side stories played in it", () => {
		for (const [rt, original] of [
			['rtnotz', 'notz'],
			['rtdwl', 'dwl'],
			['rtptc', 'ptc'],
			['rttfa', 'tfa'],
			['rttcu', 'tcu']
		])
			for (const code of codesOf(original))
				expect(codesOf(rt).has(code), `${rt} ${code}`).toBe(true);
		expect(codesOf('rtnotz').has('01117')).toBe(true);
		expect(codesOf('cob', ['carnevale_of_horrors']).has('82023')).toBe(true);
		expect(codesOf('cob').has('82023')).toBe(false);
	});

	it("offers every campaign's story cards once unlocked, still without section cards", () => {
		const every = new Set(storyCardPool(getAllCards(), null).map((c) => c.code));
		expect(every.has('13066')).toBe(true);
		expect(every.has('01117')).toBe(true);
		expect(every.has('11611')).toBe(false);
		expect(every.has('08714')).toBe(false);
	});

	it('fills a box with a player card a campaign lists', () => {
		expect(deckStoryCodes(deck('d3', { '01006': 1 }, { '01006': 1, '05040': 1 }))).toEqual([
			'05040'
		]);
	});
});

describe('the story card lists of campaign-data', () => {
	it('name real cards, none of them a key, an artifact or a partner', () => {
		for (const code of allStoryCardCodes()) {
			const card = cardByCode(code);
			expect(card, code).toBeDefined();
			expect(card!.cardType, code).not.toBe('key');
			expect(card!.traits ?? [], code).not.toContain('Artifact');
			expect(String(card!.encounterSet ?? ''), code).not.toBe('expedition_team');
		}
	});

	it('cover every campaign with a printed log', () => {
		for (const code of [
			'notz',
			'dwl',
			'ptc',
			'tfa',
			'tcu',
			'tdea',
			'tdeb',
			'tic',
			'eoe',
			'tskc',
			'fhv',
			'tdc',
			'boa',
			'cob'
		])
			expect(getCampaignLog(code)?.db.storyCards?.length, code).toBeGreaterThan(0);
	});
});
