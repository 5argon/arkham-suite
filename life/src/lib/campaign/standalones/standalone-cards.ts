/** The cards the standalones can add to a deck, scenario by scenario: the story assets and other cards
 *  a page lists, and the campaign reward card a scenario grants. */
import { productReleaseDate, type Product } from '@5argon/arkham-kohaku';
import type { StandaloneTile } from '../outcomes/standalone-overview';
import type { RewardUnlock } from '../rewards/rewards';
import { STANDALONE_CATALOGUE } from '../rewards/reward-defs';
import type { Tally } from '../utils/tally';
import type { StandalonePageBlob } from './define';
import { STANDALONE_RULES } from './rules-registry';
import { standaloneProduct, standaloneRank } from './standalone-product';

/** One card a standalone can earn, with the plays that earned it (null: none counted). */
export interface EarnableCard {
	code: string;
	tally: Tally | null;
	/** The card it comes from (a mission, a prop), named in its hover. */
	from?: string;
}

/** One standalone's cards, under its tile. */
export interface StandaloneCardGroup {
	tile: StandaloneTile;
	cards: EarnableCard[];
}

/** A page's own cards, with the tallies of its blob. */
export function pageCards(
	key: string,
	tallies: Record<string, Tally> | null | undefined
): EarnableCard[] {
	return (STANDALONE_RULES[key]?.cards ?? []).map((r) => ({
		code: r.code,
		tally: tallies?.[r.code] ?? null,
		...(r.from ? { from: r.from } : {})
	}));
}

const RELEASE: Partial<Record<Product, string>> = productReleaseDate;
/** Its product's release date; a product without one goes last. */
const releaseOf = (t: StandaloneTile): string => {
	const p = standaloneProduct(t.catalogue, t.scenario);
	return (p && RELEASE[p]) || '9999';
};

/** Every listed standalone that can earn a card, by the release date of its product: its page's
 *  cards, then its reward card. */
export function standaloneCardGroups(
	tiles: readonly StandaloneTile[],
	bespoke: Readonly<Record<string, unknown>>,
	rewards: readonly RewardUnlock[]
): StandaloneCardGroup[] {
	return tiles
		.map((tile): StandaloneCardGroup => {
			const blob = bespoke[tile.key] as StandalonePageBlob | undefined;
			const reward = rewards.find(
				(r) => r.catalogue === STANDALONE_CATALOGUE && r.scenario === tile.scenario
			);
			return {
				tile,
				cards: [
					...pageCards(tile.key, blob?.cards),
					...(reward ? [{ code: reward.code, tally: reward.earned }] : [])
				]
			};
		})
		.filter((g) => g.cards.length)
		.sort(
			(a, b) =>
				releaseOf(a.tile).localeCompare(releaseOf(b.tile)) ||
				standaloneRank(a.tile.scenario) - standaloneRank(b.tile.scenario) ||
				a.tile.name.localeCompare(b.tile.name)
		);
}
