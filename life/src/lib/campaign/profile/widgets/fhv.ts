import * as m from '$lib/paraglide/messages.js';
import { campaignWidgets, full, split } from '../widget-def';

export default campaignWidgets(
	'fhv',
	[
		{
			id: 'fhvVale',
			slug: 'the-vale',
			label: m.widget_fhv_vale,
			fullWidth: true,
			image: '/image/widget/campaign/fhv/the-vale.webp'
		},
		{
			id: 'fhvRouting',
			slug: 'routes',
			label: m.widget_fhv_routing,
			fullWidth: true,
			image: '/image/widget/campaign/fhv/routes.webp',
			nonLog: 'full'
		},
		{
			id: 'fhvSchedule',
			slug: 'day-night-schedule',
			label: m.widget_fhv_schedule,
			fullWidth: true,
			image: '/image/widget/campaign/fhv/day-night-schedule.webp',
			nonLog: 'partial'
		},
		{ id: 'fhvRachel', slug: 'mother-rachel', label: m.widget_fhv_rachel, nonLog: 'partial' },
		{ id: 'fhvLeah', slug: 'leah-atwood', label: m.widget_fhv_leah, nonLog: 'partial' },
		{ id: 'fhvSimeon', slug: 'simeon-atwood', label: m.widget_fhv_simeon, nonLog: 'partial' },
		{ id: 'fhvWilliam', slug: 'william-hemlock', label: m.widget_fhv_william, nonLog: 'partial' },
		{ id: 'fhvRiver', slug: 'river-hawthorne', label: m.widget_fhv_river, nonLog: 'partial' },
		{ id: 'fhvGideon', slug: 'gideon-mizrah', label: m.widget_fhv_gideon, nonLog: 'partial' },
		{ id: 'fhvJudith', slug: 'judith-park', label: m.widget_fhv_judith, nonLog: 'partial' },
		{ id: 'fhvTheo', slug: 'theo-peters', label: m.widget_fhv_theo, nonLog: 'partial' },
		{
			id: 'fhvScWrittenInRock',
			slug: 'written-in-rock',
			scenario: 'written_in_rock',
			image: '/image/widget/campaign/fhv/written-in-rock.webp',
			nonLog: 'partial'
		},
		{
			id: 'fhvScHemlockHouse',
			slug: 'hemlock-house',
			scenario: 'hemlock_house',
			image: '/image/widget/campaign/fhv/hemlock-house.webp',
			nonLog: 'partial'
		},
		{
			id: 'fhvScSilentHeath',
			slug: 'the-silent-heath',
			scenario: 'the_silent_heath',
			image: '/image/widget/campaign/fhv/the-silent-heath.webp',
			nonLog: 'partial'
		},
		{
			id: 'fhvScLostSister',
			slug: 'the-lost-sister',
			scenario: 'the_lost_sister',
			image: '/image/widget/campaign/fhv/the-lost-sister.webp',
			nonLog: 'partial'
		},
		{
			id: 'fhvScThingDepths',
			slug: 'the-thing-in-the-depths',
			scenario: 'the_thing_in_the_depths',
			image: '/image/widget/campaign/fhv/the-thing-in-the-depths.webp',
			nonLog: 'partial'
		},
		{
			id: 'fhvScTwistedHollow',
			slug: 'the-twisted-hollow',
			scenario: 'the_twisted_hollow',
			image: '/image/widget/campaign/fhv/the-twisted-hollow.webp'
		},
		{
			id: 'fhvDance',
			slug: 'the-second-evening',
			label: m.widget_fhv_dance,
			fullWidth: true
		},
		{
			id: 'fhvScLongestNight',
			slug: 'the-longest-night',
			scenario: 'the_longest_night',
			image: '/image/widget/campaign/fhv/the-longest-night.webp',
			fullWidth: true,
			nonLog: 'partial'
		},
		{
			id: 'fhvFinalEvening',
			slug: 'the-final-evening',
			label: m.widget_fhv_final_evening,
			fullWidth: true
		},
		{
			id: 'fhvFate',
			slug: 'fate-of-the-vale',
			scenario: 'fate_of_the_vale',
			fullWidth: true,
			image: '/image/widget/campaign/fhv/fate-of-the-vale.webp'
		},
		{ id: 'fhvCurse', slug: 'the-hemlock-curse', label: m.widget_fhv_curse }
	],
	() => [
		split('overview', 'fhvCurse'),
		full('campaignRefractions'),
		split('scenarioXp', 'resolutionCoverage'),
		full('fhvVale'),
		split('fhvRachel', 'fhvLeah'),
		split('fhvSimeon', 'fhvWilliam'),
		split('fhvRiver', 'fhvGideon'),
		split('fhvJudith', 'fhvTheo'),
		full('fhvSchedule'),
		full('fhvRouting'),
		split('fhvScWrittenInRock', 'fhvScHemlockHouse'),
		split('fhvScSilentHeath', 'fhvScLostSister'),
		split('fhvScThingDepths', 'fhvScTwistedHollow'),
		full('fhvDance'),
		full('fhvScLongestNight'),
		full('fhvFinalEvening'),
		full('fhvFate'),
		full('achievements')
	]
);
