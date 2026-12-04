/** The side stories' own widgets and their page layouts. */
import * as m from '$lib/paraglide/messages.js';
import { standaloneKey } from '../../../standalones/define';
import { standaloneWidgets } from '../../widget-def';
import { standaloneLayout } from './layout';

const page = (
	scenario: string,
	widgets: Parameters<typeof standaloneWidgets>[1],
	own: Parameters<typeof standaloneLayout>[1]
) =>
	standaloneWidgets(standaloneKey('side', scenario), widgets, () =>
		standaloneLayout(standaloneKey('side', scenario), own)
	);

export default [
	page(
		'fortune_and_folly_part_1',
		[
			{ id: 'fofHeist', slug: 'the-heist', label: m.standalone_fof_heist_title, fullWidth: true },
			{ id: 'fofStakeout', slug: 'the-stakeout', label: m.standalone_fof_stakeout_title }
		],
		{ lead: ['fofHeist'], halves: ['fofStakeout'] }
	),
	page(
		'the_midwinter_gala',
		[
			{ id: 'mwgScore', slug: 'gala-score', label: m.standalone_mwg_score_title },
			{ id: 'mwgFactions', slug: 'who-invited-you', label: m.standalone_mwg_factions_title }
		],
		{ halves: ['mwgScore', 'mwgFactions'] }
	),
	page(
		'carnevale_of_horrors',
		[{ id: 'cohRevelers', slug: 'the-revelers', label: m.standalone_coh_revelers_title }],
		{
			halves: ['cohRevelers']
		}
	),
	page(
		'the_eternal_slumber',
		[{ id: 'tesDreamers', slug: 'strength-of-the-abyss', label: m.standalone_tes_dreamers_title }],
		{
			halves: ['tesDreamers']
		}
	),
	page(
		'murder_at_the_excelsior_hotel',
		[
			{
				id: 'mehCulprit',
				slug: 'the-true-culprit',
				label: m.standalone_meh_culprit_title,
				fullWidth: true
			},
			{ id: 'mehMonroe', slug: 'sergeant-monroe', label: m.standalone_meh_monroe_title }
		],
		{ lead: ['mehCulprit'], halves: ['mehMonroe'] }
	),
	page(
		'film_fatale',
		[{ id: 'filmFilms', slug: 'now-showing', label: m.standalone_film_films_title }],
		{
			halves: ['filmFilms']
		}
	),
	page(
		'blob_that_ate_everything',
		[{ id: 'blobDevoured', slug: 'inside-a-campaign', label: m.standalone_blob_devoured_title }],
		{
			halves: ['blobDevoured']
		}
	),
	page(
		'blob_that_ate_everything_else',
		[
			{ id: 'blobElseDevoured', slug: 'inside-a-campaign', label: m.standalone_blob_devoured_title }
		],
		{ halves: ['blobElseDevoured'] }
	),
	page(
		'in_the_labyrinths_of_lunacy',
		[{ id: 'lolGroups', slug: 'groups', label: m.standalone_lol_groups_title }],
		{
			halves: ['lolGroups']
		}
	),
	page(
		'meddling_of_meowlathotep',
		[{ id: 'momDistricts', slug: 'follow-your-nose', label: m.standalone_mom_districts_title }],
		{
			halves: ['momDistricts']
		}
	),
	page(
		'machinations_through_time',
		[{ id: 'mttVariants', slug: 'machination-and-plot', label: m.standalone_mtt_variants_title }],
		{
			halves: ['mttVariants']
		}
	),
	page(
		'enthralling_encore',
		[
			{
				id: 'encUpgrades',
				slug: 'encore-upgrades',
				label: m.standalone_enc_upgrades_title,
				fullWidth: true
			}
		],
		{
			lead: ['encUpgrades']
		}
	)
];
