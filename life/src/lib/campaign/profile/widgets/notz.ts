import * as m from '$lib/paraglide/messages.js';
import { campaignWidgets, full, split } from '../widget-def';

export default campaignWidgets(
	'notz',
	[
		{ id: 'notzGhoulPriest', slug: 'the-ghoul-priest', label: m.widget_notz_ghoul_priest },
		{
			id: 'notzGathering',
			slug: 'the-gathering',
			scenario: 'the_gathering',
			image: '/image/widget/campaign/notz/the-gathering.webp'
		},
		{
			id: 'notzMidnightMasks',
			slug: 'the-midnight-masks',
			scenario: 'the_midnight_masks',
			image: '/image/widget/campaign/notz/the-midnight-masks.webp'
		},
		{
			id: 'notzDevourerBelow',
			slug: 'the-devourer-below',
			scenario: 'the_devourer_below',
			image: '/image/widget/campaign/notz/the-devourer-below.webp'
		},
		{
			id: 'notzCoreOnly',
			slug: 'core-set-only',
			label: m.widget_notz_core_only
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
