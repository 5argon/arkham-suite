import * as m from '$lib/paraglide/messages.js';
import { campaignWidgets, full, split } from '../widget-def';

export default campaignWidgets(
	'tdeb',
	[
		{ id: 'tdebPlayMode', slug: 'how-you-played-it', label: m.widget_tdeb_play_mode },
		{
			id: 'tdebWakingNightmare',
			slug: 'waking-nightmare',
			scenario: 'waking_nightmare',
			image: '/image/widget/campaign/tdeb/waking-nightmare.webp'
		},
		{
			id: 'tdebThousandShapes',
			slug: 'a-thousand-shapes-of-horror',
			scenario: 'a_thousand_shapes_of_horror',
			image: '/image/widget/campaign/tdeb/a-thousand-shapes-of-horror.webp'
		},
		{
			id: 'tdebPointOfNoReturn',
			slug: 'point-of-no-return',
			scenario: 'point_of_no_return',
			image: '/image/widget/campaign/tdeb/point-of-no-return.webp'
		},
		{
			id: 'tdebWeaver',
			slug: 'weaver-of-the-cosmos',
			scenario: 'weaver_of_the_cosmos',
			image: '/image/widget/campaign/tdeb/weaver-of-the-cosmos.webp',
			fullWidth: true
		},
		{
			id: 'tdebBlackCat',
			slug: 'the-black-cat',
			label: m.widget_tdeb_black_cat,
			fullWidth: true
		},
		{ id: 'tdebSilverKey', slug: 'the-silver-key', label: m.widget_tdeb_silver_key },
		{ id: 'tdebRandolph', slug: 'randolph-carter', label: m.widget_tdeb_randolph },
		{
			id: 'tdebMatrix',
			slug: 'the-epilogue',
			label: m.widget_tdeb_matrix,
			fullWidth: true
		}
	],
	() => [
		split('overview', 'resolutionCoverage'),
		full('scenarioXp'),
		full('tdebPlayMode'),
		split('tdebWakingNightmare', 'tdebThousandShapes'),
		split('tdebPointOfNoReturn', 'tdebSilverKey'),
		full('tdebWeaver'),
		full('tdebBlackCat'),
		full('tdebRandolph'),
		full('tdebMatrix'),
		full('achievements')
	]
);
