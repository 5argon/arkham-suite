/** The standalone scenarios the Standalones home page lists: every one played, and every official
 *  one not played yet whose products are all tracked (a challenge scenario's include the box it
 *  remixes), by group then in release order. A joke release is never listed, played or not, and the
 *  challenge scenarios only while they are tracked. */
import { standaloneScenarios } from '@5argon/arkham-campaign-data';
import type { Product } from '@5argon/arkham-kohaku';
import type { Difficulty } from '../profile/profile-settings';
import { standaloneKey } from '../standalones/define';
import { standaloneDifficulties } from '../standalones/standalone-difficulties';
import {
	JOKE_SCENARIOS,
	STANDALONE_GROUPS,
	isChallengeScenario,
	standaloneGroup,
	standaloneProducts,
	standaloneRank,
	type StandaloneGroup
} from '../standalones/standalone-product';
import { isCardTracked } from '../utils/ownership';
import type { StandaloneArchiveStat } from './standalone-archives';

export interface StandaloneTile {
	/** Its page key (`side.the_eternal_slumber`). */
	key: string;
	catalogue: string;
	scenario: string;
	name: string;
	group: StandaloneGroup;
	/** Null when not played. */
	stat: StandaloneArchiveStat | null;
	/** What it can be played at, in these plays (`standaloneDifficulties`). */
	difficulties: Difficulty[];
}

/** `withSideStories`: the stats count side-story plays too. */
export function standaloneTiles(
	stats: readonly StandaloneArchiveStat[],
	trackedProducts: Product[] | null,
	trackChallenges = true,
	withSideStories = true
): StandaloneTile[] {
	const tiles = new Map<string, StandaloneTile>();
	for (const s of stats) {
		if (JOKE_SCENARIOS.has(s.scenario)) continue;
		const key = standaloneKey(s.catalogueCode, s.scenario);
		tiles.set(key, {
			key,
			catalogue: s.catalogueCode,
			scenario: s.scenario,
			name: s.name,
			group: standaloneGroup(s.scenario),
			stat: s,
			difficulties: standaloneDifficulties(s.catalogueCode, s.scenario, withSideStories, s.plays)
		});
	}
	for (const s of standaloneScenarios()) {
		if (JOKE_SCENARIOS.has(s.scenario)) continue;
		if (!trackChallenges && isChallengeScenario(s.code, s.scenario)) continue;
		const key = standaloneKey(s.code, s.scenario);
		if (
			tiles.has(key) ||
			!standaloneProducts(s.code, s.scenario).every((p) => isCardTracked(p, trackedProducts))
		)
			continue;
		tiles.set(key, {
			key,
			catalogue: s.code,
			scenario: s.scenario,
			name: s.name,
			group: standaloneGroup(s.scenario),
			stat: null,
			difficulties: standaloneDifficulties(s.code, s.scenario, withSideStories)
		});
	}
	return [...tiles.values()].sort(
		(a, b) =>
			STANDALONE_GROUPS.indexOf(a.group) - STANDALONE_GROUPS.indexOf(b.group) ||
			standaloneRank(a.scenario) - standaloneRank(b.scenario) ||
			a.name.localeCompare(b.name)
	);
}
