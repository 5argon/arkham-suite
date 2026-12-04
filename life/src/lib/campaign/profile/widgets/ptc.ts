import * as m from '$lib/paraglide/messages.js';
import { campaignWidgets, full, split } from '../widget-def';

export default campaignWidgets(
	'ptc',
	[
		{
			id: 'ptcDoubtConviction',
			slug: 'doubt-conviction',
			label: m.framework_label_ptc_doubt_conviction
		},
		{ id: 'ptcVips', slug: 'vips', label: m.framework_label_ptc_vips },
		{
			id: 'ptcStranger',
			slug: 'the-stranger',
			label: m.framework_label_ptc_stranger,
			nonLog: 'partial'
		},
		{
			id: 'ptcChaosTokens',
			slug: 'chaos-tokens',
			label: m.framework_label_ptc_chaos_tokens,
			nonLog: 'full'
		},
		{ id: 'ptcCurtainCall', slug: 'curtain-call', scenario: 'curtain_call', nonLog: 'partial' },
		{ id: 'ptcLastKing', slug: 'the-last-king', scenario: 'the_last_king', nonLog: 'partial' },
		{
			id: 'ptcEchoes',
			slug: 'echoes-of-the-past',
			scenario: 'echoes_of_the_past',
			nonLog: 'partial'
		},
		{
			id: 'ptcUnspeakableOath',
			slug: 'the-unspeakable-oath',
			scenario: 'the_unspeakable_oath',
			nonLog: 'partial'
		},
		{
			id: 'ptcLostSoul',
			slug: 'lost-soul',
			label: m.framework_label_ptc_lost_soul,
			nonLog: 'partial'
		},
		{
			id: 'ptcPhantom',
			slug: 'a-phantom-of-truth',
			scenario: 'a_phantom_of_truth',
			nonLog: 'partial'
		},
		{
			id: 'ptcPallidMask',
			slug: 'the-pallid-mask',
			scenario: 'the_pallid_mask',
			nonLog: 'partial'
		},
		{
			id: 'ptcBlackStarsRise',
			slug: 'black-stars-rise',
			scenario: 'black_stars_rise',
			nonLog: 'partial'
		},
		{
			id: 'ptcDimCarcosa',
			slug: 'dim-carcosa',
			scenario: 'dim_carcosa',
			fullWidth: true,
			nonLog: 'partial'
		}
	],
	() => [
		split('overview', 'ptcDoubtConviction'),
		split('scenarioXp', 'resolutionCoverage'),
		full('ptcVips'),
		split('ptcStranger', 'ptcChaosTokens'),
		full('ptcCurtainCall'),
		split('ptcLastKing', 'ptcEchoes'),
		split('ptcUnspeakableOath', 'ptcLostSoul'),
		split('ptcPhantom', 'ptcPallidMask'),
		full('ptcBlackStarsRise'),
		full('ptcDimCarcosa'),
		full('achievements')
	]
);
