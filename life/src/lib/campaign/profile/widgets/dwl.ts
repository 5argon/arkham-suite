import * as m from '$lib/paraglide/messages.js';
import { campaignWidgets, full, split } from '../widget-def';

export default campaignWidgets(
	'dwl',
	[
		{
			id: 'dwlExtracurricular',
			slug: 'extracurricular-activity',
			scenario: 'extracurricular_activity',
			image: '/image/widget/campaign/dwl/extracurricular-activity.webp'
		},
		{
			id: 'dwlHouseAlwaysWins',
			slug: 'the-house-always-wins',
			scenario: 'the_house_always_wins',
			image: '/image/widget/campaign/dwl/the-house-always-wins.webp'
		},
		{
			id: 'dwlMissingPersons',
			slug: 'the-missing-persons',
			label: m.widget_dwl_missing_persons
		},
		{
			id: 'dwlMiskatonic',
			slug: 'the-miskatonic-museum',
			scenario: 'the_miskatonic_museum',
			image: '/image/widget/campaign/dwl/the-miskatonic-museum.webp',
			nonLog: 'partial'
		},
		{
			id: 'dwlEssex',
			slug: 'the-essex-county-express',
			scenario: 'the_essex_county_express',
			image: '/image/widget/campaign/dwl/the-essex-county-express.webp'
		},
		{
			id: 'dwlSacrifices',
			slug: 'blood-on-the-altar',
			scenario: 'blood_on_the_altar',
			image: '/image/widget/campaign/dwl/blood-on-the-altar.webp',
			fullWidth: true
		},
		{
			id: 'dwlUndimensioned',
			slug: 'undimensioned-and-unseen',
			scenario: 'undimensioned_and_unseen',
			image: '/image/widget/campaign/dwl/undimensioned-and-unseen.webp',
			nonLog: 'partial'
		},
		{
			id: 'dwlRandomWeaknesses',
			slug: 'random-basic-weaknesses',
			label: m.widget_dwl_random_weaknesses,
			fullWidth: true,
			nonLog: 'full'
		},
		{
			id: 'dwlAscendingHill',
			slug: 'where-doom-awaits',
			scenario: 'where_doom_awaits',
			image: '/image/widget/campaign/dwl/where-doom-awaits.webp'
		},
		{
			id: 'dwlFinale',
			slug: 'lost-in-time-and-space',
			scenario: 'lost_in_time_and_space',
			image: '/image/widget/campaign/dwl/lost-in-time-and-space.webp',
			nonLog: 'partial'
		}
	],
	() => [
		split('overview', 'dwlMissingPersons'),
		full('campaignRefractions'),
		split('scenarioXp', 'resolutionCoverage'),
		split('dwlExtracurricular', 'dwlHouseAlwaysWins'),
		split('dwlMiskatonic', 'dwlEssex'),
		full('dwlSacrifices'),
		full('dwlUndimensioned'),
		full('dwlRandomWeaknesses'),
		full('dwlAscendingHill'),
		full('dwlFinale'),
		full('achievements')
	]
);
