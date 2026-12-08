/** Which product a standalone scenario comes in, and the group it is listed under. */
import {
	Product,
	convert,
	productChapterTwoScenarioPacks,
	productStandalone,
	productToStandaloneScenarios,
	type Campaign
} from '@5argon/arkham-kohaku';
import { CHALLENGES } from './side/challenges';

const PACK_OF = new Map<string, Product>(
	Object.entries(productToStandaloneScenarios).flatMap(([product, scenarios]) =>
		(scenarios ?? []).map((s) => [s as string, product as Product] as const)
	)
);
/** Remixes of a scenario: the Parallel Investigators challenges, and Enthralling Encore. */
const CHALLENGE_SCENARIOS = new Set([...CHALLENGES.map((c) => c.scenario), 'enthralling_encore']);

/** A joke release: never listed among the standalones a profile could play. */
export const JOKE_SCENARIOS: ReadonlySet<string> = new Set(['meddling_of_meowlathotep']);

/** The product a standalone scenario comes in: its Scenario Pack, Parallel Investigators for a
 *  Parallel Investigators challenge, a promotional release for the rest of the `side` catalogue
 *  (Enthralling Encore included), or the campaign of a campaign scenario played standalone (null when
 *  kohaku has none). */
export function standaloneProduct(catalogue: string, scenario: string): Product | null {
	if (catalogue !== 'side') {
		try {
			return convert.campaignToProduct(catalogue as Campaign);
		} catch {
			return null;
		}
	}
	if (scenario === 'ttn') return Product.TracesToNowhere;
	if (scenario === 'enthralling_encore') return Product.Promotional;
	if (CHALLENGE_SCENARIOS.has(scenario)) return Product.ParallelInvestigators;
	return PACK_OF.get(scenario) ?? Product.Promotional;
}

export type StandaloneGroup = 'packOne' | 'packTwo' | 'challenge' | 'promo' | 'campaign';
export const STANDALONE_GROUPS: readonly StandaloneGroup[] = [
	'packOne',
	'packTwo',
	'challenge',
	'promo',
	'campaign'
];

export function standaloneGroup(catalogue: string, scenario: string): StandaloneGroup {
	if (catalogue !== 'side') return 'campaign';
	if (CHALLENGE_SCENARIOS.has(scenario)) return 'challenge';
	const product = standaloneProduct(catalogue, scenario);
	if (!product || !productStandalone.includes(product)) return 'promo';
	return productChapterTwoScenarioPacks.includes(product) ? 'packTwo' : 'packOne';
}

/** The challenge scenarios in the Parallel cards' numbering: their scenario cards are 90004, 90011,
 *  90020, … and Enthralling Encore's 90094. */
const CHALLENGE_ORDER = [
	'read_or_die',
	'all_or_nothing',
	'bad_blood',
	'by_the_book',
	'red_tide_rising',
	'laid_to_rest',
	'relics_of_the_past',
	'enthralling_encore'
];

const PRODUCT_ORDER = Object.values(Product);
/** A sort key: challenge scenarios in the Parallel numbering, the rest in the release order of their
 *  products. */
export function standaloneRank(catalogue: string, scenario: string): number {
	const challenge = CHALLENGE_ORDER.indexOf(scenario);
	if (catalogue === 'side' && challenge >= 0) return challenge;
	const p = standaloneProduct(catalogue, scenario);
	return p ? PRODUCT_ORDER.indexOf(p) : PRODUCT_ORDER.length;
}
