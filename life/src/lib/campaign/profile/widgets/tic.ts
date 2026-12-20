import * as m from '$lib/paraglide/messages.js';
import { campaignWidgets, full, split } from '../widget-def';

export default campaignWidgets(
	'tic',
	[
		{
			id: 'ticMemories',
			slug: 'memories-recovered',
			label: m.widget_tic_memories,
			fullWidth: true
		},
		{
			id: 'ticPit',
			slug: 'the-pit-of-despair',
			scenario: 'the_pit_of_despair',
			image: '/image/widget/campaign/tic/the-pit-of-despair.webp'
		},
		{
			id: 'ticHarper',
			slug: 'the-vanishing-of-elina-harper',
			scenario: 'the_vanishing_of_elina_harper',
			image: '/image/widget/campaign/tic/the-vanishing-of-elina-harper.webp'
		},
		{
			id: 'ticInTooDeep',
			slug: 'in-too-deep',
			scenario: 'in_too_deep',
			image: '/image/widget/campaign/tic/in-too-deep.webp'
		},
		{
			id: 'ticDevilReef',
			slug: 'devil-reef',
			scenario: 'devil_reef',
			image: '/image/widget/campaign/tic/devil-reef.webp'
		},
		{
			id: 'ticHorror',
			slug: 'horror-in-high-gear',
			scenario: 'horror_in_high_gear',
			image: '/image/widget/campaign/tic/horror-in-high-gear.webp'
		},
		{
			id: 'ticLightInTheFog',
			slug: 'a-light-in-the-fog',
			scenario: 'a_light_in_the_fog',
			image: '/image/widget/campaign/tic/a-light-in-the-fog.webp'
		},
		{
			id: 'ticDagon',
			slug: 'the-lair-of-dagon',
			scenario: 'the_lair_of_dagon',
			image: '/image/widget/campaign/tic/the-lair-of-dagon.webp',
			fullWidth: true
		},
		{
			id: 'ticMaelstrom',
			slug: 'into-the-maelstrom',
			scenario: 'into_the_maelstrom',
			image: '/image/widget/campaign/tic/into-the-maelstrom.webp',
			fullWidth: true
		}
	],
	() => [
		split('overview', 'resolutionCoverage'),
		full('campaignRefractions'),
		full('scenarioXp'),
		full('ticMemories'),
		split('ticPit', 'ticHarper'),
		split('ticInTooDeep', 'ticDevilReef'),
		split('ticHorror', 'ticLightInTheFog'),
		full('ticDagon'),
		full('ticMaelstrom'),
		full('achievements')
	]
);
