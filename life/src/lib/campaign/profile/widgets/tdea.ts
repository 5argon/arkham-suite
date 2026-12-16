import * as m from '$lib/paraglide/messages.js';
import { campaignWidgets, full, split } from '../widget-def';

export default campaignWidgets(
	'tdea',
	[
		{ id: 'tdeaPlayMode', slug: 'how-you-played-it', label: m.widget_tdea_play_mode },
		{
			id: 'tdeaBeyondGates',
			slug: 'beyond-the-gates-of-sleep',
			scenario: 'beyond_the_gates_of_sleep',
			image: '/image/widget/campaign/tdea/beyond-the-gates-of-sleep.webp'
		},
		{
			id: 'tdeaBlackCatInterlude',
			slug: 'the-black-cat-interlude',
			label: m.widget_tdea_black_cat_interlude
		},
		{
			id: 'tdeaSearchForKadath',
			slug: 'the-search-for-kadath',
			scenario: 'the_search_for_kadath',
			image: '/image/widget/campaign/tdea/the-search-for-kadath.webp',
			nonLog: 'partial'
		},
		{
			id: 'tdeaDarkSide',
			slug: 'dark-side-of-the-moon',
			scenario: 'dark_side_of_the_moon',
			image: '/image/widget/campaign/tdea/dark-side-of-the-moon.webp'
		},
		{
			id: 'tdeaGodsDwell',
			slug: 'where-the-gods-dwell',
			scenario: 'where_gods_dwell',
			image: '/image/widget/campaign/tdea/where-the-gods-dwell.webp',
			fullWidth: true
		},
		{
			id: 'tdeaBlackCat',
			slug: 'the-black-cat',
			label: m.widget_tdea_black_cat,
			fullWidth: true
		},
		{ id: 'tdeaSilverKey', slug: 'the-silver-key', label: m.widget_tdea_silver_key },
		{ id: 'tdeaRandolph', slug: 'randolph-carter', label: m.widget_tdea_randolph },
		{
			id: 'tdeaMatrix',
			slug: 'the-epilogue',
			label: m.widget_tdea_matrix,
			fullWidth: true
		}
	],
	() => [
		split('overview', 'specialInteractions'),
		full('campaignRefractions'),
		split('scenarioXp', 'resolutionCoverage'),
		full('tdeaPlayMode'),
		split('tdeaBeyondGates', 'tdeaBlackCatInterlude'),
		split('tdeaSearchForKadath', 'tdeaDarkSide'),
		full('tdeaGodsDwell'),
		full('tdeaBlackCat'),
		split('tdeaSilverKey', 'tdeaRandolph'),
		full('tdeaMatrix'),
		full('achievements')
	]
);
