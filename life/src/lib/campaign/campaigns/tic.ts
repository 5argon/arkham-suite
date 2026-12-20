/** The Innsmouth Conspiracy per-scenario tallies, all from the log and all per difficulty. */
import { tallyNotes, tallyPlays, type Play } from '../records/play';
import { rankPlays, type RankedPlays } from '../records/play-ref';
import type { Tally } from '../utils/tally';
import {
	defineCampaignBuilder,
	tallyFinaleEndings,
	type CampaignBlobBase,
	type FinaleEnding
} from './define';

/** The 15 flashbacks in their order (Flashback I to XV), by the scenario they are recovered in (a
 *  `memories_recovered` entry each). */
export const TIC_MEMORIES: { id: string; scenario: string }[] = [
	{ id: 'meeting_with_thomas_dawson', scenario: 'the_pit_of_despair' },
	{ id: 'battle_with_a_horrifying_devil', scenario: 'the_pit_of_despair' },
	{ id: 'decision_to_stick_together', scenario: 'the_pit_of_despair' },
	{ id: 'encounter_with_a_secret_cult', scenario: 'the_pit_of_despair' },
	{ id: 'a_deal_with_joe_sargent', scenario: 'in_too_deep' },
	{ id: 'a_followed_lead', scenario: 'in_too_deep' },
	{ id: 'an_intervention', scenario: 'in_too_deep' },
	{ id: 'a_jailbreak', scenario: 'in_too_deep' },
	{ id: 'discovery_of_a_strange_idol', scenario: 'devil_reef' },
	{ id: 'discovery_of_an_unholy_mantle', scenario: 'devil_reef' },
	{ id: 'discovery_of_a_mystical_relic', scenario: 'devil_reef' },
	{ id: 'conversation_with_mr_moore', scenario: 'a_light_in_the_fog' },
	{ id: 'lifecycle_of_a_deep_one', scenario: 'a_light_in_the_fog' },
	{ id: 'stinging_betrayal', scenario: 'into_the_maelstrom' },
	{ id: 'horrific_truth', scenario: 'tic_epilogue' }
];

/** The four keys Into the Maelstrom's setup places from the Campaign Log, each with the scenario
 *  that records it; the other three are found during it. */
export const TIC_KEYS: { id: string; note: string; scenario: string }[] = [
	{ id: 'blue', note: 'possess_the_key_to_yhanthlei', scenario: 'a_light_in_the_fog' },
	{ id: 'red', note: 'possess_a_map_of_yhanthlei', scenario: 'a_light_in_the_fog' },
	{ id: 'green', note: 'guardian_of_yhanthlei_is_dispatched', scenario: 'hidden_truths' },
	{
		id: 'yellow',
		note: 'gateway_to_yhanthlei_recognizes_you_as_its_rightful_keeper',
		scenario: 'hidden_truths'
	}
];

/** The story assets brought to the lighthouse at Devil Reef. */
export const TIC_EQUIPMENT: { id: string; note: string; code: string }[] = [
	{ id: 'idol', note: 'idol_brought_to_the_lighthouse', code: '07179' },
	{ id: 'mantle', note: 'mantle_brought_to_the_lighthouse', code: '07180' },
	{ id: 'headdress', note: 'headdress_brought_to_the_lighthouse', code: '07181' }
];

/** The Vanishing of Elina Harper's suspects, accused through `hidden.accuse_<id>`; a non-kidnapper
 *  suspect defeated there is out for blood (`<id>_out_for_blood`). */
export const TIC_SUSPECTS: { id: string; code: string }[] = [
	{ id: 'burnham', code: '07078' },
	{ id: 'gilman', code: '07081' },
	{ id: 'little', code: '07080' },
	{ id: 'marsh', code: '07079' },
	{ id: 'allen', code: '07077' },
	{ id: 'friendly', code: '07076' }
];

