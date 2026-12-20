/** The Drowned City: the expedition's direction, the alien glyphs and eldritch artifacts, the side
 *  tasks, each scenario's logged forks, the Sepulchre gate and the flooding of Arkham. */
import type { CampaignRecord } from '../records/campaign-record';
import { readPlay, tallyNotes, tallyPlays, type Play } from '../records/play';
import {
	newestFirst,
	playRef,
	rankPlays,
	type PlayRef,
	type RankedPlays
} from '../records/play-ref';
import { subjectPicks } from '../records/subject';
import { recentFirst, type Tally } from '../utils/tally';
import {
	defineCampaignBuilder,
	tallyFinaleEndings,
	type CampaignBlobBase,
	type FinaleEnding,
	type FinaleEndingRule
} from './define';

/** The 26 alien glyphs by the scenario whose locations translate them, in expedition order; a
 *  scenario's glyphs are the same whichever way the expedition went. */
export const TDC_GLYPHS_BY_SCENARIO: { scenario: string; ids: string[] }[] = [
	{ scenario: 'one_last_job', ids: ['tdc_rune_a'] },
	{ scenario: 'the_western_wall', ids: ['tdc_rune_v', 'tdc_rune_w', 'tdc_rune_z'] },
	{ scenario: 'the_drowned_quarter', ids: ['tdc_rune_x', 'tdc_rune_y'] },
	{
		scenario: 'the_apiary',
		ids: ['tdc_rune_q', 'tdc_rune_r', 'tdc_rune_s', 'tdc_rune_t', 'tdc_rune_u']
	},
	{
		scenario: 'the_grand_vault',
		ids: ['tdc_rune_l', 'tdc_rune_m', 'tdc_rune_n', 'tdc_rune_o', 'tdc_rune_p']
	},
	{
		scenario: 'court_of_the_ancients',
		ids: ['tdc_rune_g', 'tdc_rune_h', 'tdc_rune_i', 'tdc_rune_j', 'tdc_rune_k']
	},
	{
		scenario: 'obsidian_canyons',
		ids: ['tdc_rune_b', 'tdc_rune_c', 'tdc_rune_d', 'tdc_rune_e', 'tdc_rune_f']
	}
];

export const TDC_GLYPH_IDS: string[] = TDC_GLYPHS_BY_SCENARIO.flatMap((g) => g.ids);

/** The six artifacts (`artifacts_earned`); all six earn `powers_combined`. */
export const TDC_ARTIFACTS: string[] = [
	'barrier_node',
	'grisly_mask',
	'tidal_tablet',
	'shard',
	'obsidian_claw',
	'clah_horror'
];

/** Each artifact's story asset card. */
export const TDC_ARTIFACT_CODES: Record<string, string> = {
	barrier_node: '11552',
	grisly_mask: '11582',
	tidal_tablet: '11611',
	shard: '11638',
	obsidian_claw: '11672a',
	clah_horror: '11688'
};

/** The Horror in Clay is earned during The Doom of Arkham itself, so it has no `hidden.kept_*`. */
const CARRIED_ARTIFACTS = TDC_ARTIFACTS.filter((id) => id !== 'clah_horror');

/** The side tasks offered at An Offer You Can't Refuse: `hidden.picked_<id>` and the task card. */
export const TDC_TASKS: { id: string; code: string }[] = [
	{ id: 'no_place_like_home', code: '11753a' },
	{ id: 'walk_in_faith', code: '11754a' },
	{ id: 'toe_the_line', code: '11755a' },
	{ id: 'good_money', code: '11756a' },
	{ id: 'prove_your_worth', code: '11757a' },
	{ id: 'do_no_harm', code: '11758a' },
	{ id: 'dreams_of_destruction', code: '11759a' },
	{ id: 'plumb_the_depths', code: '11760a' }
];

/** The dive sites, played in either direction after Expedition to R'lyeh. */
export const TDC_DIVE_SITES: string[] = [
	'the_western_wall',
	'the_drowned_quarter',
	'the_apiary',
	'the_grand_vault',
	'court_of_the_ancients',
	'obsidian_canyons'
];

/** Which way the play's expedition headed, from the log; null when it doesn't say. */
export function tdcDirectionFromRecord(rec: CampaignRecord): 'west' | 'east' | null {
	const p = readPlay(rec);
	return p.has('expedition_headed_west') ? 'west' : p.has('expedition_headed_east') ? 'east' : null;
}

