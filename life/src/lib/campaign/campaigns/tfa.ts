/** The Forgotten Age per-scenario tallies; Extra inputs fill in what the log leaves out. */
import { choiceNumber, pickedCards, tallyNotes, tallyPlays, type Play } from '../records/play';
import { canonInvestigator } from '../decks/card-identity';
import { subjectSet } from '../records/subject';
import type { Extent, Tally } from '../utils/tally';
import { bumpCount, bumpTally, ensureTally, extentOf } from '../utils/tally';
import {
	defineCampaignBuilder,
	tallyFinaleEndings,
	type CampaignBlobBase,
	type FinaleEnding
} from './define';

/** The provisions, in supply-sheet order. */
export const TFA_PROVISIONS = [
	'provisions',
	'medicine',
	'rope',
	'blanket',
	'canteen',
	'torches',
	'compass',
	'map',
	'binoculars',
	'chalk',
	'pendant'
];

/** The exploration scenarios with an Extra input for who gained Poisoned. */
const TFA_POISON_SCENARIOS = [
	'the_untamed_wilds',
	'the_doom_of_eztli',
	'heart_of_the_elders_part_1',
	'heart_of_the_elders_part_2'
];

const TURN_BACK_TIME = 'turn_back_time';
const SEALED_FOREVER = 'sealed_relic_of_ages_forever';

/** Yig's Fury breakpoints: 0 is Don't Tread on Me, 16+ makes Ichtaca refuse your plea at Shattered
 *  Aeons, 25+ is Bane of Yig. */
export type TfaFuryBand = 'immunity' | 'rising' | 'refuse' | 'bane';

function furyBand(fury: number): TfaFuryBand {
	if (fury <= 0) return 'immunity';
	if (fury < 16) return 'rising';
	if (fury < 25) return 'refuse';
	return 'bane';
}

/** The Depths of Yoth starting agenda a final Fury seeds; 0 is the special setup with Yig in play. */
function depthsAgendaFor(fury: number): number {
	if (fury <= 0) return 0;
	if (fury <= 5) return 1;
	if (fury <= 10) return 2;
	if (fury <= 14) return 3;
	if (fury <= 17) return 4;
	if (fury <= 20) return 5;
	return 6;
}

export interface TfaFuryRun {
	finishDate: number | null;
	fury: number;
	band: TfaFuryBand;
	/** The Depths of Yoth starting agenda this Fury seeds. */
	depthsAgenda: number;
}

/** A two-way decision of Threads of Fate's branching map. */
export interface TfaFork {
	id: 'relic' | 'ichtaca' | 'bond' | 'alejandro';
	a: Tally;
	b: Tally;
	/** The side more plays took, `a` on a tie; null when neither was recorded. */
	lead: 'a' | 'b' | null;
	/** Known only from an Extra input. */
	nonLog?: boolean;
}

export interface TfaStanding {
	/** Every note about them, summed. */
	recorded: number;
}

