import * as m from '$lib/paraglide/messages.js';
import { campaignWidgets, full, split } from '../widget-def';

export default campaignWidgets(
	'tdeb',
	[
		{ id: 'tdebPlayMode', slug: 'how-you-played-it', label: m.widget_tdeb_play_mode },
		{
			id: 'tdebSteps',
			slug: 'steps-of-the-bridge',
			label: m.widget_tdeb_steps,
			guide: '/guides/profiles/widgets/tde#steps-of-the-bridge'
		},
		{ id: 'tdebWakingNightmare', slug: 'waking-nightmare', scenario: 'waking_nightmare' },
		{
			id: 'tdebThousandShapes',
			slug: 'a-thousand-shapes-of-horror',
			scenario: 'a_thousand_shapes_of_horror'
		},
		{ id: 'tdebPointOfNoReturn', slug: 'point-of-no-return', scenario: 'point_of_no_return' },
		{
			id: 'tdebWeaver',
			slug: 'weaver-of-the-cosmos',
			scenario: 'weaver_of_the_cosmos',
			fullWidth: true
		},
		{
			id: 'tdebBlackCat',
			slug: 'the-black-cat',
			label: m.widget_tdeb_black_cat,
			fullWidth: true,
			guide: '/guides/profiles/widgets/tde#the-black-cat'
		},
		{ id: 'tdebSilverKey', slug: 'the-silver-key', label: m.widget_tdeb_silver_key },
		{ id: 'tdebRandolph', slug: 'randolph-carter', label: m.widget_tdeb_randolph },
		{
			id: 'tdebMatrix',
			slug: 'the-epilogue',
			label: m.widget_tdeb_matrix,
			fullWidth: true,
			guide: '/guides/profiles/widgets/tde#the-epilogue'
		}
	],
	() => [
		split('overview', 'tdebPlayMode'),
		split('scenarioXp', 'resolutionCoverage'),
		split('tdebSteps', 'tdebWakingNightmare'),
		split('tdebThousandShapes', 'tdebPointOfNoReturn'),
		full('tdebWeaver'),
		full('tdebBlackCat'),
		split('tdebSilverKey', 'tdebRandolph'),
		full('tdebMatrix'),
		full('achievements')
	]
);
