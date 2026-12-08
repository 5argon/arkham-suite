/** The standalone scenarios the Standalones home page lists: every one played, and every official
 *  one of a tracked product not played yet, by group then in release order. A joke release is never
 *  listed, played or not, and the challenge scenarios only while they are tracked. */
import { standaloneScenarios } from '@5argon/arkham-campaign-data';
import type { Product } from '@5argon/arkham-kohaku';
import { standaloneKey } from '../standalones/define';
import {
	JOKE_SCENARIOS,
	STANDALONE_GROUPS,
	isChallengeScenario,
	standaloneGroup,
	standaloneProduct,
	standaloneRank,
	type StandaloneGroup
} from '../standalones/standalone-product';
import { isCardTracked } from '../utils/ownership';
import type { StandaloneArchiveStat } from './standalone-archives';

export interface StandaloneTile {
	/** Its page key (`side.ttn`). */
	key: string;
	catalogue: string;
	scenario: string;
	name: string;
	group: StandaloneGroup;
	/** Null when not played. */
	stat: StandaloneArchiveStat | null;
}

export function standaloneTiles(
	stats: readonly StandaloneArchiveStat[],
	trackedProducts: Product[] | null,
	trackChallenges = true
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
			group: standaloneGroup(s.catalogueCode, s.scenario),
			stat: s
		});
	}
	for (const s of standaloneScenarios()) {
		if (JOKE_SCENARIOS.has(s.scenario)) continue;
		if (!trackChallenges && isChallengeScenario(s.code, s.scenario)) continue;
		const key = standaloneKey(s.code, s.scenario);
		if (
			tiles.has(key) ||
			!isCardTracked(standaloneProduct(s.code, s.scenario) ?? undefined, trackedProducts)
		)
			continue;
		tiles.set(key, {
			key,
			catalogue: s.code,
			scenario: s.scenario,
			name: s.name,
			group: standaloneGroup(s.code, s.scenario),
			stat: null
		});
	}
	return [...tiles.values()].sort(
		(a, b) =>
			STANDALONE_GROUPS.indexOf(a.group) - STANDALONE_GROUPS.indexOf(b.group) ||
			standaloneRank(a.catalogue, a.scenario) - standaloneRank(b.catalogue, b.scenario) ||
			a.name.localeCompare(b.name)
	);
}