/** The tasks whose story a scenario reads when an investigator holds the task ("If an investigator
 *  has the … task"), by scenario. */
export const TDC_TASK_STORIES: Record<string, string[]> = {
	the_western_wall: ['do_no_harm'],
	the_drowned_quarter: ['no_place_like_home'],
	the_apiary: ['walk_in_faith'],
	the_grand_vault: ['toe_the_line', 'good_money'],
	court_of_the_ancients: ['plumb_the_depths'],
	obsidian_canyons: ['dreams_of_destruction', 'prove_your_worth']
};

/** Each neighborhood's location card in The Doom of Arkham: Part II. */
export const TDC_FLOODED_CODES: Record<string, string> = {
	northside: '11692',
	downtown: '11693',
	easttown: '11694',
	miskatonic_university: '11695',
	rivertown: '11696',
	st_marys_hospital: '11697',
	southside: '11698'
};

export const TDC_FLOODED: string[] = [
	'downtown',
	'easttown',
	'miskatonic_university',
	'northside',
	'rivertown',
	'southside',
	'st_marys_hospital'
];

/** Each scenario's logged forks as full `section.id` keys, in display groups. */
export const TDC_OUTCOMES: Record<string, string[][]> = {
	one_last_job: [
		[
			'campaign_notes.discovered_an_alien_language',
			'campaign_notes.ruby_won_the_bet',
			'campaign_notes.ruby_lost_the_bet'
		]
	],
	the_western_wall: [
		[
			'campaign_notes.the_creature_was_defeated',
			'campaign_notes.expedition_helped_pilgrim',
			'campaign_notes.expedition_abandoned_pilgrim'
		]
	],
	the_drowned_quarter: [['artifacts_earned.barrier_node', 'campaign_notes.the_power_was_diverted']],
	the_apiary: [
		[
			'campaign_notes.pilgrims_were_saved',
			'campaign_notes.pilgrims_were_devoured',
			'campaign_notes.exterminated_the_alien_parasites',
			'artifacts_earned.grisly_mask'
		],
		// The scenario interlude read mid-scenario.
		['hidden.tdc_lost_pilgrims', 'hidden.tdc_hive_mind']
	],
	the_grand_vault: [
		['campaign_notes.the_inner_sanctum_was_unsealed', 'artifacts_earned.tidal_tablet'],
		// The Vault Core scenario interlude was read.
		['hidden.tdc_vault_core']
	],
	court_of_the_ancients: [['artifacts_earned.shard']],
	obsidian_canyons: [['artifacts_earned.obsidian_claw', 'hidden.tdc_helped_with_the_ropes']],
	the_doom_of_arkham: [['campaign_notes.stood_together', 'campaign_notes.your_allies_have_a_plan']]
};

/** The scenario holding the finale's resolutions. */
const DOOM_FINALE = 'the_doom_of_arkham_part_2';

/** The Doom of Arkham: Part II's endings, best first. */
const DOOM_ENDINGS: FinaleEndingRule[] = [
	{ id: 'banished', resolutions: ['R2'], ending: 'cthulhu_was_banished' },
	{ id: 'driven_away', resolutions: ['R1'], ending: 'cthulhu_was_driven_away' },
	{
		id: 'ruins',
		resolutions: ['R3'],
		ending: 'cthulhu_was_banished_but_arkham_was_destroyed'
	},
	{
		id: 'annihilated',
		resolutions: ['no_resolution'],
		ending: 'cthulhu_annihilated_the_city_of_arkham'
	}
];

/** The play reached the finale's end: a resolution, or an ending in the log. */
const reachedFinale = (p: Play) =>
	p.resolution(DOOM_FINALE) !== undefined || DOOM_ENDINGS.some((e) => p.has(e.ending));

/** One side task taken, as the Log tab records it beside the task's progress; newest play first. */
export interface TdcTaskAssignment {
	code: string;
	/** Null when the pick names no investigator. */
	investigator: string | null;
	finishDate: number | null;
}

/** A play that read a task's story, and who held the task (null when the Extra roster doesn't say). */
export interface TdcTaskStoryPlay extends PlayRef {
	holder: string | null;
}

/** One task's story in a scenario: the plays that read it, newest first. */
export interface TdcTaskStory {
	task: string;
	code: string;
	count: Tally;
	plays: TdcTaskStoryPlay[];
}

