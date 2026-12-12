import { describe, expect, it } from 'vitest';
import type { DeckRecord } from '$lib/database/document';
import { earnedStoryCards } from './fill';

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
