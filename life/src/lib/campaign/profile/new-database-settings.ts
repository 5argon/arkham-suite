/**
 * The questions a new database asks before it is created, and the profile settings their answers
 * start it with. Every answer can be changed later in Compile Settings.
 */
import { Product } from '@5argon/arkham-kohaku';
import { chapterOf } from '$lib/campaign/decks/product-groups';
import { isReleased } from '$lib/campaign/utils/ownership';
import type {
	DateDetail,
	Difficulty,
	ProfileSettings,
	TrackedCampaignGroup
} from './profile-settings';

export type ProfileShows = 'cards' | 'campaigns' | 'both';
export type OwnedChapters = 'one' | 'two' | 'both';

export interface NewDatabaseAnswers {
	shows: ProfileShows;
	/** Shown in the compiled profile (not stripped). */
	campaignNames: boolean;
	deckNames: boolean;
	/** How much of the play dates it keeps. */
	dates: DateDetail;
	owned: OwnedChapters;
	trackChapterOne: boolean;
	trackChapterTwo: boolean;
	combineReturnTo: boolean;
	/** A Chapter 1 investigator counts only Chapter 1 player cards. */
	chapterOneCardsOnly: boolean;
	/** A Chapter 2 investigator counts only Chapter 2 player cards. */
	chapterTwoCardsOnly: boolean;
	trackStandalones: boolean;
	/** A campaign's own scenarios played in Standalone Mode. */
	trackCampaignStandalones: boolean;
	tiers: Difficulty[];
}

export const DEFAULT_NEW_DATABASE_ANSWERS: NewDatabaseAnswers = {
	shows: 'both',
	campaignNames: true,
	deckNames: true,
	dates: 'day',
	owned: 'both',
	trackChapterOne: true,
	trackChapterTwo: true,
	combineReturnTo: false,
	chapterOneCardsOnly: false,
	chapterTwoCardsOnly: false,
	trackStandalones: true,
	trackCampaignStandalones: false,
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

const ownsChapter = (owned: OwnedChapters, chapter: 1 | 2) =>
	owned === 'both' || owned === (chapter === 1 ? 'one' : 'two');

/** What each chapter step asks, given the answers so far; a step that asks nothing is skipped. */
export function chapterQuestions(
	a: NewDatabaseAnswers,
	chapter: 1 | 2,
	playerCardsOnly: boolean
): { campaigns: boolean; returnTo: boolean; otherChapterCards: boolean } {
	const campaigns = !playerCardsOnly && a.shows !== 'cards';
	const cards = a.shows !== 'campaigns';
	const tracked = chapter === 1 ? a.trackChapterOne : a.trackChapterTwo;
	return {
		campaigns,
		returnTo: campaigns && chapter === 1 && tracked,
		otherChapterCards: cards && ownsChapter(a.owned, chapter === 1 ? 2 : 1)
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
		return ownsChapter(a.owned, chapter) && (q.campaigns || q.otherChapterCards);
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

/** Every released product of a chapter. */
function chapterProducts(chapter: 1 | 2): Product[] {
	return Object.values(Product).filter((p) => isReleased(p) && chapterOf(p) === chapter);
}

/** The profile settings a new database starts with. A player-cards-only build has no campaigns to
 *  show or hide, so it leaves those alone. */
export function newDatabaseSettings(
	a: NewDatabaseAnswers,
	playerCardsOnly: boolean
): Partial<ProfileSettings> {
	const groups: TrackedCampaignGroup[] = [];
	if (a.trackChapterOne) groups.push('chapterOne');
	if (a.trackChapterTwo) groups.push('chapterTwo');
	return {
		...(playerCardsOnly
			? {}
			: { showCampaigns: a.shows !== 'cards', showPlayerCards: a.shows !== 'campaigns' }),
		stripCampaignNames: !a.campaignNames,
		stripDeckNames: !a.deckNames,
		dateDetail: a.dates,
		ownedProducts: a.owned === 'both' ? null : chapterProducts(a.owned === 'one' ? 1 : 2),
		trackedCampaignGroups: groups,
		combineReturnTo: a.combineReturnTo,
		chapterOneCardsOnly: a.chapterOneCardsOnly,
		chapterTwoCardsOnly: a.chapterTwoCardsOnly,
		trackStandalones: a.trackStandalones,
		trackCampaignStandalones: a.trackStandalones && a.trackCampaignStandalones,
		trackedDifficulties: [...a.tiers]
	};
}
