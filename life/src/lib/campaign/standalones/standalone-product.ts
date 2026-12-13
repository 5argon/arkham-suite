/** Which product a standalone scenario comes in, and the group it is listed under. */
import {
	EncounterSet,
	Product,
	productChapterTwoScenarioPacks,
	productStandalone,
	productToStandaloneScenarios
} from '@5argon/arkham-kohaku';
import { CHALLENGES } from './side/challenges';

const PACK_OF = new Map<string, Product>(
	Object.entries(productToStandaloneScenarios).flatMap(([product, scenarios]) =>
		(scenarios ?? []).map((s) => [s as string, product as Product] as const)
	)
);
/** Chapter 2's challenge scenarios, each a remix of a Core Set 2026 scenario: Where There's Smoke,
 *  There's Fire (Week of Arkham Horror 2026). */
const CHALLENGES_CHAPTER_TWO: ReadonlySet<string> = new Set(['where_theres_smoke_theres_fire']);
/** Remixes of a scenario: the Parallel Investigators challenges, Enthralling Encore and Chapter 2's. */
const CHALLENGE_SCENARIOS = new Set([
	...CHALLENGES.map((c) => c.scenario),
	'enthralling_encore',
	...CHALLENGES_CHAPTER_TWO
]);

/** A remix of a scenario: Chapter 1's and Chapter 2's challenge scenarios. */
export const isChallengeScenario = (catalogue: string, scenario: string): boolean =>
	catalogue === 'side' && CHALLENGE_SCENARIOS.has(scenario);

/** A joke release: never listed among the standalones a profile could play. */
export const JOKE_SCENARIOS: ReadonlySet<string> = new Set(['meddling_of_meowlathotep']);

/** The product a standalone scenario of the `side` catalogue comes in: its Scenario Pack, Parallel
 *  Investigators for a Parallel Investigators challenge, Core Set 2026 for a Chapter 2 challenge (it
 *  remixes that box's cards), or a promotional release for the rest (Enthralling Encore included).
 *  Null for any other catalogue. */
export function standaloneProduct(catalogue: string, scenario: string): Product | null {
	if (catalogue !== 'side') return null;
	if (scenario === 'enthralling_encore') return Product.Promotional;
	if (CHALLENGES_CHAPTER_TWO.has(scenario)) return Product.CoreSet2026;
	if (CHALLENGE_SCENARIOS.has(scenario)) return Product.ParallelInvestigators;
	return PACK_OF.get(scenario) ?? Product.Promotional;
}

/** The boxes a challenge scenario takes its encounter sets from, tracked besides the product it
 *  comes with before an unplayed one is listed. */
const CHALLENGE_NEEDS: Readonly<Record<string, readonly Product[]>> = {
	read_or_die: [Product.TheDunwichLegacyCampaignExpansion],
	all_or_nothing: [Product.TheDunwichLegacyCampaignExpansion],
	by_the_book: [Product.RevisedCoreSet],
	red_tide_rising: [Product.TheInnsmouthConspiracyCampaignExpansion],
	bad_blood: [Product.TheForgottenAgeCampaignExpansion],
	laid_to_rest: [Product.TheCircleUndoneCampaignExpansion],
	relics_of_the_past: [Product.TheForgottenAgeCampaignExpansion],
	enthralling_encore: [Product.ThePathToCarcosaCampaignExpansion]
};

/** The scenario each Chapter 1 challenge scenario remixes, as its encounter set. */
const CHALLENGE_REMIXES: Readonly<Record<string, EncounterSet>> = {
	read_or_die: EncounterSet.ExtracurricularActivity,
	all_or_nothing: EncounterSet.TheHouseAlwaysWins,
	by_the_book: EncounterSet.TheMidnightMasks,
	bad_blood: EncounterSet.ThreadsOfFate,
	red_tide_rising: EncounterSet.TheVanishingOfElinaHarper,
	laid_to_rest: EncounterSet.TheWagesOfSin,
	relics_of_the_past: EncounterSet.TheDoomOfEztli,
	enthralling_encore: EncounterSet.CurtainCall
};

/** The encounter set of the scenario a challenge scenario remixes. Null for the rest, and for Where
 *  There's Smoke, There's Fire, whose own icon is already the one it remixes. */
export const challengeRemixSet = (catalogue: string, scenario: string): EncounterSet | null =>
	(catalogue === 'side' && CHALLENGE_REMIXES[scenario]) || null;

/** Every product a standalone scenario needs tracked to be listed unplayed: the one it comes in
 *  (undefined outside the `side` catalogue), and for a challenge scenario the boxes it remixes. */
export function standaloneProducts(catalogue: string, scenario: string): (Product | undefined)[] {
	const own = standaloneProduct(catalogue, scenario);
	if (!own) return [undefined];
	return [own, ...(CHALLENGE_NEEDS[scenario] ?? [])];
}

export type StandaloneGroup = 'packOne' | 'packTwo' | 'challengeOne' | 'challengeTwo' | 'promo';
export const STANDALONE_GROUPS: readonly StandaloneGroup[] = [
	'packOne',
	'packTwo',
	'challengeOne',
	'challengeTwo',
	'promo'
];

export function standaloneGroup(scenario: string): StandaloneGroup {
	if (CHALLENGE_SCENARIOS.has(scenario))
		return CHALLENGES_CHAPTER_TWO.has(scenario) ? 'challengeTwo' : 'challengeOne';
	const product = standaloneProduct('side', scenario);
	if (!product || !productStandalone.includes(product)) return 'promo';
	return productChapterTwoScenarioPacks.includes(product) ? 'packTwo' : 'packOne';
}

/** The challenge scenarios in the Parallel cards' numbering: their scenario cards are 90004, 90011,
 *  90020, … and Enthralling Encore's 90094; then Chapter 2's in release order. */
const CHALLENGE_ORDER = [
	'read_or_die',
	'all_or_nothing',
	'bad_blood',
	'by_the_book',
	'red_tide_rising',
	'laid_to_rest',
	'relics_of_the_past',
	'enthralling_encore',
	'where_theres_smoke_theres_fire'
];

const PRODUCT_ORDER = Object.values(Product);
/** A sort key: challenge scenarios in the Parallel numbering, the rest in the release order of their
 *  products. */
export function standaloneRank(scenario: string): number {
	const challenge = CHALLENGE_ORDER.indexOf(scenario);
	if (challenge >= 0) return challenge;
	const p = standaloneProduct('side', scenario);
	return p ? PRODUCT_ORDER.indexOf(p) : PRODUCT_ORDER.length;
}
