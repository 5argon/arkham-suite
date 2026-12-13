import { Product } from '@5argon/arkham-kohaku';
import { describe, expect, it } from 'vitest';
import { standaloneTiles } from './standalone-overview';

const listed = (tracked: Product[], trackChallenges = true) =>
	standaloneTiles([], tracked, trackChallenges).map((t) => t.scenario);

describe('the unplayed standalones listed', () => {
	it('list a challenge scenario only with the box it remixes tracked too', () => {
		const pi = [Product.ParallelInvestigators, Product.RevisedCoreSet];
		expect(listed(pi)).toContain('by_the_book');
		expect(listed(pi)).not.toContain('bad_blood');
		expect(listed([...pi, Product.TheForgottenAgeCampaignExpansion])).toEqual(
			expect.arrayContaining(['bad_blood', 'relics_of_the_past'])
		);
		expect(listed([Product.TheForgottenAgeCampaignExpansion])).not.toContain('bad_blood');
	});

	it('list no challenge scenario while they are not tracked', () => {
		const all = [
			Product.ParallelInvestigators,
			Product.RevisedCoreSet,
			Product.TheForgottenAgeCampaignExpansion
		];
		expect(listed(all, false)).not.toContain('bad_blood');
		expect(listed(all, false)).not.toContain('by_the_book');
	});
});
