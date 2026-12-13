import { describe, expect, it } from 'vitest';
import { Product } from '@5argon/arkham-kohaku';
import {
	DEFAULT_NEW_DATABASE_ANSWERS as DEFAULTS,
	coverageQuestions,
	newDatabaseSettings,
	newDatabaseSteps,
	type NewDatabaseAnswers
} from './new-database-settings';

const with_ = (patch: Partial<NewDatabaseAnswers>) => ({ ...DEFAULTS, ...patch });

describe('the new database questions', () => {
	it('walk every step by default', () => {
		expect(newDatabaseSteps(DEFAULTS, false)).toEqual([
			'spoilers',
			'difficulty',
			'shows',
			'privacy',
			'products',
			'coverage',
			'standalones'
		]);
	});

	it('skip what no longer matters', () => {
		// A profile of player cards only: no standalone questions.
		expect(newDatabaseSteps(with_({ shows: 'cards' }), false)).toEqual([
			'spoilers',
			'difficulty',
			'shows',
			'privacy',
			'products',
			'coverage'
		]);
		// The tracked products never take Coverage Settings away.
		expect(newDatabaseSteps(with_({ tracked: 'one', shows: 'cards' }), false)).toContain(
			'coverage'
		);
		expect(newDatabaseSteps(with_({ tracked: 'two' }), false)).toContain('coverage');
		// The player-cards-only build has no campaigns at all.
		expect(newDatabaseSteps(DEFAULTS, true)).toEqual(['privacy', 'products', 'coverage']);
	});

	it('ask Coverage Settings by what the profile shows', () => {
		expect(coverageQuestions(DEFAULTS, false)).toEqual({ returnTo: true, chapterCards: true });
		expect(coverageQuestions(with_({ shows: 'cards' }), false)).toEqual({
			returnTo: false,
			chapterCards: true
		});
		expect(coverageQuestions(with_({ shows: 'campaigns' }), false)).toEqual({
			returnTo: true,
			chapterCards: false
		});
		expect(coverageQuestions(DEFAULTS, true)).toEqual({ returnTo: false, chapterCards: true });
	});

	it('turn the answers into settings', () => {
		const s = newDatabaseSettings(
			with_({
				shows: 'cards',
				dates: 'year',
				tracked: 'two',
				combineReturnTo: false,
				chapterOneCardsOnly: false,
				showStandalones: false,
				trackChallenges: false,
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
			combineReturnTo: false,
			chapterOneCardsOnly: false,
			chapterTwoCardsOnly: true,
			showStandalones: false,
			trackChallenges: false,
			trackedDifficulties: ['hard']
		});
		expect(s.untrackedProducts).toContain(Product.RevisedCoreSet);
		// The old Core Set has no box of its own: it goes with the Revised one.
		expect(s.untrackedProducts).not.toContain(Product.CoreSet);
		expect(s.untrackedProducts).not.toContain(Product.CoreSet2026);
		expect(newDatabaseSettings(DEFAULTS, false).untrackedProducts).toEqual([]);
		expect(newDatabaseSettings(DEFAULTS, true)).not.toHaveProperty('showCampaigns');
		// Hiding the section still counts them, for their reward cards; there are no pages to split.
		const hidden = newDatabaseSettings(
			with_({ showStandalones: false, separateStandaloneMode: true }),
			false
		);
		expect(hidden.separateStandaloneMode).toBe(false);
	});
});
