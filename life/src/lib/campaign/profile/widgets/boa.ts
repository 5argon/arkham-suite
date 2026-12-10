import * as m from '$lib/paraglide/messages.js';
import { campaignWidgets, full, split } from '../widget-def';

export default campaignWidgets(
	'boa',
	[
		{ id: 'boaServant', slug: 'the-servant-of-flame', label: m.widget_boa_servant },
		{ id: 'boaSpreadingFlames', slug: 'spreading-flames', scenario: 'spreading_flames' },
		{
			id: 'boaSmokeAndMirrors',
			slug: 'smoke-and-mirrors',
			scenario: 'smoke_and_mirrors',
			fullWidth: true
		},
		{ id: 'boaQueenOfAsh', slug: 'queen-of-ash', scenario: 'queen_of_ash' }
	],
	() => [
		split('overview', 'boaServant'),
		split('scenarioXp', 'resolutionCoverage'),
		full('boaSpreadingFlames'),
		full('boaSmokeAndMirrors'),
		full('boaQueenOfAsh'),
		full('campaignReward')
	]
);
