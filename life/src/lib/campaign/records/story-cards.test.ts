import { describe, expect, it } from 'vitest';
import { cardByCode, getAllCards } from '$lib/card-data';
import { RESERVED, type LocalLog } from './recorded-state';
import {
	deckStoryCodes,
	earnedStoryBox,
	playStoryCards,
	storyCardEdits,
	storyCardPool,
	storyEditsFor,
	storyEncounterSets,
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

	it("offers the campaign's story cards and basic weaknesses, or every story card once unlocked", () => {
		const cards = getAllCards();
		const pool = storyCardPool(cards, storyEncounterSets('cob', []));
		const codes = new Set(pool.map((c) => c.code));
		expect(codes.has('13066')).toBe(true);
		expect(codes.has('13105')).toBe(true);
		expect(codes.has('01096')).toBe(true);
		expect(codes.has('01006')).toBe(false);
		expect(pool.every((c) => c.subtypeCode === 'basicweakness' || c.encounterSet)).toBe(true);
		const every = storyCardPool(cards, null);
		expect(every.length).toBeGreaterThan(pool.length);
		expect(cardByCode('01000') && every.some((c) => c.code === '01000')).toBe(false);
	});

	it("adds a Return-to campaign's original and its side stories", () => {
		const rt = storyEncounterSets('rtnotz', []);
		for (const set of storyEncounterSets('notz', [])) expect(rt.has(set)).toBe(true);
		const withSide = storyEncounterSets('cob', ['carnevale_of_horrors']);
		expect(withSide.size).toBeGreaterThan(storyEncounterSets('cob', []).size);
	});
});
