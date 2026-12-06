import * as m from '$lib/paraglide/messages.js';
import { campaignWidgets, full, split, type WidgetConfigOption } from '../widget-def';

const hideWellspring: WidgetConfigOption[] = [
	{ kind: 'toggle', key: 'hideWellspring', label: m.framework_hide_wellspring }
];
const passport: WidgetConfigOption[] = [
	{ kind: 'toggle', key: 'hideVariants', label: m.framework_hide_variant_breakdown },
	{ kind: 'toggle', key: 'hideAchievements', label: m.framework_hide_achievements }
];

export default campaignWidgets(
	'tsk',
	[
		{
			id: 'tskKeysObtained',
			slug: 'scarlet-keys-obtained',
			label: m.widget_tsk_keys_obtained,
			nonLog: 'full',
			config: hideWellspring
		},
		{
			id: 'tskKeysBearer',
			slug: 'scarlet-keys-bearer',
			label: m.widget_tsk_keys_bearer,
			nonLog: 'full',
			config: hideWellspring
		},
		{
			id: 'tskRoutes',
			slug: 'successful-routes',
			label: m.widget_tsk_routes,
			nonLog: 'full',
			config: [
				{ kind: 'toggle', key: 'hideAchievements', label: m.framework_hide_achievement_routes }
			]
		},
		{
			id: 'tskScenario_riddles_and_rain',
			slug: 'riddles-and-rain',
			scenario: 'riddles_and_rain',
			fullWidth: true,
			nonLog: 'partial',
			image: '/image/widget/campaign/tsk/riddles-and-rain.webp',
			config: passport
		},
		{
			id: 'tskScenario_dead_heat',
			slug: 'dead-heat',
			scenario: 'dead_heat',
			fullWidth: true,
			nonLog: 'partial',
			image: '/image/widget/campaign/tsk/dead-heat.webp',
			guide: '/guides/profiles/widgets/tsk#dead-heat',
			config: passport
		},
		{
			id: 'tskScenario_sanguine_shadows',
			slug: 'sanguine-shadows',
			scenario: 'sanguine_shadows',
			fullWidth: true,
			nonLog: 'partial',
			image: '/image/widget/campaign/tsk/sanguine-shadows.webp',
			guide: '/guides/profiles/widgets/tsk#sanguine-shadows',
			config: passport
		},
		{
			id: 'tskScenario_dealings_in_the_dark',
			slug: 'dealings-in-the-dark',
			scenario: 'dealings_in_the_dark',
			fullWidth: true,
			nonLog: 'partial',
			image: '/image/widget/campaign/tsk/dealings-in-the-dark.webp',
			config: passport
		},
		{
			id: 'tskScenario_dancing_mad',
			slug: 'dancing-mad',
			scenario: 'dancing_mad',
			fullWidth: true,
			nonLog: 'partial',
			image: '/image/widget/campaign/tsk/dancing-mad.webp',
			config: passport
		},
		{
			id: 'tskScenario_on_thin_ice',
			slug: 'on-thin-ice',
			scenario: 'on_thin_ice',
			fullWidth: true,
			nonLog: 'partial',
			image: '/image/widget/campaign/tsk/on-thin-ice.webp',
			guide: '/guides/profiles/widgets/tsk#on-thin-ice',
			config: passport
		},
		{
			id: 'tskScenario_dogs_of_war',
			slug: 'dogs-of-war',
			scenario: 'dogs_of_war',
			fullWidth: true,
			nonLog: 'partial',
			image: '/image/widget/campaign/tsk/dogs-of-war.webp',
			config: passport
		},
		{
			id: 'tskScenario_shades_of_suffering',
			slug: 'shades-of-suffering',
			scenario: 'shades_of_suffering',
			fullWidth: true,
			nonLog: 'partial',
			image: '/image/widget/campaign/tsk/shades-of-suffering.webp',
			config: passport
		},
		{
			id: 'tskScenario_without_a_trace',
			slug: 'without-a-trace',
			scenario: 'without_a_trace',
			fullWidth: true,
			nonLog: 'partial',
			image: '/image/widget/campaign/tsk/without-a-trace.webp',
			guide: '/guides/profiles/widgets/tsk#without-a-trace',
			config: passport
		},
		{
			id: 'tskScenario_congress_of_the_keys',
			slug: 'congress-of-the-keys',
			scenario: 'congress_of_the_keys',
			fullWidth: true,
			nonLog: 'partial',
			image: '/image/widget/campaign/tsk/congress-of-the-keys.webp',
			guide: '/guides/profiles/widgets/tsk#congress-of-the-keys',
			config: passport
		},
		{
			id: 'tskTrustDeception',
			slug: 'foundation-trust-cell-deception',
			label: m.widget_tsk_trust_deception,
			guide: '/guides/profiles/widgets/tsk#foundation-trust-cell-deception'
		},
		{
			id: 'tskTokenBalance',
			slug: 'trust-vs-deception',
			label: m.widget_tsk_token_balance,
			fullWidth: true,
			guide: '/guides/profiles/widgets/tsk#trust-vs-deception'
		},
		{
			id: 'tskTrial',
			slug: 'the-trial',
			label: m.widget_tsk_trial,
			fullWidth: true,
			nonLog: 'partial',
			guide: '/guides/profiles/widgets/tsk#the-trial'
		},
		{
			id: 'tskErased',
			slug: 'erased-from-existence',
			label: m.widget_tsk_erased,
			nonLog: 'full'
		},
		{
			id: 'tskBaleEngine',
			slug: 'the-bale-engine',
			label: m.widget_tsk_bale_engine,
			guide: '/guides/profiles/widgets/tsk#the-bale-engine'
		},
		{
			id: 'tskRuinousChime',
			slug: 'the-ruinous-chime',
			label: m.widget_tsk_ruinous_chime,
			guide: '/guides/profiles/widgets/tsk#the-ruinous-chime'
		},
		{
			id: 'tskSideQuests',
			slug: 'side-quests',
			label: m.widget_tsk_side_quests,
			guide: '/guides/profiles/widgets/tsk#side-quests'
		}
	],
	() => [
		split('overview', 'specialInteractions'),
		split('scenarioXp', 'resolutionCoverage'),
		split('tskErased', 'tskSideQuests'),
		split('tskKeysObtained', 'tskKeysBearer'),
		split('tskTrustDeception', 'tskRoutes'),
		full('tskTokenBalance'),
		full('tskScenario_riddles_and_rain'),
		full('tskScenario_dead_heat'),
		full('tskScenario_sanguine_shadows'),
		full('tskScenario_dealings_in_the_dark'),
		full('tskScenario_dancing_mad'),
		full('tskScenario_on_thin_ice'),
		full('tskScenario_dogs_of_war'),
		full('tskScenario_shades_of_suffering'),
		full('tskScenario_without_a_trace'),
		full('tskScenario_congress_of_the_keys'),
		split('tskBaleEngine', 'tskRuinousChime'),
		full('tskTrial'),
		full('achievements')
	]
);
