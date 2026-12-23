/** Where a standalone scenario can be played: as a side-story inside a campaign or not, and at which
 *  difficulties. */
import { standaloneScenarios, standaloneSetup } from '@5argon/arkham-campaign-data';
import { ALL_DIFFICULTIES, type Difficulty } from '../profile/profile-settings';

const SIDE_STORIES: ReadonlySet<string> = new Set(
	standaloneScenarios()
		.filter((s) => s.sideStory)
		.map((s) => s.scenario)
);

/** Whether the scenario can also be played as a side-story inside a campaign: a Scenario Pack's, but
 *  The Labyrinths of Lunacy. A campaign scenario played standalone never is. */
export function playableAsSideStory(catalogue: string, scenario: string): boolean {
	return catalogue === 'side' && SIDE_STORIES.has(scenario);
}

/**
 * The difficulties a standalone scenario can be played at, in plays that count side-stories or not.
 * A Scenario Pack's Standalone Mode has the difficulties its setup offers (Curse of the Rougarou has
 * no Easy or Expert), and a side-story is played at its campaign's difficulty, so any. A campaign
 * scenario can be played without its Standalone Mode Instructions, at any. A difficulty it was played
 * at is kept, so that a play saved before stays in view.
 */
export function standaloneDifficulties(
	catalogue: string,
	scenario: string,
	withSideStories: boolean,
	played?: { byDifficulty: Record<string, number> }
): Difficulty[] {
	const anyDifficulty =
		catalogue !== 'side' || (withSideStories && playableAsSideStory(catalogue, scenario));
	const offered = anyDifficulty ? undefined : standaloneSetup(catalogue, scenario)?.difficulties;
	return ALL_DIFFICULTIES.filter(
		(d) => !offered || offered.includes(d) || (played?.byDifficulty[d] ?? 0) > 0
	);
}
