/** The Feast of Hemlock Vale: the villagers' relationship arcs, each scenario's logged outcomes,
 *  the Day/Night schedule and how Fate of the Vale ended. */
import { getCampaignLog } from '@5argon/arkham-campaign-data';
import type { CampaignRecord } from '../records/campaign-record';
import { sectionTitle } from '../records/campaign-log-source';
import {
	choiceNumber,
	pickedCards,
	readPlay,
	tallyNotes,
	tallyPlays,
	type Play
} from '../records/play';
import {
	newestFirst,
	playRef,
	rankPlays,
	type PlayRef,
	type RankedPlays
} from '../records/play-ref';
import { investigatorCounts, subjectAmong } from '../records/subject';
import {
	bumpCount,
	bumpTally,
	emptyTally,
	ensureTally,
	extentOf,
	recentFirst,
	type DatedCard,
	type Tally
} from '../utils/tally';
import {
	defineCampaignBuilder,
	tallyFinaleEndings,
	type CampaignBlobBase,
	type FinaleEnding,
	type FinaleEndingRule
} from './define';

const log = getCampaignLog('fhv');

/** Prelude entries carry their ArkhamCards file id (`07_the_first_evening`); campaign-data names
 *  the scenario without the number. */
const scenarioOf = (entryScenario: string) => entryScenario.replace(/^\d+_/, '');

export interface FhvVillagerDef {
	id: string;
	/** The highest relationship level. */
	max: number;
	/** Every note in the villager's log section, with the scenario that records it. */
	milestones: { id: string; scenario: string }[];
}

/** The eight villagers in campaign-log order, Mother Rachel first. */
export const FHV_VILLAGERS: FhvVillagerDef[] = (log?.db.sections ?? [])
	.filter((s) => s.type === 'relationship')
	.map((s) => ({
		id: s.id,
		max: s.max ?? 0,
		milestones: (log?.db.entries ?? [])
			.filter((e) => e.section === s.id && e.kind === 'note' && !e.hidden)
			.map((e) => ({ id: e.id, scenario: scenarioOf(e.scenario) }))
	}));

/** The villagers who can dance, stand by you or sacrifice themselves; Mother Rachel never does. */
export const FHV_DANCERS = FHV_VILLAGERS.map((v) => v.id).filter((id) => id !== 'rachel');

export function fhvVillagerName(id: string): string {
	return log ? sectionTitle(log, id) : id;
}

/** The areas on the survey checklist. */
export const FHV_AREAS: string[] =
	log?.db.sections.find((s) => s.id === 'areas_surveyed')?.items?.map((i) => i.id) ?? [];

/** Codex 1 to 8 are the villagers in campaign-log order, whose story assets are 10693 (Mother
 *  Rachel) to 10700 (Theo Peters). */
const VILLAGER_CODE_BASE = 10692;
const villagerOfCode = (code: string) => FHV_VILLAGERS[Number(code) - VILLAGER_CODE_BASE - 1]?.id;

/** A villager's story asset card (10693 Mother Rachel … 10700 Theo Peters). */
export function fhvVillagerCode(id: string): string {
	return String(VILLAGER_CODE_BASE + FHV_VILLAGERS.findIndex((v) => v.id === id) + 1);
}

/** Scenario → the villagers whose Codex entry it can read: the card choices of its Extra
 *  `codex_read` question ("Residents whose Codex entry was read"). Scenario order. */
export const FHV_MEETABLE: Record<string, string[]> = Object.fromEntries(
	(log?.db.scenarioMeta ?? []).flatMap((m) => {
		const codes = m.choices?.find((c) => c.id === 'codex_read')?.cardFilter?.codes;
		const villagers = (codes ?? []).map(villagerOfCode).filter((v): v is string => !!v);
		return villagers.length ? [[m.id, villagers]] : [];
	})
);

/** Which villagers are in a Day scenario's play area on each day, from each scenario's setup
 *  ("If it is Day 1 …"). No villager is there at Night. A villager crossed out by then stays out. */
