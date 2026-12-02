import * as m from '$lib/paraglide/messages.js';
import { campaignWidgets, full, split } from '../widget-def';

export default campaignWidgets(
	'cob',
	[
		{ id: 'cobBlood', slug: 'blood-in-the-bag', label: m.framework_label_cob_blood },
		{ id: 'cobRiverOfBlood', slug: 'river-of-blood', scenario: 'river_of_blood' },
		{ id: 'cobNewHorizons', slug: 'new-horizons', scenario: 'new_horizons' },
		{ id: 'cobBloodMoney', slug: 'blood-money', scenario: 'blood_money', nonLog: 'partial' }
	],
	() => [
		split('overview', 'cobBlood'),
		split('scenarioXp', 'resolutionCoverage'),
		split('cobRiverOfBlood', 'cobNewHorizons'),
		full('cobBloodMoney'),
		full('achievements')
	]
);
