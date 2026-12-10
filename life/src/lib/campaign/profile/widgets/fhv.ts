import * as m from '$lib/paraglide/messages.js';
import { campaignWidgets, full, split } from '../widget-def';

export default campaignWidgets(
	'fhv',
	[
		{ id: 'fhvVale', slug: 'the-vale', label: m.widget_fhv_vale, fullWidth: true },
		{
			id: 'fhvRouting',
			slug: 'routes',
			label: m.widget_fhv_routing,
			fullWidth: true,
			nonLog: 'full'
		},
		{
			id: 'fhvSchedule',
			slug: 'day-night-schedule',
			label: m.widget_fhv_schedule,
			fullWidth: true,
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
			nonLog: 'partial',
			guide: '/guides/profiles/widgets/fhv#day-and-night'
		},
		{
			id: 'fhvScHemlockHouse',
			slug: 'hemlock-house',
			scenario: 'hemlock_house',
			nonLog: 'partial',
			guide: '/guides/profiles/widgets/fhv#day-and-night'
		},
		{
			id: 'fhvScSilentHeath',
			slug: 'the-silent-heath',
			scenario: 'the_silent_heath',
			nonLog: 'partial',
			guide: '/guides/profiles/widgets/fhv#day-and-night'
		},
		{
			id: 'fhvScLostSister',
			slug: 'the-lost-sister',
			scenario: 'the_lost_sister',
			nonLog: 'partial',
			guide: '/guides/profiles/widgets/fhv#day-and-night'
		},
		{
			id: 'fhvScThingDepths',
			slug: 'the-thing-in-the-depths',
			scenario: 'the_thing_in_the_depths',
			nonLog: 'partial',
			guide: '/guides/profiles/widgets/fhv#day-and-night'
		},
		{
			id: 'fhvScTwistedHollow',
			slug: 'the-twisted-hollow',
			scenario: 'the_twisted_hollow'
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
			fullWidth: true
		},
		{ id: 'fhvCurse', slug: 'the-hemlock-curse', label: m.widget_fhv_curse }
	],
	() => [
		split('overview', 'fhvCurse'),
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