/** Its hideouts; `id` is the `possible_hideouts` entry, `accuse` the `hidden.accuse_<accuse>` id. */
export const TIC_HIDEOUTS: { id: string; accuse: string; code: string }[] = [
	{ id: 'innsmouth_jail', accuse: 'prison', code: '07074' },
	{ id: 'shoreward_slums', accuse: 'slums', code: '07072' },
	{ id: 'sawbone_alley', accuse: 'sawbone_alley', code: '07071' },
	{ id: 'house_on_water_street', accuse: 'house_on_water_street', code: '07073' },
	{ id: 'order_of_dagon', accuse: 'order_of_dagon', code: '07070' },
	{ id: 'new_church_green', accuse: 'new_church_green', code: '07075' }
];

/** Plays recording each item, and plays recording all of them. */
export interface TicSet {
	each: Record<string, Tally>;
	all: Tally;
}

export interface CampaignTic extends CampaignBlobBase {
	/** `distinct` counts memories recovered in any play; `mostRecovered` ranks the plays that
	 *  recovered the most of the 15 ("You Wake Up In A Room…" wants them all). */
	memories: { each: Record<string, Tally>; distinct: number; mostRecovered: RankedPlays };
	/** By scenario, plays that recovered every memory that scenario's keys unlock (the scenarios
	 *  with more than one). */
	allScenarioMemories: Record<string, Tally>;
	keys: TicSet;
	equipment: TicSet;
	harper: {
		missionSucceeded: Tally;
		missionFailed: Tally;
		suspect: Record<string, Tally>;
		outForBlood: Record<string, Tally>;
		hideout: Record<string, Tally>;
	};
	inTooDeep: { safe: Tally; consumed: Tally };
	devilReef: { terrorAlive: Tally; terrorDead: Tally; tideGrown: Tally };
	horror: { beforeSunrise: Tally; afterSunrise: Tally };
	lightInTheFog: { map: Tally; key: Tally; divingSuit: Tally };
	/** The log records whether Dagon awoke, not whether he was defeated. */
	lairOfDagon: { awoke: Tally; slumbers: Tally; gatekeeperDefeated: Tally; ritualDisrupted: Tally };
	/** Into the Maelstrom, one ending per play. Every escape (R1) records the escape, so the ending is
	 *  what follows it: with the alignment shattered the plot is thwarted, and Agent Harper's act in
	 *  the victory display makes it one of the two best endings; with the flood begun, her act makes it
	 *  one of the two at-what-cost endings. No escape floods the Earth (R8). */
	finale: { endings: FinaleEnding[] };
}

function tallySet(plays: Play[], keys: Record<string, string>): TicSet {
	return {
		each: tallyNotes(plays, keys),
		all: tallyPlays(plays, (p) => Object.values(keys).every((key) => p.has(key)))
	};
}

const HORRIBLE_TRUTH = 'horrific_truth';
/** The endings after which the epilogue is read; the "at what cost" ones and the flood skip it. */
const EPILOGUE_ENDINGS = [
	'agent_harpers_mission_is_complete',
	'riches_of_the_deep_are_lost_forever'
];

/** A memory the play recovered. The epilogue records the horrible truth for a play with the other 14
 *  that reached an ending which reads it, so a log that stops before the epilogue still has it. */
function recovered(p: Play, id: string): boolean {
	if (p.has(`memories_recovered.${id}`)) return true;
	return (
		id === HORRIBLE_TRUTH &&
		EPILOGUE_ENDINGS.some((note) => p.has(note)) &&
		TIC_MEMORIES.every((m) => m.id === HORRIBLE_TRUTH || p.has(`memories_recovered.${m.id}`))
	);
}

const specOf = <T extends { id: string }>(list: T[], key: (item: T) => string) =>
	Object.fromEntries(list.map((item) => [item.id, key(item)]));