export const FHV_DAY_RESIDENTS: Record<string, Record<string, number[]>> = {
	written_in_rock: { river: [1], simeon: [1, 2], leah: [3] },
	hemlock_house: { gideon: [1], william: [1, 2], judith: [2, 3], theo: [3] },
	the_silent_heath: { leah: [1], rachel: [3] },
	the_lost_sister: { theo: [1, 2], gideon: [2, 3], william: [3] },
	the_thing_in_the_depths: { judith: [1], river: [2, 3] }
};

/** The Day/Night slots in clock order, as the Extra `played_on` pick names them. */
const SLOTS = ['day_1_day', 'day_1_night', 'day_2_day', 'day_2_night', 'day_3_day', 'day_3_night'];

/** Scenarios whose Day/Night slot is an Extra `played_on` pick; the log never records it. */
const SCHEDULABLE = (log?.db.scenarioMeta ?? [])
	.filter((s) => s.choices?.some((c) => c.id === 'played_on'))
	.map((s) => s.id);

/** Each scenario passport's logged outcomes (full log keys) and the villagers it pictures. */
export const FHV_PASSPORTS: Record<string, { villagers: string[]; keys: string[] }> = {
	written_in_rock: {
		villagers: ['simeon', 'leah'],
		keys: [
			'simeon.simeon_survived',
			'leah.leah_and_simeon_were_reunited',
			'leah.leah_saw_something_in_the_mine',
			'simeon.simeon_disappeared',
			'campaign_notes.survived_the_horrors_in_the_rock'
		]
	},
	hemlock_house: {
		villagers: ['william', 'judith'],
		keys: ['hidden.found_little_sylvie']
	},
	the_silent_heath: {
		villagers: ['leah'],
		keys: [
			'campaign_notes.laid_the_pearl_family_to_rest',
			'campaign_notes.remains_were_partially_recovered',
			'campaign_notes.madame_pearls_diary_was_recovered',
			'leah.searched_the_pearl_ruins'
		]
	},
	the_lost_sister: {
		villagers: ['theo', 'gideon'],
		keys: [
			'campaign_notes.the_peters_family_was_reunited',
			'campaign_notes.elizabeth_peters_was_saved',
			'theo.theo_reconciled_with_helen',
			'gideon.gideon_found_his_treasure'
		]
	},
	the_thing_in_the_depths: {
		villagers: ['judith'],
		keys: [
			'campaign_notes.thing_in_the_depths_was_defeated',
			'judith.judith_shared_a_grudge',
			'campaign_notes.chelydran_hybrid_lived',
			'campaign_notes.chelydran_hybrid_perished',
			'campaign_notes.chelydran_hybrid_devoured'
		]
	},
	the_twisted_hollow: {
		villagers: ['rachel'],
		keys: [
			'campaign_notes.bertie_was_rescued',
			'campaign_notes.bertie_was_lost_in_the_woods',
			'campaign_notes.mother_rachel_showed_the_way',
			'campaign_notes.lost_the_path',
			'campaign_notes.the_bear_was_wounded',
			'judith.judith_saved_your_ass',
			'theo.theo_distracted_the_bear',
			'rachel.mother_rachel_intervened'
		]
	},
	the_longest_night: {
		villagers: [],
		keys: [
			'campaign_notes.captives_were_saved',
			'campaign_notes.many_captives_were_lost',
			'campaign_notes.all_the_captives_were_lost',
			'campaign_notes.faced_the_night_alone',
			'campaign_notes.dr_marquez_has_a_plan'
		]
	}
};

/** Fate of the Vale's Act 3a versions and the endings each act's resolutions record (printed on
 *  the act's back). */