export interface CampaignTdc extends CampaignBlobBase {
	fold: { west: Tally; east: Tally };
	glyphs: {
		/** Glyph id → plays that translated it. */
		collected: Record<string, Tally>;
		/** Glyph id → plays that finished its scenario without translating it. */
		missed: Record<string, Tally>;
		/** Distinct glyphs ever translated. */
		everCollected: number;
		/** Scenario → distinct glyphs of its own ever translated. */
		byScenario: Record<string, number>;
		allTwentySix: Tally;
		/** The 3 plays per difficulty that translated the most glyphs. */
		mostTranslated: RankedPlays;
	};
	artifacts: {
		/** Artifact id → plays. */
		earned: Record<string, Tally>;
		/** Artifact id → plays that carried it into the finale. */
		kept: Record<string, Tally>;
		everEarned: number;
		allSix: Tally;
		/** Plays that earned the five artifacts the Sepulchre of the Sleeper checks for: every one but
		 *  The Horror in Clay, which comes later. */
		allFive: Tally;
		/** The 3 plays per difficulty that earned the most artifacts. */
		mostEarned: RankedPlays;
	};
	tasks: {
		/** Task id → plays it was picked. */
		picked: Record<string, Tally>;
		/** Task id → plays it was completed (`<id>_succeed`, written at Return to Arkham). */
		completed: Record<string, Tally>;
		assignments: TdcTaskAssignment[];
		/** Task id → the last 3 investigators who took it, newest first, each once. */
		recentTakers: Record<string, string[]>;
	};
	sepulchre: { halted: Tally; didNotConfront: Tally; innerSanctum: Tally };
	/** Scenario → the task stories it reads ({@link TDC_TASK_STORIES}), in that order. */
	taskStories: Record<string, TdcTaskStory[]>;
	/** Scenario → outcome key → plays, for every key in {@link TDC_OUTCOMES}. */
	scenarios: Record<string, Record<string, Tally>>;
	/** The Doom of Arkham's endings, best first. */
	doomEndings: FinaleEnding[];
	/** Neighborhood → plays it flooded. */
	flooded: Record<string, Tally>;
	/** The 3 plays per difficulty that reached The Doom of Arkham: Part II with the fewest
	 *  neighborhoods flooded. */
	fewestFlooded: RankedPlays;
}

/** Id → plays where `hit`, for the ids hit at least once. */
function tallyIds(
	plays: readonly Play[],
	ids: readonly string[],
	hit: (p: Play, id: string) => boolean
): Record<string, Tally> {
	const out: Record<string, Tally> = {};
	for (const id of ids) {
		const t = tallyPlays(plays, (p) => hit(p, id));
		if (t.total) out[id] = t;
	}
	return out;
}

/** The subject's picks; an investigator-less pick stays (it can't be scoped), a teammate's goes. */
function subjectAssignments(p: Play): TdcTaskAssignment[] {
	return subjectPicks(p, 'one_last_job', 'task_assignment').map(({ code, investigator }) => ({
		code,
		investigator,
		finishDate: p.rec.finishDate ?? null
	}));
}

/** Who read the task's story in this play's scenario: the subject's holder from the Extra roster,
 *  or null when the roster is empty and the log only says the group took it; undefined when the play
 *  didn't read it (the scenario wasn't played, nobody took the task, or a teammate held it). */
function storyHolder(p: Play, scenario: string, task: { id: string; code: string }) {
	if (p.resolution(scenario) === undefined) return undefined;
	if (p.choice('one_last_job', 'task_assignment')) {
		const pick = subjectPicks(p, 'one_last_job', 'task_assignment').find(
			(a) => a.code === task.code
		);
		return pick ? pick.investigator : undefined;
	}
	return p.has(`hidden.picked_${task.id}`) ? null : undefined;
}