export interface CampaignTfa extends CampaignBlobBase {
	/** Yig's Fury. The log keeps only each play's final value; Fury only rises, so it is an upper
	 *  bound for the checks along the way. */
	vengeance: Extent & {
		lifetime: number;
		/** Ascending by agenda. */
		depthsAgenda: { agenda: number; plays: Tally }[];
		/** Plays ending on 16+ Fury. */
		ichtacaRefused: Tally;
		/** Oldest first. */
		runs: TfaFuryRun[];
	};
	/** Provision id → times the subject's investigators took it. */
	supplies: Record<string, number>;
	/** Plays that recorded supplies. */
	suppliesRuns: number;
	/** Of those, plays where the subject took nothing. */
	suppliesEmptyRuns: Tally;
	ichtaca: { trust: Tally; wary: Tally; bond: Tally; inTheDark: Tally } & TfaStanding;
	alejandro: {
		followed: Tally;
		remained: Tally;
		rescued: Tally;
		missing: Tally;
		trust: Tally;
	} & TfaStanding;
	harbinger: {
		/** The log's final `harbinger_alive` damage. */
		final: Extent;
		/** Extra: the damage dealt at each appearance. */
		eztli: Extent;
		hote2: Extent;
		/** Plays whose every recorded damage value was 0. */
		neverDamaged: Tally;
	};
	/** Extra, the subject's investigators only. */
	poison: {
		total: number;
		/** Most poisoned first. */
		byInvestigator: { code: string; count: number }[];
		/** Scenario id → poisonings there. */
		byScenario: Record<string, number>;
		/** Both parts of Heart of the Elders together. */
		heartOfTheElders: number;
	};
	untamedWilds: { clearedPath: Tally };
	/** `retriesMax` is Extra. */
	doomOfEztli: { investigatorsRelic: Tally; alejandroRelic: Tally; retriesMax: number | null };
	threadsOfFate: {
		/** In book order: the relic to Alejandro (a) or Harlan (b), Ichtaca stopped (a) or let go
		 *  (b, the Extra `ichtaca_conversation`), a bond forged (a) or Ichtaca left in the dark (b),
		 *  Alejandro rescued (a) or missing (b). */
		forks: TfaFork[];
		forgingOwnPath: Tally;
	};
	/** Knowing 6 paths skips Heart of the Elders, Part 1. */
	boundaryBeyond: { pathsKnownMax: number | null; part1Skipped: Tally; ichtacaConfidence: Tally };
	/** Extra: whom you consulted at Heart of the Elders, Part 1. */
	heartOfElders: {
		consultIchtaca: Tally;
		consultAlejandro: Tally;
		consultJournal: Tally;
		consultNothing: Tally;
	};
	cityOfArchives: {
		cooperated: Tally;
		resisted: Tally;
		memoriesExpunged: Tally;
		perfected: Tally;
		successful: Tally;
		backfired: Tally;
		backfiredSpectacularly: Tally;
		/** Extra: the subject's investigators who suffered the body-swap aftermath, over all plays. */
		yithianAftermath: number;
	};
	/** Extra. */
	depthsOfYoth: { finalDepth: Extent };
	/** Shattered Aeons' endings, best first; `turned_back` (R5) leads on to Turn Back Time. */
	shatteredAeons: { endings: FinaleEnding[] };
	/** A lost Turn Back Time logs nothing of its own, so `reached` also counts plays with its XP or
	 *  resolution recorded. */
	turnBackTime: { reached: Tally; sealedForever: Tally };
}

/** A `cards` Extra input's investigators; a play with the subject's decks keeps only the subject's
 *  own, a play without them can't be scoped and keeps everyone. */
function subjectCodes(p: Play, scenario: string, id: string): string[] {
	const codes = pickedCards(p, scenario, id).map(canonInvestigator);
	const subject = subjectSet(p);
	return subject.size === 0 ? codes : codes.filter((c) => subject.has(c));
}

/** The provisions the subject's investigators took, scoped like {@link subjectCodes}; supply items
 *  are `<investigator>.<provision>`. */
function subjectSupplies(p: Play): string[] {
	const subject = subjectSet(p);
	return [...p.items('supplies')].flatMap((item) => {
		const dot = item.indexOf('.');
		if (dot < 0) return [];
		const inv = canonInvestigator(item.slice(0, dot));
		return subject.size === 0 || subject.has(inv) ? [item.slice(dot + 1)] : [];
	});
}

const sum = (tallies: Record<string, Tally>) =>
	Object.values(tallies).reduce((n, t) => n + t.total, 0);

function fork(id: TfaFork['id'], a: Tally, b: Tally, nonLog = false): TfaFork {
	const lead = a.total + b.total === 0 ? null : a.total >= b.total ? 'a' : 'b';
	return { id, a, b, lead, ...(nonLog ? { nonLog } : {}) };
}