export const FHV_FATE_VERSIONS: { id: string; resolutions: string[]; endings: string[] }[] = [
	{
		id: 'v1',
		resolutions: ['R1', 'R2'],
		endings: [
			'dr_marquez_sacrificed_herself_for_the_vale',
			'investigators_sacrificed_themselves_for_the_vale'
		]
	},
	{ id: 'v2', resolutions: ['R3'], endings: ['the_vale_was_saved'] },
	{ id: 'v3', resolutions: ['R4'], endings: ['the_vale_burned'] },
	{ id: 'v4', resolutions: ['R5'], endings: ['barely_survived'] }
];
/** A Fate of the Vale ending; its id is the Campaign Note that records it. */
const fateEnding = (id: string, resolution: string): FinaleEndingRule => ({
	id,
	resolutions: [resolution],
	ending: id
});
/** Best first. */
const FATE_ENDINGS = [
	fateEnding('investigators_sacrificed_themselves_for_the_vale', 'R2'),
	fateEnding('the_vale_was_saved', 'R3'),
	fateEnding('the_vale_burned', 'R4'),
	fateEnding('dr_marquez_sacrificed_herself_for_the_vale', 'R1'),
	fateEnding('barely_survived', 'R5'),
	fateEnding('became_the_true_feast_of_hemlock_vale', 'no_resolution')
];

/** The Act 3a version a play faced, from its ending. A loss records no ending, so only the hidden
 *  act note places it. */
export function fateVersionFromRecord(rec: CampaignRecord): string | null {
	const p = readPlay(rec);
	const byEnding = FHV_FATE_VERSIONS.find((v) => v.endings.some((e) => p.has(e)));
	const byAct = FHV_FATE_VERSIONS.find((v) => p.has(`hidden.fate_of_the_vale_act_3a_${v.id}`));
	return (byEnding ?? byAct)?.id ?? null;
}

export interface FhvVillagerTally {
	/** Highest relationship level reached; null when never recorded. */
	maxScore: number | null;
	/** The newest play that reached it, for its campaign log. */
	maxCampaignId: string | null;
	/** Milestone id → plays. */
	milestones: Record<string, number>;
	danced: Tally;
	stood: Tally;
	sacrificed: Tally;
	/** Saved in the finale (the hidden `fate_of_the_vale_saved_<id>` note). */
	saved: Tally;
	/** The scenarios their Codex entry was read in, in scenario order, with the plays. */
	metIn: { scenario: string; plays: Tally }[];
}

/** One scenario that surveys an area: its plays and surveys by the time it was played. */
export interface FhvTimelineRow {
	scenario: string;
	/** The area its play can survey. */
	area: string;
	/** Slot (`day_<n>_day` / `day_<n>_night`) or `unknown` (no Day/Night answer) → plays there and
	 *  those that surveyed the area. */
	times: Record<string, { played: Tally; surveyed: Tally }>;
}

/** One play's five Day and Night spots (Day 1, Night 1, Day 2, Night 2, Day 3) and the scenario
 *  played at each; null where none is recorded. */
export interface FhvRoute extends PlayRef {
	slots: (string | null)[];
}

/** The five spots a route lists, in clock order. */
export const FHV_ROUTE_SLOTS = [
	'day_1_day',
	'day_1_night',
	'day_2_day',
	'day_2_night',
	'day_3_day'
];

export interface FhvResidentsSlot {
	/** The Extra `played_on` slot, `day_<n>_day` or `day_<n>_night`. */
	slot: string;
	/** Plays that took the scenario on this slot. */
	plays: Tally;
	/** Villager there then → plays that read their Codex entry; empty at Night. */
	met: Record<string, Tally>;
}

