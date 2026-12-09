import * as m from '$lib/paraglide/messages.js';
import { campaignWidgets, full, split } from '../widget-def';

export default campaignWidgets(
	'tfa',
	[
		{
			id: 'tfaVengeance',
			slug: 'yigs-fury',
			label: m.widget_tfa_vengeance,
			fullWidth: true
		},
		{
			id: 'tfaSupplies',
			slug: 'provisions',
			label: m.widget_tfa_supplies,
			fullWidth: true,
			nonLog: 'partial'
		},
		{ id: 'tfaCompanions', slug: 'ichtaca-alejandro', label: m.widget_tfa_companions },
		{
			id: 'tfaHarbinger',
			slug: 'the-harbinger-of-valusia',
			label: m.widget_tfa_harbinger,
			fullWidth: true,
			nonLog: 'partial'
		},
		{ id: 'tfaPoison', slug: 'venom-of-yig', label: m.widget_tfa_poison, fullWidth: true },
		{ id: 'tfaWilds', slug: 'the-untamed-wilds', scenario: 'the_untamed_wilds', nonLog: 'partial' },
		{ id: 'tfaEztli', slug: 'the-doom-of-eztli', scenario: 'the_doom_of_eztli', nonLog: 'partial' },
		{
			id: 'tfaThreads',
			slug: 'threads-of-fate',
			scenario: 'threads_of_fate',
			fullWidth: true,
			nonLog: 'partial'
		},
		{ id: 'tfaBoundary', slug: 'the-boundary-beyond', scenario: 'the_boundary_beyond' },
		{
			id: 'tfaHote',
			slug: 'heart-of-the-elders',
			label: m.widget_tfa_hote,
			scenario: 'heart_of_the_elders_part_1',
			nonLog: 'partial'
		},
		{
			id: 'tfaArchives',
			slug: 'the-city-of-archives',
			scenario: 'the_city_of_archives',
			fullWidth: true,
			nonLog: 'partial'
		},
		{
			id: 'tfaYoth',
			slug: 'the-depths-of-yoth',
			scenario: 'the_depths_of_yoth',
			nonLog: 'partial'
		},
		{ id: 'tfaAeons', slug: 'shattered-aeons', scenario: 'shattered_aeons' },
		{ id: 'tfaTurnBackTime', slug: 'turn-back-time', scenario: 'turn_back_time', fullWidth: true }
	],
	() => [
		split('overview', 'specialInteractions'),
		split('scenarioXp', 'resolutionCoverage'),
		full('tfaCompanions'),
		full('tfaVengeance'),
		full('tfaHarbinger'),
		full('tfaPoison'),
		full('tfaSupplies'),
		split('tfaWilds', 'tfaEztli'),
		full('tfaThreads'),
		split('tfaBoundary', 'tfaHote'),
		full('tfaArchives'),
		split('tfaYoth', 'tfaAeons'),
		full('tfaTurnBackTime'),
		full('achievements')
	]
);
