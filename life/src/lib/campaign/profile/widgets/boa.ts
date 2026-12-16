import * as m from '$lib/paraglide/messages.js';
import { campaignWidgets, full, split } from '../widget-def';

export default campaignWidgets(
	'boa',
	[
		{ id: 'boaServant', slug: 'the-servant-of-flame', label: m.widget_boa_servant },
		{
			id: 'boaSpreadingFlames',
			slug: 'spreading-flames',
			scenario: 'spreading_flames',
			image: '/image/widget/campaign/boa/spreading-flames.webp'
		},
		{
			id: 'boaSmokeAndMirrors',
			slug: 'smoke-and-mirrors',
			scenario: 'smoke_and_mirrors',
			image: '/image/widget/campaign/boa/smoke-and-mirrors.webp',
			fullWidth: true
		},
		{
			id: 'boaQueenOfAsh',
			slug: 'queen-of-ash',
			scenario: 'queen_of_ash',
			image: '/image/widget/campaign/boa/queen-of-ash.webp'
		}
	],
	() => [
		split('overview', 'boaServant'),
		full('campaignRefractions'),
		split('scenarioXp', 'resolutionCoverage'),
		full('boaSpreadingFlames'),
		full('boaSmokeAndMirrors'),
		full('boaQueenOfAsh'),
		full('campaignReward')
	]
);
