import { describe, expect, it } from 'vitest';
import {
	campaignToProductMap,
	chapterOneCampaigns,
	chapterTwoSmallCampaigns,
	Product
} from '@5argon/arkham-kohaku';
import type { CampaignRecord } from './campaign-record';
import { campaignTracked, filterTrackedRecords, tierTracked } from './tracking';

// Real campaign codes from kohaku so the product lookup is exercised end-to-end.
const ch1 = chapterOneCampaigns[0];
const ch2 = chapterTwoSmallCampaigns[0];
const ungrouped = 'standalone_not_a_chapter';

const rec = (campaignCode: string, difficulty: string): CampaignRecord =>
	({ campaignCode, recorded: { difficulty } }) as unknown as CampaignRecord;

describe('tierTracked', () => {
	it('empty trackedDifficulties tracks every tier', () => {
		expect(tierTracked('expert', [])).toBe(true);
		expect(tierTracked('easy', [])).toBe(true);
	});
	it('non-empty trackedDifficulties is membership', () => {
		expect(tierTracked('hard', ['standard', 'hard'])).toBe(true);
		expect(tierTracked('expert', ['standard', 'hard'])).toBe(false);
	});
});

describe('campaignTracked', () => {
	it('every campaign counts when every product is tracked', () => {
		expect(campaignTracked(ch1, null)).toBe(true);
	});
	it('a campaign counts only when its product is tracked', () => {
		expect(campaignTracked(ch2, [campaignToProductMap[ch2]])).toBe(true);
		expect(campaignTracked(ch2, [campaignToProductMap[ch1]])).toBe(false);
	});
	it('a Return-to box goes with its own product, not its original', () => {
		expect(campaignTracked('rtdwl', [Product.TheDunwichLegacyCampaignExpansion])).toBe(false);
		expect(campaignTracked('rtdwl', [Product.ReturnToTheDunwichLegacy])).toBe(true);
	});
	it('a campaign no product holds (a standalone) always counts', () => {
		expect(campaignTracked(ungrouped, [])).toBe(true);
	});
});

describe('filterTrackedRecords', () => {
	it('drops untracked-difficulty and untracked-product records, keeps standalones', () => {
		const records = [
			rec(ch2, 'standard'), // tracked difficulty + tracked product → kept
			rec(ch2, 'expert'), // untracked difficulty → dropped
			rec(ch1, 'standard'), // untracked product → dropped
			rec(ungrouped, 'standard') // no product → kept
		];
		const kept = filterTrackedRecords(records, ['standard', 'hard'], [campaignToProductMap[ch2]]);
		const codes = kept.map((r) => r.campaignCode);
		expect(kept.filter((r) => r.campaignCode === ch2)).toHaveLength(1);
		expect(codes).not.toContain(ch1);
		expect(codes).toContain(ungrouped);
	});

	it('every difficulty and every product keeps everything', () => {
		const records = [rec(ch2, 'expert'), rec(ch1, 'easy')];
		expect(filterTrackedRecords(records, [], null)).toHaveLength(2);
	});
});
