import * as m from '$lib/paraglide/messages.js';
import { campaignWidgets, full, split } from '../widget-def';

export default campaignWidgets(
	'notz',
	[
		{ id: 'notzGhoulPriest', slug: 'the-ghoul-priest', label: m.framework_label_notz_ghoul_priest },
		{ id: 'notzGathering', slug: 'the-gathering', scenario: 'the_gathering' },
		{ id: 'notzMidnightMasks', slug: 'the-midnight-masks', scenario: 'the_midnight_masks' },
		{ id: 'notzDevourerBelow', slug: 'the-devourer-below', scenario: 'the_devourer_below' },
		{
			id: 'notzCoreOnly',
			slug: 'core-set-only',
			label: m.framework_label_notz_core_only,
			nonLog: 'full'
		}
	],
	() => [
		split('overview', 'notzCoreOnly'),
		split('scenarioXp', 'resolutionCoverage'),
		split('notzGathering', 'notzGhoulPriest'),
		full('notzMidnightMasks'),
		full('notzDevourerBelow'),
		full('achievements')
	]
);