export const buildTfa = defineCampaignBuilder<CampaignTfa>('tfa', (plays, log) => {
	const runs: TfaFuryRun[] = plays
		.flatMap((p) => {
			const fury = p.count('yigs_fury');
			if (fury === undefined) return [];
			const finishDate = p.rec.finishDate ?? null;
			return [{ finishDate, fury, band: furyBand(fury), depthsAgenda: depthsAgendaFor(fury) }];
		})
		.sort((a, b) => (a.finishDate ?? 0) - (b.finishDate ?? 0));
	const agendaPlays: Record<string, Tally> = {};
	for (const p of plays) {
		const fury = p.count('yigs_fury');
		if (fury !== undefined)
			bumpTally(ensureTally(agendaPlays, String(depthsAgendaFor(fury))), p.difficulty);
	}

	const supplies: Record<string, number> = {};
	let suppliesRuns = 0;
	for (const p of plays) {
		if (!p.items('supplies').size) continue;
		suppliesRuns += 1;
		for (const id of subjectSupplies(p)) bumpCount(supplies, id);
	}

	const ichtaca = tallyNotes(plays, {
		trust: 'earned_ichtacas_trust',
		wary: 'ichtaca_is_wary',
		bond: 'forged_bond_with_ichtaca',
		inTheDark: 'ichtaca_in_the_dark'
	});
	const alejandro = tallyNotes(plays, {
		followed: 'alejandro_followed_to_ruins',
		remained: 'alejandro_remained_at_camp',
		rescued: 'rescued_alejandro',
		missing: 'alejandro_is_missing',
		trust: 'earned_alejandros_trust'
	});

	const damageOf = (p: Play) => ({
		final: p.count('harbinger_alive'),
		eztli: choiceNumber(p, 'the_doom_of_eztli', 'harbinger_damage'),
		hote2: choiceNumber(p, 'heart_of_the_elders_part_2', 'harbinger_damage')
	});
	const damage = plays.map(damageOf);

	const poisonBy: Record<string, number> = {};
	const byScenario: Record<string, number> = {};
	for (const p of plays)
		for (const scenario of TFA_POISON_SCENARIOS)
			for (const code of subjectCodes(p, scenario, 'poisoned')) {
				bumpCount(poisonBy, code);
				bumpCount(byScenario, scenario);
			}

	const paths = plays.map((p) => p.count('paths_known'));
	const consulted = (who: string) =>
		tallyPlays(plays, (p) => p.choice('heart_of_the_elders_part_1', 'consult') === who);
	const conversation = (value: string) =>
		tallyPlays(plays, (p) => p.choice('threads_of_fate', 'ichtaca_conversation') === value);
	const relic = tallyNotes(plays, {
		toAlejandro: 'gave_relic_to_alejandro',
		toHarlan: 'gave_relic_to_harlan'
	});

	return {
		vengeance: {
			...extentOf(runs.map((r) => r.fury)),
			lifetime: runs.reduce((n, r) => n + r.fury, 0),
			depthsAgenda: Object.entries(agendaPlays)
				.map(([agenda, tally]) => ({ agenda: Number(agenda), plays: tally }))
				.sort((a, b) => a.agenda - b.agenda),
			ichtacaRefused: tallyPlays(plays, (p) => {
				const fury = p.count('yigs_fury');
				return fury !== undefined && ['refuse', 'bane'].includes(furyBand(fury));
			}),
			runs
		},
		supplies,
		suppliesRuns,
		suppliesEmptyRuns: tallyPlays(
			plays,
			(p) => p.items('supplies').size > 0 && !subjectSupplies(p).length
		),
		ichtaca: { ...ichtaca, recorded: sum(ichtaca) },
		alejandro: { ...alejandro, recorded: sum(alejandro) },
		harbinger: {
			final: extentOf(damage.map((d) => d.final)),
			eztli: extentOf(damage.map((d) => d.eztli)),
			hote2: extentOf(damage.map((d) => d.hote2)),
			neverDamaged: tallyPlays(plays, (p) => {
				const d = damageOf(p);
				const values = [d.final, d.eztli, d.hote2].filter((v) => v !== undefined);
				return values.length > 0 && values.every((v) => v === 0);
			})
		},
		poison: {
			total: Object.values(poisonBy).reduce((a, b) => a + b, 0),
			byInvestigator: Object.entries(poisonBy)
				.map(([code, count]) => ({ code, count }))
				.sort((a, b) => b.count - a.count),
			byScenario,
			heartOfTheElders:
				(byScenario.heart_of_the_elders_part_1 ?? 0) + (byScenario.heart_of_the_elders_part_2 ?? 0)
		},
		untamedWilds: tallyNotes(plays, { clearedPath: 'cleared_path_to_temple' }),
		doomOfEztli: {
			...tallyNotes(plays, {
				investigatorsRelic: 'investigators_recovered_relic',
				alejandroRelic: 'alejandro_recovered_relic'
			}),
			retriesMax: extentOf(plays.map((p) => choiceNumber(p, 'the_doom_of_eztli', 'retries'))).max
		},
		threadsOfFate: {
			forks: [
				fork('relic', relic.toAlejandro, relic.toHarlan),
				fork('ichtaca', conversation('stop_her'), conversation('let_her_leave'), true),
				fork('bond', ichtaca.bond, ichtaca.inTheDark),
				fork('alejandro', alejandro.rescued, alejandro.missing)
			],
			...tallyNotes(plays, { forgingOwnPath: 'forging_own_path' })
		},
		boundaryBeyond: {
			pathsKnownMax: extentOf(paths).max,
			part1Skipped: tallyPlays(plays, (p) => (p.count('paths_known') ?? 0) >= 6),
			...tallyNotes(plays, { ichtacaConfidence: 'ichtaca_has_confidence' })
		},
		heartOfElders: {
			consultIchtaca: consulted('ichtaca'),
			consultAlejandro: consulted('alejandro'),
			consultJournal: consulted('journal'),
			consultNothing: consulted('nothing')
		},
		cityOfArchives: {
			...tallyNotes(plays, {
				cooperated: 'cooperated_with_yithians',
				resisted: 'resisted_captivity',
				memoriesExpunged: 'had_memories_expunged',
				perfected: 'process_was_perfected',
				successful: 'process_was_successful',
				backfired: 'process_backfired',
				backfiredSpectacularly: 'process_backfired_spectacularly'
			}),
			yithianAftermath: plays.reduce(
				(n, p) => n + subjectCodes(p, 'the_city_of_archives', 'yithian_aftermath').length,
				0
			)
		},
		depthsOfYoth: {
			finalDepth: extentOf(plays.map((p) => choiceNumber(p, 'the_depths_of_yoth', 'final_depth')))
		},
		shatteredAeons: {
			endings: tallyFinaleEndings(plays, log, [
				{ id: 'mended', resolutions: ['R1'], ending: 'mended_tear_in_time' },
				{ id: 'serpents', resolutions: ['R2'], ending: 'investigators_saved_serpents' },
				{ id: 'yithians', resolutions: ['R3'], ending: 'investigators_saved_yithians' },
				// R5 turns back time; the campaign ends in Turn Back Time, sealing the Relic or not.
				{ id: 'sealed', resolutions: ['R5'], ending: 'sealed_relic_of_ages_forever' },
				{ id: 'unwoven', resolutions: ['R4'], ending: 'fabric_of_time_unwoven' }
			])
		},
		turnBackTime: {
			reached: tallyPlays(
				plays,
				(p) =>
					TURN_BACK_TIME in (p.rec.scenarioXp ?? {}) ||
					p.resolution(TURN_BACK_TIME) !== undefined ||
					p.has(SEALED_FOREVER)
			),
			...tallyNotes(plays, { sealedForever: SEALED_FOREVER })
		}
	};
});
