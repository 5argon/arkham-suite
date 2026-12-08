import { describe, expect, it } from 'vitest';
import { Product } from '@5argon/arkham-kohaku';
import {
	DEFAULT_NEW_DATABASE_ANSWERS as DEFAULTS,
	newDatabaseSettings,
	newDatabaseSteps,
	type NewDatabaseAnswers
} from './new-database-settings';

const with_ = (patch: Partial<NewDatabaseAnswers>) => ({ ...DEFAULTS, ...patch });

describe('the new database questions', () => {
	it('walk every step by default', () => {
		expect(newDatabaseSteps(DEFAULTS, false)).toEqual([
			'spoilers',
			'shows',
			'privacy',
			'products',
			'chapterOne',
			'chapterTwo',
			'standalones',
			'difficulty'
		]);
	});

	it('skip what no longer matters', () => {
		// A profile of player cards only: no campaign questions; the chapter steps ask about cards.
		expect(newDatabaseSteps(with_({ shows: 'cards' }), false)).toEqual([
			'spoilers',
			'shows',
			'privacy',
			'products',
			'chapterOne',
			'chapterTwo'
		]);
		// Owning only Chapter 1: no Chapter 2 step, and with campaigns hidden nothing left to ask in it.
		expect(newDatabaseSteps(with_({ owned: 'one' }), false)).toEqual([
			'spoilers',
			'shows',
			'privacy',
			'products',
			'chapterOne',
			'standalones',
			'difficulty'
		]);
		expect(newDatabaseSteps(with_({ owned: 'one', shows: 'cards' }), false)).toEqual([
			'spoilers',
			'shows',
			'privacy',
			'products'
		]);
		// The player-cards-only build has no campaigns at all.
		expect(newDatabaseSteps(DEFAULTS, true)).toEqual([
			'privacy',
			'products',
			'chapterOne',
			'chapterTwo'
		]);
	});

	it('turn the answers into settings', () => {
		const s = newDatabaseSettings(
			with_({
				shows: 'cards',
				dates: 'year',
				owned: 'two',
				trackChapterOne: false,
				combineReturnTo: true,
				chapterTwoCardsOnly: true,
				trackStandalones: false,
				tiers: ['hard']
			}),
			false
		);
		expect(s).toMatchObject({
			showCampaigns: false,
			showPlayerCards: true,
			stripCampaignNames: false,
			stripDeckNames: false,
			dateDetail: 'year',
			trackedCampaignGroups: ['chapterTwo'],
			combineReturnTo: true,
			chapterOneCardsOnly: false,
			chapterTwoCardsOnly: true,
			trackStandalones: false,
			trackedDifficulties: ['hard']
		});
		expect(s.ownedProducts).toContain(Product.CoreSet2026);
		expect(s.ownedProducts).not.toContain(Product.RevisedCoreSet);
		expect(newDatabaseSettings(DEFAULTS, false).ownedProducts).toBeNull();
		expect(newDatabaseSettings(DEFAULTS, true)).not.toHaveProperty('showCampaigns');
		expect(newDatabaseSettings(DEFAULTS, false).trackCampaignStandalones).toBe(false);
		expect(
			newDatabaseSettings(with_({ trackCampaignStandalones: true }), false).trackCampaignStandalones
		).toBe(true);
		// Ignoring standalones ignores these too.
		expect(
			newDatabaseSettings(with_({ trackStandalones: false, trackCampaignStandalones: true }), false)
				.trackCampaignStandalones
		).toBe(false);
	});
});