export interface CampaignFhv extends CampaignBlobBase {
	/** Area id → plays that surveyed it. */
	areas: Record<string, Tally>;
	schedule: {
		playedTwistedHollow: Tally;
		playedLongestNight: Tally;
		/** Plays that recorded neither night scenario's outcomes. */
		skippedBothNights: Tally;
		/** Each area's scenario in campaign order, played and surveyed by time. The two night
		 *  scenarios are always Night 1 (The Twisted Hollow) and Night 2 (The Longest Night). */
		timeline: FhvTimelineRow[];
	};
	villagers: Record<string, FhvVillagerTally>;
	/** Every play's route, newest first. */
	routes: FhvRoute[];
	/** Day scenario → its Day and Night slots in clock order (Night 3 only once played), with the
	 *  plays on each and, by Day, how often each villager there was met. */
	residentsBySlot: Record<string, FhvResidentsSlot[]>;
	/** Distinct villagers befriended (relationship 2+), at their highest level, and ever stood by
	 *  you, sacrificed or saved. */
	valeSummary: {
		befriended: number;
		maxed: number;
		stood: number;
		sacrificed: number;
		saved: number;
	};
	/** The Second Evening. */
	dance: {
		helen: Tally;
		rachelDoubts: Tally;
		/** The 3 plays with the most dance partners per difficulty, Helen included. */
		mostPartners: RankedPlays;
		/** Plays with any dance recorded. */
		plays: Tally;
	};
	/** Extra `hemlock_house.the_argument`. */
	argument: { william: Tally; judith: Tally; neither: Tally };
	longestNight: {
		/** Extra `the_longest_night.rachel_stance`. */
		rachel: { confront: Tally; hide: Tally };
		/** Extra `the_longest_night.captives_damage`: the 3 plays that let the least damage onto
		 *  the Captives per difficulty (0 = a flawless defence). */
		leastDamage: RankedPlays;
	};
	finalEvening: {
		believed: Tally;
		lied: Tally;
		interrupted: Tally;
		truce: Tally;
		gideonTale: Tally;
		fireworks: Tally;
	};
	bertie: { epiphany: Tally; perished: Tally };
	/** Fate of the Vale's endings, best first; each id is its Campaign Note. */
	fateEndings: FinaleEnding[];
	/** The Hemlock Curse on the subject's investigators (each who finished their meal). */
	curse: {
		/** Every cursed investigator of the subject's, as the card with its play, newest first. */
		cursed: DatedCard[];
	};
	/** Scenario → full log key → plays, for the outcomes its passport lists. */
	scenarios: Record<string, Record<string, Tally>>;
}

const CURSE = 'hemlock_curse_count';

/** The subject's investigators who finished their meal; the curse counter is per investigator. */
function cursedInvestigators(p: Play): string[] {
	return [
		...new Set(
			subjectAmong(
				p,
				investigatorCounts(p, CURSE)
					.filter((c) => c.count > 0)
					.map((c) => c.investigator)
			)
		)
	];
}

function danceSpread(p: Play): number {
	const residents = FHV_DANCERS.filter((d) => p.has(`${d}.${d}_shared_a_dance`)).length;
	return residents + (p.has('helen_shared_a_dance') ? 1 : 0);
}

/** The villagers whose Codex entry a play read in a scenario (its Extra `codex_read` answer). */
function metBy(p: Play, scenario: string): Set<string> {
	const ids = pickedCards(p, scenario, 'codex_read').map(villagerOfCode);
	return new Set(ids.filter((v): v is string => !!v));
}

/** A play went through the scenario: its Day/Night slot, a Codex answer, a resolution or its route
 *  says so. */
function playedIn(p: Play, scenario: string): boolean {
	return (
		!!p.choice(scenario, 'played_on') ||
		!!p.choice(scenario, 'codex_read') ||
		p.resolution(scenario) !== undefined ||
		!!p.rec.route?.includes(scenario)
	);
}

/** The scenarios a villager's Codex entry was read in, with the plays; unread ones left out. */
function metIn(plays: readonly Play[], villager: string): { scenario: string; plays: Tally }[] {
	return Object.entries(FHV_MEETABLE)
		.filter(([, villagers]) => villagers.includes(villager))
		.map(([scenario]) => ({
			scenario,
			plays: tallyPlays(plays, (p) => metBy(p, scenario).has(villager))
		}))
		.filter((s) => s.plays.total > 0);
}

