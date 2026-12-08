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
		// Tracking only Chapter 1: no Chapter 2 step, and with campaigns hidden nothing left to ask in it.
		expect(newDatabaseSteps(with_({ tracked: 'one' }), false)).toEqual([
			'spoilers',
			'shows',
			'privacy',
			'products',
			'chapterOne',
			'standalones',
			'difficulty'
		]);
		expect(newDatabaseSteps(with_({ tracked: 'one', shows: 'cards' }), false)).toEqual([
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
				tracked: 'two',
				combineReturnTo: true,
				chapterTwoCardsOnly: true,
				showStandalones: false,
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
			combineReturnTo: true,
			chapterOneCardsOnly: false,
			chapterTwoCardsOnly: true,
			showStandalones: false,
			trackedDifficulties: ['hard']
		});
		expect(s.untrackedProducts).toContain(Product.RevisedCoreSet);
		// The old Core Set has no box of its own: it goes with the Revised one.
		expect(s.untrackedProducts).not.toContain(Product.CoreSet);
		expect(s.untrackedProducts).not.toContain(Product.CoreSet2026);
		expect(newDatabaseSettings(DEFAULTS, false).untrackedProducts).toEqual([]);
		expect(newDatabaseSettings(DEFAULTS, true)).not.toHaveProperty('showCampaigns');
		expect(newDatabaseSettings(DEFAULTS, false).trackCampaignStandalones).toBe(false);
		expect(
			newDatabaseSettings(with_({ trackCampaignStandalones: true }), false).trackCampaignStandalones
		).toBe(true);
		// Hiding the section still counts them, for their reward cards; there are no pages to split.
		const hidden = newDatabaseSettings(
			with_({
				showStandalones: false,
				trackCampaignStandalones: true,
				separateStandaloneMode: true
			}),
			false
		);
		expect([hidden.trackCampaignStandalones, hidden.separateStandaloneMode]).toEqual([true, false]);
	});
});
