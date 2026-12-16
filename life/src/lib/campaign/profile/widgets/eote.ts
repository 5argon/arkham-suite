import * as m from '$lib/paraglide/messages.js';
import { campaignWidgets, full, split } from '../widget-def';

export default campaignWidgets(
	'eote',
	[
		{
			id: 'eoeCity',
			slug: 'city-of-the-elder-things',
			scenario: 'city_of_the_elder_things',
			fullWidth: true,
			nonLog: 'full',
			image: '/image/widget/campaign/eote/city-of-the-elder-things.webp'
		},
		{
			id: 'eoeCrash',
			slug: 'killed-in-the-plane-crash',
			label: m.widget_eoe_crash,
			image: '/image/widget/campaign/eote/killed-in-plane-crash.webp'
		},
		{
			id: 'eoeDemons',
			slug: 'confronted-their-demons',
			label: m.widget_eoe_demons,
			image: '/image/widget/campaign/eote/confronted-their-demons.webp'
		},
		{
			id: 'eoeSurvivors',
			slug: 'survivors',
			label: m.widget_eoe_survivors,
			image: '/image/widget/campaign/eote/survivors.webp'
		},
		{
			id: 'eoeRescued',
			slug: 'rescued',
			label: m.widget_eoe_rescued,
			image: '/image/widget/campaign/eote/rescued.webp'
		},
		{
			id: 'eoeMementos',
			slug: 'memories-of-the-lost',
			label: m.widget_eoe_mementos,
			fullWidth: true,
			image: '/image/widget/campaign/eote/memories-of-the-lost.webp'
		},
		{
			id: 'eoeCamped',
			slug: 'camped',
			label: m.widget_eoe_camped,
			image: '/image/widget/campaign/eote/camped.webp'
		},
		{
			id: 'eoeFrost',
			slug: 'frost-tokens',
			label: m.widget_eoe_frost,
			image: '/image/widget/campaign/eote/frost-tokens.webp'
		},
		{
			id: 'eoeMiasma',
			slug: 'the-miasma',
			label: m.widget_eoe_miasma,
			image: '/image/widget/campaign/eote/miasma.webp'
		},
		{
			id: 'eoeFatalMirage',
			slug: 'fatal-mirage',
			scenario: 'fatal_mirage',
			nonLog: 'full',
			image: '/image/widget/campaign/eote/fatal-mirage.webp'
		},
		{
			id: 'eoeHeartOfMadness',
			slug: 'the-heart-of-madness-part-1',
			scenario: 'the_heart_of_madness_part_1',
			label: m.widget_eoe_heart_of_madness,
			nonLog: 'partial',
			image: '/image/widget/campaign/eote/the-heart-of-madness.webp'
		},
		{
			id: 'eoeIceDeath',
			slug: 'ice-and-death',
			label: m.widget_eoe_ice_death,
			nonLog: 'partial',
			image: '/image/widget/campaign/eote/ice-and-death.webp'
		},
		{
			id: 'eoeForbiddenPeaks',
			slug: 'to-the-forbidden-peaks',
			scenario: 'to_the_forbidden_peaks',
			nonLog: 'partial',
			image: '/image/widget/campaign/eote/to-the-forbidden-peaks.webp'
		},
		{
			id: 'eoeMemories',
			slug: 'memories-banished',
			label: m.widget_eoe_memories,
			fullWidth: true,
			image: '/image/widget/campaign/eote/memories-banished.webp'
		}
	],
	() => [
		split('overview', 'specialInteractions'),
		full('campaignRefractions'),
		split('scenarioXp', 'resolutionCoverage'),
		split('eoeFrost', 'eoeCrash'),
		full('eoeIceDeath'),
		split('eoeCamped', 'eoeForbiddenPeaks'),
		split('eoeRescued', 'eoeDemons'),
		full('eoeMementos'),
		full('eoeMemories'),
		full('eoeCity'),
		full('eoeHeartOfMadness'),
		split('eoeFatalMirage', 'eoeMiasma'),
		full('eoeSurvivors'),
		full('achievements')
	]
);
