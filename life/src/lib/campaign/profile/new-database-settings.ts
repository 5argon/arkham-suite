/**
 * The questions a new database asks before it is created, and the profile settings their answers
 * start it with. Every answer can be changed later in Compile Settings.
 */
import { Product } from '@5argon/arkham-kohaku';
import { chapterOf } from '$lib/campaign/decks/product-groups';
import type { DateDetail, Difficulty, ProfileSettings } from './profile-settings';

export type TrackedChapters = 'one' | 'two' | 'both';

export interface NewDatabaseAnswers {
	/** The Main Profile Sections it shows, at least one. */
	showCampaigns: boolean;
	showPlayerCards: boolean;
	showInvestigators: boolean;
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
	showCampaigns: true,
	showPlayerCards: true,
	showInvestigators: true,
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

/** Whether the answers show any Main Profile Section, which the wizard needs to go on. */
export function showsAnySection(a: NewDatabaseAnswers): boolean {
	return a.showCampaigns || a.showPlayerCards || a.showInvestigators;
}

/** What the Coverage Settings step asks, given what the profile shows: Return-to campaigns with the
 *  campaigns, and which chapter's player cards each chapter's investigators count with both the
 *  player cards and the investigators, as those widgets sit on an investigator's page. */
export function coverageQuestions(a: NewDatabaseAnswers): {
	returnTo: boolean;
	chapterCards: boolean;
} {
	return {
		returnTo: a.showCampaigns,
		chapterCards: a.showPlayerCards && a.showInvestigators
	};
}

/** The steps the answers so far lead through, in order. The spoiler warning comes first whatever
 *  the profile shows: the campaign archive shows every log entry and ending a campaign can have.
 *  The tracked difficulty levels follow it, asked before what the profile shows. Coverage Settings
 *  comes only when it has something to ask for the sections shown, whatever products are tracked.
 *  A player-cards-only build asks the same: a database made there is the one its owner keeps once
 *  campaigns open. */
export function newDatabaseSteps(a: NewDatabaseAnswers): NewDatabaseStep[] {
	const q = coverageQuestions(a);
	return [
		'spoilers',
		'difficulty',
		'shows',
		'privacy',
		'products',
		...(q.returnTo || q.chapterCards ? (['coverage'] as const) : []),
		...(a.showCampaigns ? (['standalones'] as const) : [])
	];
}

/** Every product of a chapter with a box of its own in Tracked Products, out or not. */
function chapterProducts(chapter: 1 | 2): Product[] {
	return Object.values(Product).filter((p) => chapterOf(p) === chapter && p !== Product.CoreSet);
}

/** The profile settings a new database starts with. */
export function newDatabaseSettings(a: NewDatabaseAnswers): Partial<ProfileSettings> {
	return {
		showCampaigns: a.showCampaigns,
		showPlayerCards: a.showPlayerCards,
		showInvestigators: a.showInvestigators,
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
