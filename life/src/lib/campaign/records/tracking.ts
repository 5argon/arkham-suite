/**
 * The Tracked Difficulty Tiers / Tracked Campaign Groups settings as one record filter, applied
 * once before the meta and logs precompute so every aggregate sees only tracked plays. The cards
 * segment is not filtered: difficulty doesn't change which cards were played.
 */
import type { CampaignRecord } from './campaign-record';
import { difficultyOf } from './play';
import { campaignGroupOf } from '../utils/campaign-group';
import {
	ALL_DIFFICULTIES,
	type Difficulty,
	type TrackedCampaignGroup
} from '../profile/profile-settings';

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

/** Ungrouped campaigns (standalones, anything outside the three chapters) always pass; a Return-to
 *  box goes with Chapter One. */
export function groupTracked(campaignCode: string, trackedGroups: TrackedCampaignGroup[]): boolean {
	const g = campaignGroupOf(campaignCode);
	return g === null || trackedGroups.includes(g === 'chapterOneReturnTo' ? 'chapterOne' : g);
}

export function filterTrackedRecords(
	records: CampaignRecord[],
	trackedDifficulties: Difficulty[],
	trackedGroups: TrackedCampaignGroup[]
): CampaignRecord[] {
	return records.filter(
		(r) =>
			tierTracked(difficultyOf(r), trackedDifficulties) &&
			groupTracked(r.campaignCode, trackedGroups)
	);
}