/** A villager's highest relationship level and the newest play that reached it. */
function maxRelationship(
	plays: readonly Play[],
	villager: string
): { maxScore: number | null; maxCampaignId: string | null } {
	const maxScore = extentOf(plays.map((p) => p.count(villager))).max;
	const best = plays
		.filter((p) => maxScore !== null && p.count(villager) === maxScore)
		.sort((a, b) => (b.rec.finishDate ?? -Infinity) - (a.rec.finishDate ?? -Infinity))[0];
	return { maxScore, maxCampaignId: best?.rec.campaignId ?? null };
}

/** A Day scenario's three days: the plays on each Day slot and, for each villager there that day,
 *  the plays that read their Codex entry. */
function tallyResidentsBySlot(plays: readonly Play[], scenario: string): FhvResidentsSlot[] {
	const residents = FHV_DAY_RESIDENTS[scenario] ?? {};
	return SLOTS.map((slot) => {
		const onSlot = plays.filter((p) => p.choice(scenario, 'played_on') === slot);
		const day = Number(/^day_(\d)_day$/.exec(slot)?.[1] ?? 0);
		const met: Record<string, Tally> = {};
		for (const [villager, days] of Object.entries(residents))
			if (days.includes(day))
				met[villager] = tallyPlays(onSlot, (p) => metBy(p, scenario).has(villager));
		return { slot, plays: tallyPlays(onSlot, () => true), met };
	}).filter((s) => s.slot !== 'day_3_night' || s.plays.total > 0);
}

