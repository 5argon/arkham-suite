import * as m from '$lib/paraglide/messages.js';
import { campaignWidgets, full, split } from '../widget-def';

export default campaignWidgets(
	'tcu',
	[
		{ id: 'tcuAllegiance', slug: 'lodge-vs-coven', label: m.widget_tcu_allegiance },
		{
			id: 'tcuDisappearance',
			slug: 'disappearance-at-the-twilight-estate',
			scenario: 'disappearance_at_the_twilight_estate',
			fullWidth: true
		},
		{
			id: 'tcuMissingPersons',
			slug: 'the-missing-persons',
			label: m.widget_tcu_missing_persons,
			fullWidth: true
		},
		{ id: 'tcuMementos', slug: 'mementos', label: m.widget_tcu_mementos, fullWidth: true },
		{ id: 'tcuWitchingHour', slug: 'the-witching-hour', scenario: 'the_witching_hour' },
		{ id: 'tcuDoorstep', slug: 'at-deaths-doorstep', scenario: 'at_deaths_doorstep' },
		{ id: 'tcuSecretName', slug: 'the-secret-name', scenario: 'the_secret_name' },
		{ id: 'tcuWagesOfSin', slug: 'the-wages-of-sin', scenario: 'the_wages_of_sin' },
		{ id: 'tcuGreaterGood', slug: 'for-the-greater-good', scenario: 'for_the_greater_good' },
		{
			id: 'tcuUnion',
			slug: 'union-and-disillusion',
			scenario: 'union_and_disillusion',
			fullWidth: true
		},
		{ id: 'tcuClutches', slug: 'in-the-clutches-of-chaos', scenario: 'in_the_clutches_of_chaos' },
		{
			id: 'tcuEndings',
			slug: 'before-the-black-throne',
			scenario: 'before_the_black_throne',
			fullWidth: true,
			nonLog: 'partial'
		}
	],
	() => [
		split('overview', 'specialInteractions'),
		split('scenarioXp', 'resolutionCoverage'),
		full('tcuAllegiance'),
		full('tcuDisappearance'),
		full('tcuMissingPersons'),
		full('tcuMementos'),
		split('tcuWitchingHour', 'tcuDoorstep'),
		split('tcuSecretName', 'tcuWagesOfSin'),
		full('tcuGreaterGood'),
		full('tcuUnion'),
		full('tcuClutches'),
		full('tcuEndings'),
		full('achievements')
	]
);
