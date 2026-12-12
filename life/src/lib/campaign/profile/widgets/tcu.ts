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
			image: '/image/widget/campaign/tcu/disappearance-at-the-twilight-estate.webp',
			fullWidth: true
		},
		{
			id: 'tcuMissingPersons',
			slug: 'the-missing-persons',
			label: m.widget_tcu_missing_persons,
			fullWidth: true
		},
		{ id: 'tcuMementos', slug: 'mementos', label: m.widget_tcu_mementos, fullWidth: true },
		{
			id: 'tcuWitchingHour',
			slug: 'the-witching-hour',
			scenario: 'the_witching_hour',
			image: '/image/widget/campaign/tcu/the-witching-hour.webp'
		},
		{
			id: 'tcuDoorstep',
			slug: 'at-deaths-doorstep',
			scenario: 'at_deaths_doorstep',
			image: '/image/widget/campaign/tcu/at-deaths-doorstep.webp'
		},
		{
			id: 'tcuSecretName',
			slug: 'the-secret-name',
			scenario: 'the_secret_name',
			image: '/image/widget/campaign/tcu/the-secret-name.webp'
		},
		{
			id: 'tcuWagesOfSin',
			slug: 'the-wages-of-sin',
			scenario: 'the_wages_of_sin',
			image: '/image/widget/campaign/tcu/the-wages-of-sin.webp'
		},
		{
			id: 'tcuGreaterGood',
			slug: 'for-the-greater-good',
			scenario: 'for_the_greater_good',
			image: '/image/widget/campaign/tcu/for-the-greater-good.webp'
		},
		{
			id: 'tcuUnion',
			slug: 'union-and-disillusion',
			scenario: 'union_and_disillusion',
			image: '/image/widget/campaign/tcu/union-and-disillusion.webp',
			fullWidth: true
		},
		{
			id: 'tcuClutches',
			slug: 'in-the-clutches-of-chaos',
			scenario: 'in_the_clutches_of_chaos',
			image: '/image/widget/campaign/tcu/in-the-clutches-of-chaos.webp'
		},
		{
			id: 'tcuEndings',
			slug: 'before-the-black-throne',
			scenario: 'before_the_black_throne',
			image: '/image/widget/campaign/tcu/before-the-black-throne.webp',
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