export const buildFhv = defineCampaignBuilder<CampaignFhv>('fhv', (plays, log) => {
	const areas: Record<string, Tally> = {};
	for (const p of plays)
		for (const a of FHV_AREAS)
			if (p.has(`areas_surveyed.${a}`)) bumpTally(ensureTally(areas, a), p);

	const villagers: Record<string, FhvVillagerTally> = {};
	for (const v of FHV_VILLAGERS) {
		const milestones: Record<string, number> = {};
		for (const p of plays)
			for (const ms of v.milestones) if (p.has(`${v.id}.${ms.id}`)) bumpCount(milestones, ms.id);
		villagers[v.id] = {
			...maxRelationship(plays, v.id),
			milestones,
			...tallyNotes(plays, {
				danced: `${v.id}.${v.id}_shared_a_dance`,
				stood: `${v.id}.${v.id}_stood_by_you`,
				sacrificed: `${v.id}.${v.id}_sacrificed_himself`,
				saved: `hidden.fate_of_the_vale_saved_${v.id}`
			}),
			metIn: metIn(plays, v.id)
		};
	}
	const residents = FHV_VILLAGERS.map((v) => ({ max: v.max, t: villagers[v.id] }));
	const residentsWith = (pred: (r: (typeof residents)[number]) => boolean) =>
		residents.filter(pred).length;

	const scenarios: Record<string, Record<string, Tally>> = {};
	for (const [id, { keys }] of Object.entries(FHV_PASSPORTS)) {
		const counts: Record<string, Tally> = (scenarios[id] = {});
		for (const key of keys) counts[key] = tallyPlays(plays, (p) => p.has(key));
	}
	const reached = (scenario: string) => (p: Play) =>
		FHV_PASSPORTS[scenario].keys.some((key) => p.has(key));
	const hollow = reached('the_twisted_hollow');
	const night = reached('the_longest_night');

	/** The scenario each area is surveyed in, from the log's own entries. */
	const areaScenario = Object.fromEntries(
		(log.db.entries ?? [])
			.filter((e) => e.section === 'areas_surveyed' && e.scenario)
			.map((e) => [e.id, scenarioOf(e.scenario!)])
	);
	const FIXED_NIGHT: Record<string, { slot: string; reached: (p: Play) => boolean }> = {
		the_twisted_hollow: { slot: 'day_1_night', reached: hollow },
		the_longest_night: { slot: 'day_2_night', reached: night }
	};
	const timeline: FhvTimelineRow[] = FHV_AREAS.filter((a) => areaScenario[a]).map((area) => {
		const scenario = areaScenario[area];
		const times: FhvTimelineRow['times'] = {};
		for (const p of plays) {
			const fixed = FIXED_NIGHT[scenario];
			const slot = fixed
				? fixed.reached(p)
					? fixed.slot
					: null
				: playedIn(p, scenario) || p.has(`areas_surveyed.${area}`)
					? (p.choice(scenario, 'played_on') ?? 'unknown')
					: null;
			if (!slot) continue;
			const t = (times[slot] ??= { played: emptyTally(), surveyed: emptyTally() });
			bumpTally(t.played, p);
			if (p.has(`areas_surveyed.${area}`)) bumpTally(t.surveyed, p);
		}
		return { scenario, area, times };
	});

	const choice = (scenario: string, id: string, value: string) =>
		tallyPlays(plays, (p) => p.choice(scenario, id) === value);

	return {
		areas,
		schedule: {
			playedTwistedHollow: tallyPlays(plays, hollow),
			playedLongestNight: tallyPlays(plays, night),
			skippedBothNights: tallyPlays(plays, (p) => !hollow(p) && !night(p)),
			timeline
		},
		villagers,
		routes: plays
			.map((p): FhvRoute => ({
				...playRef(p),
				slots: FHV_ROUTE_SLOTS.map(
					(slot) =>
						SCHEDULABLE.find((sc) => p.choice(sc, 'played_on') === slot) ??
						Object.entries(FIXED_NIGHT).find(
							([, night]) => night.slot === slot && night.reached(p)
						)?.[0] ??
						null
				)
			}))
			.filter((r) => r.slots.some(Boolean))
			.sort(newestFirst),
		residentsBySlot: Object.fromEntries(
			Object.keys(FHV_DAY_RESIDENTS).map((sc) => [sc, tallyResidentsBySlot(plays, sc)])
		),
		valeSummary: {
			befriended: residentsWith(({ t }) => (t.maxScore ?? 0) >= 2),
			maxed: residentsWith(({ t, max }) => (t.maxScore ?? 0) >= max),
			stood: residentsWith(({ t }) => t.stood.total > 0),
			sacrificed: residentsWith(({ t }) => t.sacrificed.total > 0),
			saved: residentsWith(({ t }) => t.saved.total > 0)
		},
		dance: {
			...tallyNotes(plays, {
				helen: 'helen_shared_a_dance',
				rachelDoubts: 'rachel.mother_rachel_shared_her_doubts'
			}),
			mostPartners: rankPlays(plays, (p) => danceSpread(p) || null, { order: 'most' }),
			plays: tallyPlays(plays, (p) => danceSpread(p) > 0)
		},
		argument: {
			william: choice('hemlock_house', 'the_argument', 'william'),
			judith: choice('hemlock_house', 'the_argument', 'judith'),
			neither: choice('hemlock_house', 'the_argument', 'neither')
		},
		longestNight: {
			rachel: {
				confront: choice('the_longest_night', 'rachel_stance', 'confront'),
				hide: choice('the_longest_night', 'rachel_stance', 'hide')
			},
			leastDamage: rankPlays(
				plays,
				(p) => choiceNumber(p, 'the_longest_night', 'captives_damage') ?? null,
				{ order: 'fewest' }
			)
		},
		finalEvening: tallyNotes(plays, {
			believed: 'believed',
			lied: 'lied_to_mother_rachel',
			interrupted: 'interrupted_the_feast',
			truce: 'the_hemlocks_made_a_truce',
			gideonTale: 'gideon.gideon_finished_the_tale_of_the_annabelle_lee',
			fireworks: 'the_vale_is_full_of_fireworks'
		}),
		bertie: tallyNotes(plays, { epiphany: 'bertie_had_an_epiphany', perished: 'bertie_perished' }),
		fateEndings: tallyFinaleEndings(plays, log, FATE_ENDINGS),
		curse: {
			cursed: recentFirst(
				plays.flatMap((p) =>
					cursedInvestigators(p).map((code) => ({
						code,
						finishDate: p.rec.finishDate ?? null,
						campaignId: p.rec.campaignId ?? null
					}))
				)
			)
		},
		scenarios
	};
});