export const buildTic = defineCampaignBuilder<CampaignTic>('tic', (plays, log) => {
	const memories = Object.fromEntries(
		TIC_MEMORIES.map((m) => [m.id, tallyPlays(plays, (p) => recovered(p, m.id))])
	);
	return {
		memories: {
			each: memories,
			distinct: Object.values(memories).filter((t) => t.total > 0).length,
			mostRecovered: rankPlays(
				plays,
				(p) => TIC_MEMORIES.filter((m) => recovered(p, m.id)).length || null,
				{
					order: 'most',
					items: (p) => TIC_MEMORIES.filter((m) => recovered(p, m.id)).map((m) => m.id)
				}
			)
		},
		allScenarioMemories: Object.fromEntries(
			[...new Set(TIC_MEMORIES.map((m) => m.scenario))]
				.map((scenario) => TIC_MEMORIES.filter((m) => m.scenario === scenario))
				.filter((list) => list.length > 1)
				.map((list) => [
					list[0].scenario,
					tallyPlays(plays, (p) => list.every((m) => recovered(p, m.id)))
				])
		),
		keys: tallySet(
			plays,
			specOf(TIC_KEYS, (k) => k.note)
		),
		equipment: tallySet(
			plays,
			specOf(TIC_EQUIPMENT, (e) => e.note)
		),
		harper: {
			...tallyNotes(plays, {
				missionSucceeded: 'mission_succeeded',
				missionFailed: 'mission_failed'
			}),
			suspect: tallyNotes(
				plays,
				specOf(TIC_SUSPECTS, (s) => `hidden.accuse_${s.id}`)
			),
			outForBlood: tallyNotes(
				plays,
				specOf(TIC_SUSPECTS, (s) => `${s.id}_out_for_blood`)
			),
			hideout: tallyNotes(
				plays,
				specOf(TIC_HIDEOUTS, (h) => `hidden.accuse_${h.accuse}`)
			)
		},
		inTooDeep: tallyNotes(plays, {
			safe: 'made_it_safely_to_their_vehicles',
			consumed: 'innsmouth_was_consumed_by_the_rising_tide'
		}),
		devilReef: tallyNotes(plays, {
			terrorAlive: 'terror_of_devil_reef_is_still_alive',
			terrorDead: 'terror_of_devil_reef_is_dead',
			tideGrown: 'tide_has_grown_stronger'
		}),
		horror: tallyNotes(plays, {
			beforeSunrise: 'reached_falcon_point_before_sunrise',
			afterSunrise: 'reached_falcon_point_after_sunrise'
		}),
		lightInTheFog: tallyNotes(plays, {
			map: 'possess_a_map_of_yhanthlei',
			key: 'possess_the_key_to_yhanthlei',
			divingSuit: 'possesses_a_diving_suit'
		}),
		lairOfDagon: tallyNotes(plays, {
			awoke: 'dagon_has_awakened',
			slumbers: 'dagon_still_slumbers',
			gatekeeperDefeated: 'gatekeeper_has_been_defeated',
			ritualDisrupted: 'orders_ritual_was_disrupted'
		}),
		finale: {
			endings: tallyFinaleEndings(plays, log, [
				{ id: 'harper_complete', resolutions: ['R1'], ending: 'agent_harpers_mission_is_complete' },
				{ id: 'riches_lost', resolutions: ['R1'], ending: 'riches_of_the_deep_are_lost_forever' },
				{ id: 'thwarted', resolutions: ['R1'], ending: 'plot_of_the_deep_ones_was_thwarted' },
				{
					id: 'harper_cost',
					resolutions: ['R1'],
					ending: 'agent_harpers_mission_is_complete_at_what_cost'
				},
				{
					id: 'riches_destroyed',
					resolutions: ['R1'],
					ending: 'riches_of_the_deep_are_destroyed_at_what_cost'
				},
				{ id: 'flooded', resolutions: ['R8'], ending: 'deep_ones_have_flooded_the_earth' }
			])
		}
	};
});
