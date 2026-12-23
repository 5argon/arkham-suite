import { describe, expect, it } from 'vitest';
import type { StandaloneTile } from '../outcomes/standalone-overview';
import { AZIZA_STEER_REWARD_CODE, STANDALONE_CATALOGUE } from '../rewards/reward-defs';
import { emptyTally } from '../utils/tally';
import { standaloneKey } from './define';
import { CARNEVALE_RULES, ROUGAROU_RULES } from './side/bayou-and-carnevale';
import { BLOB_ELSE_RULES } from './side/blob';
import { WOG_RULES } from './side/epic-multiplayer';
import { standaloneCardGroups } from './standalone-cards';
import { standaloneGroup } from './standalone-product';
import { TTN_RULES } from './ttn';

const tile = (scenario: string): StandaloneTile => ({
	key: standaloneKey('side', scenario),
	catalogue: 'side',
	scenario,
	name: scenario,
	group: standaloneGroup(scenario),
	stat: null,
	difficulties: []
});

describe('the cards of every standalone', () => {
	it("lists each standalone's cards then its reward, by the release date of their products", () => {
		const earned = { ...emptyTally(), total: 2, byDifficulty: { standard: 2 } };
		const rougarou = ROUGAROU_RULES.scenario;
		const groups = standaloneCardGroups(
			[
				tile(TTN_RULES.scenario),
				tile(CARNEVALE_RULES.scenario),
				tile(rougarou),
				tile('read_or_die')
			],
			{ [standaloneKey('side', rougarou)]: { cards: { [ROUGAROU_RULES.cards![0].code]: earned } } },
			[
				{
					code: AZIZA_STEER_REWARD_CODE,
					catalogue: STANDALONE_CATALOGUE,
					scenario: TTN_RULES.scenario,
					earned: emptyTally(),
					difficulties: [],
					firstDate: null
				}
			]
		);
		// A challenge scenario has no cards of its own, so it is left out.
		expect(groups.map((g) => g.tile.scenario)).toEqual([
			rougarou,
			CARNEVALE_RULES.scenario,
			TTN_RULES.scenario
		]);
		expect(groups[0].cards.map((c) => [c.code, c.tally?.total ?? null])).toEqual(
			ROUGAROU_RULES.cards!.map((c, i) => [c.code, i === 0 ? 2 : null])
		);
		expect(groups[2].cards.map((c) => c.code)).toEqual([AZIZA_STEER_REWARD_CODE]);
	});

	it('goes by release date, not by where a product sits in the product list', () => {
		// The Blob That Ate Everything ELSE! (2023) is listed beside the first Blob (2020).
		const groups = standaloneCardGroups(
			[tile(BLOB_ELSE_RULES.scenario), tile(WOG_RULES.scenario)],
			{},
			[]
		);
		expect(groups.map((g) => g.tile.scenario)).toEqual([
			WOG_RULES.scenario,
			BLOB_ELSE_RULES.scenario
		]);
	});
});
