import * as m from '$lib/paraglide/messages.js';
import { campaignWidgets, full, split } from '../widget-def';

export default campaignWidgets(
	'tdea',
	[
		{ id: 'tdeaPlayMode', slug: 'how-you-played-it', label: m.widget_tdea_play_mode },
		{
			id: 'tdeaBeyondGates',
			slug: 'beyond-the-gates-of-sleep',
			scenario: 'beyond_the_gates_of_sleep'
		},
		{
			id: 'tdeaSearchForKadath',
			slug: 'the-search-for-kadath',
			scenario: 'the_search_for_kadath',
			nonLog: 'partial',
			guide: '/guides/profiles/widgets/tde#the-search-for-kadath'
		},
		{ id: 'tdeaDarkSide', slug: 'dark-side-of-the-moon', scenario: 'dark_side_of_the_moon' },
		{
			id: 'tdeaGodsDwell',
			slug: 'where-the-gods-dwell',
			scenario: 'where_gods_dwell',
			fullWidth: true,
			guide: '/guides/profiles/widgets/tde#where-the-gods-dwell'
		},
		{
			id: 'tdeaBlackCat',
			slug: 'the-black-cat',
			label: m.widget_tdea_black_cat,
			fullWidth: true,
			guide: '/guides/profiles/widgets/tde#the-black-cat'
		},
		{ id: 'tdeaSilverKey', slug: 'the-silver-key', label: m.widget_tdea_silver_key },
		{ id: 'tdeaRandolph', slug: 'randolph-carter', label: m.widget_tdea_randolph },
		{
			id: 'tdeaMatrix',
			slug: 'the-epilogue',
			label: m.widget_tdea_matrix,
			fullWidth: true,
			guide: '/guides/profiles/widgets/tde#the-epilogue'
		}
	],
	() => [
		split('overview', 'specialInteractions'),
		split('scenarioXp', 'resolutionCoverage'),
		full('tdeaPlayMode'),
		split('tdeaBeyondGates', 'tdeaSearchForKadath'),
		split('tdeaDarkSide', 'tdeaSilverKey'),
		full('tdeaGodsDwell'),
		full('tdeaBlackCat'),
		full('tdeaRandolph'),
		full('tdeaMatrix'),
		full('achievements')
	]
);
