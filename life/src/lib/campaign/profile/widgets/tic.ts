import * as m from '$lib/paraglide/messages.js';
import { campaignWidgets, full, split } from '../widget-def';

export default campaignWidgets(
	'tic',
	[
		{
			id: 'ticMemories',
			slug: 'memories-recovered',
			label: m.framework_label_tic_memories,
			fullWidth: true
		},
		{ id: 'ticKeys', slug: 'the-seven-keys', label: m.framework_label_tic_keys },
		{ id: 'ticPit', slug: 'the-pit-of-despair', scenario: 'the_pit_of_despair' },
		{
			id: 'ticHarper',
			slug: 'the-vanishing-of-elina-harper',
			scenario: 'the_vanishing_of_elina_harper'
		},
		{ id: 'ticInTooDeep', slug: 'in-too-deep', scenario: 'in_too_deep' },
		{ id: 'ticDevilReef', slug: 'devil-reef', scenario: 'devil_reef' },
		{ id: 'ticHorror', slug: 'horror-in-high-gear', scenario: 'horror_in_high_gear' },
		{ id: 'ticLightInTheFog', slug: 'a-light-in-the-fog', scenario: 'a_light_in_the_fog' },
		{ id: 'ticDagon', slug: 'the-lair-of-dagon', scenario: 'the_lair_of_dagon', fullWidth: true },
		{
			id: 'ticMaelstrom',
			slug: 'into-the-maelstrom',
			scenario: 'into_the_maelstrom',
			fullWidth: true
		}
	],
	() => [
		split('overview', 'ticKeys'),
		split('scenarioXp', 'resolutionCoverage'),
		full('ticMemories'),
		split('ticPit', 'ticHarper'),
		split('ticInTooDeep', 'ticDevilReef'),
		split('ticHorror', 'ticLightInTheFog'),
		full('ticDagon'),
		full('ticMaelstrom'),
		full('achievements')
	]
);
