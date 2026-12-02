import * as m from '$lib/paraglide/messages.js';
import { campaignWidgets, full, split } from '../widget-def';

export default campaignWidgets(
	'fhv',
	[
		{ id: 'fhvVale', slug: 'the-vale', label: m.framework_label_fhv_vale, fullWidth: true },
		{
			id: 'fhvSchedule',
			slug: 'day-night-schedule',
			label: m.framework_label_fhv_schedule,
			fullWidth: true,
			nonLog: 'partial'
		},
		{ id: 'fhvRachel', slug: 'mother-rachel', label: m.framework_label_fhv_rachel },
		{ id: 'fhvLeah', slug: 'leah-atwood', label: m.framework_label_fhv_leah },
		{ id: 'fhvSimeon', slug: 'simeon-atwood', label: m.framework_label_fhv_simeon },
		{ id: 'fhvWilliam', slug: 'william-hemlock', label: m.framework_label_fhv_william },
		{ id: 'fhvRiver', slug: 'river-hawthorne', label: m.framework_label_fhv_river },
		{ id: 'fhvGideon', slug: 'gideon-mizrah', label: m.framework_label_fhv_gideon },
		{ id: 'fhvJudith', slug: 'judith-park', label: m.framework_label_fhv_judith },
		{ id: 'fhvTheo', slug: 'theo-peters', label: m.framework_label_fhv_theo },
		{
			id: 'fhvScWrittenInRock',
			slug: 'written-in-rock',
			scenario: 'written_in_rock'
		},
		{
			id: 'fhvScHemlockHouse',
			slug: 'hemlock-house',
			scenario: 'hemlock_house',
			nonLog: 'partial'
		},
		{
			id: 'fhvScSilentHeath',
			slug: 'the-silent-heath',
			scenario: 'the_silent_heath'
		},
		{
			id: 'fhvScLostSister',
			slug: 'the-lost-sister',
			scenario: 'the_lost_sister'
		},
		{
			id: 'fhvScThingDepths',
			slug: 'the-thing-in-the-depths',
			scenario: 'the_thing_in_the_depths'
		},
		{
			id: 'fhvScTwistedHollow',
			slug: 'the-twisted-hollow',
			scenario: 'the_twisted_hollow'
		},
		{
			id: 'fhvDance',
			slug: 'the-second-evening',
			label: m.framework_label_fhv_dance,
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
			label: m.framework_label_fhv_final_evening,
			fullWidth: true
		},
		{
			id: 'fhvFate',
			slug: 'fate-of-the-vale',
			scenario: 'fate_of_the_vale',
			fullWidth: true
		},
		{ id: 'fhvCurse', slug: 'the-hemlock-curse', label: m.framework_label_fhv_curse }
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
