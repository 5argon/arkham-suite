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
	/** A campaign's own scenarios played in Standalone Mode. */
	trackCampaignStandalones: boolean;
	/** Standalone Mode plays counted apart from side stories too. */
	separateStandaloneMode: boolean;
	tiers: Difficulty[];
}

export const DEFAULT_NEW_DATABASE_ANSWERS: NewDatabaseAnswers = {
	shows: 'both',
	campaignNames: true,
	deckNames: true,
	dates: 'day',
	tracked: 'both',
	combineReturnTo: false,
	chapterOneCardsOnly: false,
	chapterTwoCardsOnly: false,
	showStandalones: true,
	trackCampaignStandalones: false,
	separateStandaloneMode: false,
	tiers: ['standard', 'hard']
};

export type NewDatabaseStep =
	| 'spoilers'
	| 'shows'
	| 'privacy'
	| 'products'
	| 'chapterOne'
	| 'chapterTwo'
	| 'standalones'
	| 'difficulty';

const tracksChapter = (tracked: TrackedChapters, chapter: 1 | 2) =>
	tracked === 'both' || tracked === (chapter === 1 ? 'one' : 'two');

/** What each chapter step asks, given the answers so far; a step that asks nothing is skipped. */
export function chapterQuestions(
	a: NewDatabaseAnswers,
	chapter: 1 | 2,
	playerCardsOnly: boolean
): { returnTo: boolean; otherChapterCards: boolean } {
	const campaigns = !playerCardsOnly && a.shows !== 'cards';
	const cards = a.shows !== 'campaigns';
	return {
		returnTo: campaigns && chapter === 1,
		otherChapterCards: cards && tracksChapter(a.tracked, chapter === 1 ? 2 : 1)
	};
}

/** The steps the answers so far lead through, in order. The spoiler warning comes first whatever
 *  the profile shows: the campaign archive shows every log entry and ending a campaign can have. A
 *  player-cards-only build has no campaign archive, so it skips both. */
export function newDatabaseSteps(
	a: NewDatabaseAnswers,
	playerCardsOnly: boolean
): NewDatabaseStep[] {
	const campaigns = !playerCardsOnly && a.shows !== 'cards';
	const asks = (chapter: 1 | 2) => {
		const q = chapterQuestions(a, chapter, playerCardsOnly);
		return tracksChapter(a.tracked, chapter) && (q.returnTo || q.otherChapterCards);
	};
	return [
		...(playerCardsOnly ? [] : (['spoilers', 'shows'] as const)),
		'privacy',
		'products',
		...(asks(1) ? (['chapterOne'] as const) : []),
		...(asks(2) ? (['chapterTwo'] as const) : []),
		...(campaigns ? (['standalones', 'difficulty'] as const) : [])
	];
}

/** Every product of a chapter with a box of its own in Tracked Products, out or not. */
function chapterProducts(chapter: 1 | 2): Product[] {
	return Object.values(Product).filter((p) => chapterOf(p) === chapter && p !== Product.CoreSet);
}

/** The profile settings a new database starts with. A player-cards-only build has no campaigns to
 *  show or hide, so it leaves those alone. */
export function newDatabaseSettings(
	a: NewDatabaseAnswers,
	playerCardsOnly: boolean
): Partial<ProfileSettings> {
	return {
		...(playerCardsOnly
			? {}
			: { showCampaigns: a.shows !== 'cards', showPlayerCards: a.shows !== 'campaigns' }),
		stripCampaignNames: !a.campaignNames,
		stripDeckNames: !a.deckNames,
		dateDetail: a.dates,
		// Tracking one chapter unticks the other's products, those announced included.
		untrackedProducts: a.tracked === 'both' ? [] : chapterProducts(a.tracked === 'one' ? 2 : 1),
		combineReturnTo: a.combineReturnTo,
		chapterOneCardsOnly: a.chapterOneCardsOnly,
		chapterTwoCardsOnly: a.chapterTwoCardsOnly,
		showStandalones: a.showStandalones,
		trackCampaignStandalones: a.trackCampaignStandalones,
		separateStandaloneMode: a.showStandalones && a.separateStandaloneMode,
		trackedDifficulties: [...a.tiers]
	};
}