export const buildTdc = defineCampaignBuilder<CampaignTdc>('tdc', (plays, log) => {
	const glyphsOf = (p: Play) => p.items('glyphs');
	const collected = tallyIds(plays, TDC_GLYPH_IDS, (p, id) => glyphsOf(p).has(id));
	const missed: Record<string, Tally> = {};
	for (const { scenario, ids } of TDC_GLYPHS_BY_SCENARIO)
		Object.assign(
			missed,
			tallyIds(plays, ids, (p, id) => p.resolution(scenario) !== undefined && !glyphsOf(p).has(id))
		);
	const assignments = recentFirst(plays.flatMap(subjectAssignments));
	const earned = tallyIds(plays, TDC_ARTIFACTS, (p, id) => p.has(`artifacts_earned.${id}`));
	const earnedIn = (p: Play) => TDC_ARTIFACTS.filter((id) => p.has(`artifacts_earned.${id}`));

	return {
		fold: tallyNotes(plays, { west: 'expedition_headed_west', east: 'expedition_headed_east' }),
		glyphs: {
			collected,
			missed,
			everCollected: Object.keys(collected).length,
			byScenario: Object.fromEntries(
				TDC_GLYPHS_BY_SCENARIO.map((g) => [g.scenario, g.ids.filter((id) => collected[id]).length])
			),
			allTwentySix: tallyPlays(plays, (p) => TDC_GLYPH_IDS.every((id) => glyphsOf(p).has(id))),
			mostTranslated: rankPlays(
				plays,
				(p) => TDC_GLYPH_IDS.filter((id) => glyphsOf(p).has(id)).length || null,
				{ order: 'most' }
			)
		},
		artifacts: {
			earned,
			kept: tallyIds(plays, CARRIED_ARTIFACTS, (p, id) => p.has(`hidden.kept_${id}`)),
			everEarned: Object.keys(earned).length,
			allSix: tallyPlays(plays, (p) =>
				TDC_ARTIFACTS.every((id) => p.has(`artifacts_earned.${id}`))
			),
			allFive: tallyPlays(plays, (p) =>
				CARRIED_ARTIFACTS.every((id) => p.has(`artifacts_earned.${id}`))
			),
			mostEarned: rankPlays(plays, (p) => earnedIn(p).length || null, {
				order: 'most',
				cards: (p) => earnedIn(p).map((id) => TDC_ARTIFACT_CODES[id])
			})
		},
		tasks: {
			picked: tallyIds(
				plays,
				TDC_TASKS.map((t) => t.id),
				(p, id) => p.has(`hidden.picked_${id}`)
			),
			completed: tallyIds(
				plays,
				TDC_TASKS.map((t) => t.id),
				(p, id) => p.has(`${id}_succeed`)
			),
			assignments,
			recentTakers: Object.fromEntries(
				TDC_TASKS.map(({ id, code }) => [
					id,
					[
						...new Set(
							assignments
								.filter((a) => a.code === code && a.investigator)
								.map((a) => a.investigator!)
						)
					].slice(0, 3)
				]).filter(([, takers]) => takers.length)
			)
		},
		sepulchre: tallyNotes(plays, {
			halted: 'halted_cthulhus_awakening',
			didNotConfront: 'did_not_confront_the_nightmare',
			innerSanctum: 'the_inner_sanctum_was_unsealed'
		}),
		taskStories: Object.fromEntries(
			Object.entries(TDC_TASK_STORIES).map(([scenario, ids]) => [
				scenario,
				ids.map((id): TdcTaskStory => {
					const task = TDC_TASKS.find((t) => t.id === id)!;
					const read = plays.flatMap((p) => {
						const holder = storyHolder(p, scenario, task);
						return holder === undefined ? [] : [{ p, holder }];
					});
					return {
						task: id,
						code: task.code,
						count: tallyPlays(
							read.map((r) => r.p),
							() => true
						),
						plays: read.map(({ p, holder }) => ({ ...playRef(p), holder })).sort(newestFirst)
					};
				})
			])
		),
		scenarios: Object.fromEntries(
			Object.entries(TDC_OUTCOMES).map(([scenario, groups]) => [
				scenario,
				Object.fromEntries(groups.flat().map((key) => [key, tallyPlays(plays, (p) => p.has(key))]))
			])
		),
		doomEndings: tallyFinaleEndings(plays, log, DOOM_ENDINGS),
		flooded: tallyIds(plays, TDC_FLOODED, (p, id) => p.has(`flooded_neighborhoods.${id}`)),
		fewestFlooded: rankPlays(
			plays,
			(p) =>
				reachedFinale(p)
					? TDC_FLOODED.filter((id) => p.has(`flooded_neighborhoods.${id}`)).length
					: null,
			{ order: 'fewest' }
		)
	};
});
