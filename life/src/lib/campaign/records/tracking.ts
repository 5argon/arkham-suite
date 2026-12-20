/**
 * The Tracked Difficulty Level / Tracked Products settings as one record filter, applied once
 * before the meta and logs precompute so every aggregate sees only tracked plays. The cards segment
 * is not filtered: a play left out still played its decks.
 */
import { campaignToProductMap, type Campaign, type Product } from '@5argon/arkham-kohaku';
import type { CampaignRecord } from './campaign-record';
import { difficultyOf } from './play';
import { ALL_DIFFICULTIES, type Difficulty } from '../profile/profile-settings';

/** The tiers that count: every tier when none is ticked. */
export function trackedTierList(trackedDifficulties: Difficulty[]): Difficulty[] {
	return trackedDifficulties.length ? trackedDifficulties : [...ALL_DIFFICULTIES];
}

/** Empty `trackedDifficulties` tracks every tier. */
export function tierTracked(difficulty: string, trackedDifficulties: Difficulty[]): boolean {
	return (
		trackedDifficulties.length === 0 ||
		(trackedDifficulties as readonly string[]).includes(difficulty)
	);
}

/** A campaign counts when the product it comes in is tracked; `null` tracks every product. One no
 *  product holds (a standalone) always counts. */
export function campaignTracked(campaignCode: string, trackedProducts: Product[] | null): boolean {
	if (trackedProducts === null) return true;
	const product = campaignToProductMap[campaignCode as Campaign] as Product | undefined;
	return product === undefined || trackedProducts.includes(product);
}

export function filterTrackedRecords(
	records: CampaignRecord[],
	trackedDifficulties: Difficulty[],
	trackedProducts: Product[] | null
): CampaignRecord[] {
	return records.filter(
		(r) =>
			tierTracked(difficultyOf(r), trackedDifficulties) &&
			campaignTracked(r.campaignCode, trackedProducts)
	);
}
