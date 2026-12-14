/**
 * The questions a new database asks before it is created, and the profile settings their answers
 * start it with. Every answer can be changed later in Compile Settings.
 */
import { Product } from '@5argon/arkham-kohaku';
import { chapterOf } from '$lib/campaign/decks/product-groups';
import type { DateDetail, Difficulty, ProfileSettings } from './profile-settings';

export type ProfileShows = 'cards' | 'campaigns' | 'both';
export type TrackedChapters = 'one' | 'two' | 'both';

export interface NewDatabaseAnswers {
	shows: ProfileShows;
	/** Shown in the compiled profile (not stripped). */
	campaignNames: boolean;
	deckNames: boolean;
	/** How much of the play dates it keeps. */
	dates: DateDetail;
	/** The chapters whose products are tracked. */
	tracked: TrackedChapters;
	combineReturnTo: boolean;
	/** A Chapter 1 investigator counts only Chapter 1 player cards. */
	chapterOneCardsOnly: boolean;
	/** A Chapter 2 investigator counts only Chapter 2 player cards. */
	chapterTwoCardsOnly: boolean;
	showStandalones: boolean;
	/** Standalone Mode plays counted apart from side stories too. */
	separateStandaloneMode: boolean;
	/** The challenge scenarios listed, with the products they come with tracked. */
	trackChallenges: boolean;
	tiers: Difficulty[];
}

export const DEFAULT_NEW_DATABASE_ANSWERS: NewDatabaseAnswers = {
	shows: 'both',
	campaignNames: true,
	deckNames: true,
	dates: 'day',
	tracked: 'both',
	combineReturnTo: true,
	chapterOneCardsOnly: true,
	chapterTwoCardsOnly: true,
	showStandalones: true,
	separateStandaloneMode: false,
	trackChallenges: true,
	tiers: ['standard', 'hard']
};

export type NewDatabaseStep =
	'spoilers' | 'shows' | 'privacy' | 'products' | 'coverage' | 'standalones' | 'difficulty';

/** What the Coverage Settings step asks, given what the profile shows: Return-to campaigns with the
 *  campaigns, and which chapter's player cards each chapter's investigators count with the cards. */
export function coverageQuestions(a: NewDatabaseAnswers): {
	returnTo: boolean;
	chapterCards: boolean;
} {
	return {
		returnTo: a.shows !== 'cards',
		chapterCards: a.shows !== 'campaigns'
	};
}

/** The steps the answers so far lead through, in order. The spoiler warning comes first whatever
 *  the profile shows: the campaign archive shows every log entry and ending a campaign can have.
 *  The tracked difficulty levels follow it, asked before what the profile shows. Coverage Settings
 *  always has something to ask, whatever products are tracked. A player-cards-only build asks the
 *  same: a database made there is the one its owner keeps once campaigns open. */
export function newDatabaseSteps(a: NewDatabaseAnswers): NewDatabaseStep[] {
	const campaigns = a.shows !== 'cards';
	return [
		'spoilers',
		'difficulty',
		'shows',
		'privacy',
		'products',
		'coverage',
		...(campaigns ? (['standalones'] as const) : [])
	];
}

/** Every product of a chapter with a box of its own in Tracked Products, out or not. */
function chapterProducts(chapter: 1 | 2): Product[] {
	return Object.values(Product).filter((p) => chapterOf(p) === chapter && p !== Product.CoreSet);
}

/** The profile settings a new database starts with. */
export function newDatabaseSettings(a: NewDatabaseAnswers): Partial<ProfileSettings> {
	return {
		showCampaigns: a.shows !== 'cards',
		showPlayerCards: a.shows !== 'campaigns',
		stripCampaignNames: !a.campaignNames,
		stripDeckNames: !a.deckNames,
		dateDetail: a.dates,
		// Tracking one chapter unticks the other's products, those announced included.
		untrackedProducts: a.tracked === 'both' ? [] : chapterProducts(a.tracked === 'one' ? 2 : 1),
		combineReturnTo: a.combineReturnTo,
		chapterOneCardsOnly: a.chapterOneCardsOnly,
		chapterTwoCardsOnly: a.chapterTwoCardsOnly,
		showStandalones: a.showStandalones,
		separateStandaloneMode: a.showStandalones && a.separateStandaloneMode,
		trackChallenges: a.trackChallenges,
		trackedDifficulties: [...a.tiers]
	};
}
