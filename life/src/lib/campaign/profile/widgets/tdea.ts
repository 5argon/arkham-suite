import * as m from '$lib/paraglide/messages.js';
import { campaignWidgets, full, split } from '../widget-def';

export default campaignWidgets(
	'tdea',
	[
		{ id: 'tdeaPlayMode', slug: 'how-you-played-it', label: m.framework_label_tdea_play_mode },
		{
			id: 'tdeaEvidence',
			slug: 'evidence-of-kadath',
			label: m.framework_label_tdea_evidence,
			noteDoc: 'widget/tdea/evidence-of-kadath'
		},
		{
			id: 'tdeaBeyondGates',
			slug: 'beyond-the-gates-of-sleep',
			scenario: 'beyond_the_gates_of_sleep'
		},
		{ id: 'tdeaSearchForKadath', slug: 'the-search-for-kadath', scenario: 'the_search_for_kadath' },
		{ id: 'tdeaDarkSide', slug: 'dark-side-of-the-moon', scenario: 'dark_side_of_the_moon' },
		{
			id: 'tdeaGodsDwell',
			slug: 'where-the-gods-dwell',
			scenario: 'where_gods_dwell',
			fullWidth: true
		},
		{
			id: 'tdeaBlackCat',
			slug: 'the-black-cat',
			label: m.framework_label_tdea_black_cat,
			fullWidth: true,
			noteDoc: 'widget/tde/black-cat'
		},
		{ id: 'tdeaSilverKey', slug: 'the-silver-key', label: m.framework_label_tdea_silver_key },
		{ id: 'tdeaRandolph', slug: 'randolph-carter', label: m.framework_label_tdea_randolph },
		{
			id: 'tdeaMatrix',
			slug: 'the-epilogue',
			label: m.framework_label_tdea_matrix,
			fullWidth: true,
			noteDoc: 'widget/tde/epilogue'
		}
	],
	() => [
		split('overview', 'tdeaPlayMode'),
		split('scenarioXp', 'resolutionCoverage'),
		split('tdeaEvidence', 'tdeaBeyondGates'),
		split('tdeaSearchForKadath', 'tdeaDarkSide'),
		full('tdeaGodsDwell'),
		full('tdeaBlackCat'),
		split('tdeaSilverKey', 'tdeaRandolph'),
		full('tdeaMatrix'),
		full('achievements')
	]
);
