import * as m from '$lib/paraglide/messages.js';
import { campaignWidgets, full, split } from '../widget-def';

export default campaignWidgets(
	'cob',
	[
		{ id: 'cobBlood', slug: 'blood-in-the-bag', label: m.widget_cob_blood, fullWidth: true },
		{
			id: 'cobRiverOfBlood',
			slug: 'river-of-blood',
			scenario: 'river_of_blood',
			image: '/image/widget/campaign/cob/river-of-blood.webp'
		},
		{
			id: 'cobNewHorizons',
			slug: 'new-horizons',
			scenario: 'new_horizons',
			image: '/image/widget/campaign/cob/new-horizons.webp'
		},
		{
			id: 'cobBloodMoney',
			slug: 'blood-money',
			scenario: 'blood_money',
			image: '/image/widget/campaign/cob/blood-money.webp',
			nonLog: 'partial'
		}
	],
	() => [
		split('overview', 'resolutionCoverage'),
		full('campaignRefractions'),
		full('scenarioXp'),
		split('cobRiverOfBlood', 'cobNewHorizons'),
		full('cobBloodMoney'),
		full('campaignReward'),
		full('cobBlood'),
		full('achievements')
	]
);
