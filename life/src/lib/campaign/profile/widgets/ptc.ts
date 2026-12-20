import * as m from '$lib/paraglide/messages.js';
import { campaignWidgets, full, split } from '../widget-def';

export default campaignWidgets(
	'ptc',
	[
		{
			id: 'ptcDoubtConviction',
			slug: 'doubt-conviction',
			label: m.widget_ptc_doubt_conviction
		},
		{ id: 'ptcVips', slug: 'vips', label: m.widget_ptc_vips },
		{
			id: 'ptcStranger',
			slug: 'the-stranger',
			label: m.widget_ptc_stranger,
			fullWidth: true
		},
		{
			id: 'ptcChaosTokens',
			slug: 'chaos-tokens',
			label: m.widget_ptc_chaos_tokens,
			nonLog: 'full'
		},
		{
			id: 'ptcCurtainCall',
			slug: 'curtain-call',
			scenario: 'curtain_call',
			image: '/image/widget/campaign/ptc/curtain-call.webp',
			nonLog: 'partial'
		},
		{
			id: 'ptcLastKing',
			slug: 'the-last-king',
			scenario: 'the_last_king',
			image: '/image/widget/campaign/ptc/the-last-king.webp',
			nonLog: 'partial'
		},
		{
			id: 'ptcEchoes',
			slug: 'echoes-of-the-past',
			scenario: 'echoes_of_the_past',
			image: '/image/widget/campaign/ptc/echoes-of-the-past.webp',
			nonLog: 'partial'
		},
		{
			id: 'ptcUnspeakableOath',
			slug: 'the-unspeakable-oath',
			scenario: 'the_unspeakable_oath',
			image: '/image/widget/campaign/ptc/the-unspeakable-oath.webp',
			nonLog: 'partial'
		},
		{
			id: 'ptcLostSoul',
			slug: 'lost-soul',
			label: m.widget_ptc_lost_soul,
			nonLog: 'partial'
		},
		{
			id: 'ptcPhantom',
			slug: 'a-phantom-of-truth',
			scenario: 'a_phantom_of_truth',
			image: '/image/widget/campaign/ptc/a-phantom-of-truth.webp',
			nonLog: 'partial'
		},
		{
			id: 'ptcPallidMask',
			slug: 'the-pallid-mask',
			scenario: 'the_pallid_mask',
			image: '/image/widget/campaign/ptc/the-pallid-mask.webp',
			nonLog: 'partial'
		},
		{
			id: 'ptcBlackStarsRise',
			slug: 'black-stars-rise',
			scenario: 'black_stars_rise',
			image: '/image/widget/campaign/ptc/black-stars-rise.webp',
			nonLog: 'partial'
		},
		{
			id: 'ptcRandomWeaknesses',
			slug: 'random-basic-weaknesses',
			label: m.widget_ptc_random_weaknesses,
			fullWidth: true,
			nonLog: 'full'
		},
		{
			id: 'ptcDimCarcosa',
			slug: 'dim-carcosa',
			scenario: 'dim_carcosa',
			image: '/image/widget/campaign/ptc/dim-carcosa.webp',
			fullWidth: true,
			nonLog: 'partial'
		}
	],
	() => [
		split('overview', 'specialInteractions'),
		full('campaignRefractions'),
		split('scenarioXp', 'resolutionCoverage'),
		full('ptcDoubtConviction'),
		full('ptcVips'),
		full('ptcStranger'),
		full('ptcChaosTokens'),
		full('ptcCurtainCall'),
		split('ptcLastKing', 'ptcEchoes'),
		split('ptcUnspeakableOath', 'ptcLostSoul'),
		split('ptcPhantom', 'ptcPallidMask'),
		full('ptcBlackStarsRise'),
		full('ptcRandomWeaknesses'),
		full('ptcDimCarcosa'),
		full('achievements')
	]
);
