import { describe, expect, it } from 'vitest';
import { Product } from '@5argon/arkham-kohaku';
import {
	DEFAULT_NEW_DATABASE_ANSWERS as DEFAULTS,
	coverageQuestions,
	newDatabaseSettings,
	newDatabaseSteps,
	showsAnySection,
	type NewDatabaseAnswers
} from './new-database-settings';

const with_ = (patch: Partial<NewDatabaseAnswers>) => ({ ...DEFAULTS, ...patch });

describe('the new database questions', () => {
	it('walk every step by default', () => {
		expect(newDatabaseSteps(DEFAULTS)).toEqual([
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
		// A profile of player cards and investigators only: no standalone questions.
		expect(newDatabaseSteps(with_({ showCampaigns: false }))).toEqual([
			'spoilers',
			'difficulty',
			'shows',
			'privacy',
			'products',
			'coverage'
		]);
		// The tracked products never take Coverage Settings away.
		expect(newDatabaseSteps(with_({ tracked: 'one', showCampaigns: false }))).toContain('coverage');
		expect(newDatabaseSteps(with_({ tracked: 'two' }))).toContain('coverage');
		// Without the campaigns or an investigator's cards, it has nothing to ask.
		expect(
			newDatabaseSteps(with_({ showCampaigns: false, showInvestigators: false }))
		).not.toContain('coverage');
		expect(newDatabaseSteps(with_({ showCampaigns: false, showPlayerCards: false }))).toEqual([
			'spoilers',
			'difficulty',
			'shows',
			'privacy',
			'products'
		]);
	});

	it('ask Coverage Settings by what the profile shows', () => {
		expect(coverageQuestions(DEFAULTS)).toEqual({ returnTo: true, chapterCards: true });
		expect(coverageQuestions(with_({ showCampaigns: false }))).toEqual({
			returnTo: false,
			chapterCards: true
		});
		expect(coverageQuestions(with_({ showPlayerCards: false, showInvestigators: false }))).toEqual({
			returnTo: true,
			chapterCards: false
		});
		// An investigator's cards show only with both sections.
		expect(coverageQuestions(with_({ showPlayerCards: false })).chapterCards).toBe(false);
		expect(coverageQuestions(with_({ showInvestigators: false })).chapterCards).toBe(false);
	});

	it('need at least one section to go on', () => {
		expect(showsAnySection(DEFAULTS)).toBe(true);
		expect(showsAnySection(with_({ showCampaigns: false, showPlayerCards: false }))).toBe(true);
		expect(
			showsAnySection(
				with_({ showCampaigns: false, showPlayerCards: false, showInvestigators: false })
			)
		).toBe(false);
	});

	it('turn the answers into settings', () => {
		const s = newDatabaseSettings(
			with_({
				showCampaigns: false,
				showInvestigators: false,
				dates: 'year',
				tracked: 'two',
				combineReturnTo: false,
				chapterOneCardsOnly: false,
				showStandalones: false,
				trackChallenges: false,
				tiers: ['hard']
			})
		);
		expect(s).toMatchObject({
			showCampaigns: false,
			showPlayerCards: true,
			showInvestigators: false,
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
		expect(newDatabaseSettings(DEFAULTS).untrackedProducts).toEqual([]);
		expect(newDatabaseSettings(DEFAULTS)).toMatchObject({
			showCampaigns: true,
			showPlayerCards: true,
			showInvestigators: true
		});
		// Hiding the section still counts them, for their reward cards; there are no pages to split.
		const hidden = newDatabaseSettings(
			with_({ showStandalones: false, separateStandaloneMode: true })
		);
		expect(hidden.separateStandaloneMode).toBe(false);
	});
});
