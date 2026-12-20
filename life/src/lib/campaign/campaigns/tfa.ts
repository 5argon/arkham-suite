/** The Forgotten Age per-scenario tallies; Extra inputs fill in what the log leaves out. */
import { choiceNumber, pickedCards, tallyNotes, tallyPlays, type Play } from '../records/play';
import { canonInvestigator } from '../decks/card-identity';
import { subjectSet } from '../records/subject';
import { originalScenarioOf } from '../records/campaign-family';
import type { DatedCard, Extent, Tally } from '../utils/tally';
import { bumpCount, bumpTally, ensureTally, extentOf, recentFirst } from '../utils/tally';
import {
	defineCampaignBuilder,
	tallyFinaleEndings,
	type CampaignBlobBase,
	type FinaleEnding
} from './define';
import { rankPlays, type RankedPlays } from '../records/play-ref';
import { parseSupplyPurchases } from '../records/supply-purchases';

/** A deck of a play: its investigator as `code`, the deck when known, and how many when it counts. */
export interface PlayDeckRef extends DatedCard {
	deckId?: string;
	count?: number;
}

/** The exploration scenarios with an Extra input for who gained Poisoned. */
const TFA_POISON_SCENARIOS = [
	'the_untamed_wilds',
	'the_doom_of_eztli',
	'heart_of_the_elders_part_1',
	'heart_of_the_elders_part_2'
];

const POISONED = '04102';

/** One deck's Poisoned over its versions: times gained, the longest run holding it, and whether the
 *  last version still did. */
function poisonTrail(counts: readonly number[]): {
	gained: number;
	longest: number;
	last: boolean;
} {
	let gained = 0;
	let run = 0;
	let longest = 0;
	counts.forEach((n, i) => {
		if (n > 0) {
			if (i === 0 || counts[i - 1] === 0) gained += 1;
			run += 1;
			longest = Math.max(longest, run);
		} else run = 0;
	});
	return { gained, longest, last: (counts.at(-1) ?? 0) > 0 };
}

/** The scenario each poisoning in a trail struck, by the deck version it first shows in: version `i`
 *  is the upgrade after the play's `i`-th story scenario. Read only when the deck was upgraded once
 *  per story scenario (the last may have none after it); null for each poisoning otherwise. */
function poisonedIn(counts: readonly number[], story: readonly string[]): (string | null)[] {
	const upgrades = counts.length - 1;
	const aligned = upgrades === story.length || upgrades === story.length - 1;
	const out: (string | null)[] = [];
	counts.forEach((n, i) => {
		if (i > 0 && n > 0 && counts[i - 1] === 0) out.push(aligned ? story[i - 1] : null);
	});
	return out;
}

/** The subject's decks' Poisoned trails in a play, by investigator; null without recorded decks. */
function poisonTrails(p: Play) {
	const trails = (p.rec.cardTrails ?? []).filter((t) => t.code === POISONED);
	return trails.length
		? trails.map((t) => ({
				investigator: canonInvestigator(t.investigator),
				counts: t.counts,
				...poisonTrail(t.counts)
			}))
		: null;
}

/** The highest of `pick` over a play's trails and who reached it; null when none reached 1. */
function bestTrail(p: Play, pick: (t: { gained: number; longest: number }) => number) {
	const trails = poisonTrails(p) ?? [];
	const best = Math.max(0, ...trails.map(pick));
	return best > 0
		? { score: best, who: trails.filter((t) => pick(t) === best).map((t) => t.investigator) }
		: null;
}

const TURN_BACK_TIME = 'turn_back_time';
const SEALED_FOREVER = 'sealed_relic_of_ages_forever';
const UNWOVEN = 'fabric_of_time_unwoven';
const TURNED_BACK = 'turned_back_time';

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
export function depthsAgendaFor(fury: number): number {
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
	/** Known only from an Extra input. */
	nonLog?: boolean;
}

export interface TfaStanding {
	/** Every note about them, summed. */
	recorded: number;
}

export type TfaActDeck = 'ab' | 'cd' | 'ef' | 'gh';
export type TfaActStage = 'act_1' | 'act_2' | 'act_3' | 'completed';
export const TFA_ACT_STAGES: TfaActStage[] = ['act_1', 'act_2', 'act_3', 'completed'];
/** The note each act deck's completion writes; the g/h deck writes none. */
const ACT_COMPLETED_NOTE: Partial<Record<TfaActDeck, string>> = {
	ab: 'found_missing_relic',
	cd: 'rescued_alejandro',
	ef: 'forged_bond_with_ichtaca'
};

/** The stage an act deck reached in a play; null when neither the log nor the Extra tab says. */
function actStage(p: Play, deck: TfaActDeck): TfaActStage | null {
	const note = ACT_COMPLETED_NOTE[deck];
	const answer = p.choice('threads_of_fate', `act_${deck}`) as TfaActStage | undefined;
	if ((note && p.has(note)) || answer === 'completed') return 'completed';
	return answer && TFA_ACT_STAGES.includes(answer) ? answer : null;
}

/** A scenario's Extra `retries`: every replay, the plays that replayed it, and the most in one. */
export interface TfaReplays {
	total: number;
	replayed: Tally;
	most: number | null;
}

function replaysOf(plays: readonly Play[], scenario: string): TfaReplays {
	const counts = plays.map((p) => choiceNumber(p, scenario, 'retries'));
	return {
		total: counts.reduce<number>((n, c) => n + (c ?? 0), 0),
		replayed: tallyPlays(plays, (p) => (choiceNumber(p, scenario, 'retries') ?? 0) > 0),
		most: extentOf(counts).max
	};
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
		/** The 3 plays with the most, and with the fewest, final Fury per difficulty. */
		most: RankedPlays;
		fewest: RankedPlays;
		/** Oldest first. */
		runs: TfaFuryRun[];
	};
	/** Supply id → times the subject's investigators still had it listed when the campaign ended. */
	supplies: Record<string, number>;
	/** Plays that recorded supplies. */
	suppliesRuns: number;
	/** Extra: the subject's investigators' purchases, by supply: at the start of the campaign and at
	 *  Threads of Fate. */
	suppliesBought: {
		start: Record<string, number>;
		threads: Record<string, number>;
		/** Supply points spent over both, every play. */
		pointsSpent: number;
		/** Supply points left unspent over both, every play with the purchase recorded. */
		pointsWasted: number;
		/** The 3 plays per difficulty where one investigator left the most points unspent over both
		 *  purchases; the cards are who. */
		mostWasted: RankedPlays;
		/** Who bought each supply, at the start and at Threads of Fate. */
		buyers: Record<string, { start: PlayDeckRef[]; threads: PlayDeckRef[] }>;
		/** Plays with either purchase recorded, and those where nothing was bought. */
		recorded: Tally;
		boughtNothing: Tally;
	};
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
		/** The 3 plays with the most final damage per difficulty. */
		mostDamage: RankedPlays;
	};
	/** Poisoned as the subject's decks carried it, version to version. A version that holds it after
	 *  one that didn't is a poisoning; a run of versions holding it is how long it went uncured. */
	poison: {
		/** Every poisoning. */
		total: number;
		/** Each poisoning, the investigator as the card and the deck it struck, newest first. */
		poisonings: PlayDeckRef[];
		/** The 3 plays where one investigator was poisoned the most times, per difficulty; the cards
		 *  are who. */
		mostTimes: RankedPlays;
		/** The 3 plays where one investigator carried it for the most versions in a row. */
		longestCarried: RankedPlays;
		/** Plays with the subject's decks recorded where none was ever poisoned. */
		neverPoisoned: Tally;
		/** Plays where a deck's last version still held it. */
		finishedPoisoned: Tally;
		/** Extra: scenario id → the subject's poisonings there. */
		byScenario: Record<string, number>;
		/** Scenario id → the decks' poisonings there, read from the version each first shows in. */
		poisonedIn: Record<string, Tally>;
		/** Poisonings whose scenario the deck versions can't tell. */
		poisonedInUnknown: number;
		/** Both parts of Heart of the Elders together. */
		heartOfTheElders: number;
	};
	untamedWilds: { clearedPath: Tally };
	/** `replays` is Extra. */
	doomOfEztli: { investigatorsRelic: Tally; alejandroRelic: Tally; replays: TfaReplays };
	threadsOfFate: {
		/** In book order: the relic to Alejandro (a) or Harlan (b), Ichtaca stopped (a) or let go
		 *  (b, the Extra `ichtaca_conversation`), a bond forged (a) or Ichtaca left in the dark (b),
		 *  Alejandro rescued (a) or missing (b). */
		forks: TfaFork[];
		forgingOwnPath: Tally;
		/** Each act deck by the stage it reached: completed from the log's note or the Extra answer,
		 *  an earlier stage from the Extra answer. The g/h deck (Return To) only once recorded. */
		actDecks: { deck: TfaActDeck; stages: Record<TfaActStage, Tally> }[];
		/** The 3 plays that completed the most act decks per difficulty. */
		mostCompleted: RankedPlays;
	};
	/** Knowing 6 paths skips Heart of the Elders, Part 1. */
	boundaryBeyond: {
		/** The 3 plays that knew the most paths per difficulty. */
		mostPaths: RankedPlays;
		part1Skipped: Tally;
		ichtacaConfidence: Tally;
	};
	/** Extra: whom you consulted at Heart of the Elders, Part 1. */
	heartOfElders: {
		/** Extra: Part 1's replays. */
		replays: TfaReplays;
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
		/** Extra: the subject's investigators who had to use the Body of a Yithian for the rest of the
		 *  campaign (Those Held Captive), newest first. */
		yithianBodies: PlayDeckRef[];
	};
	/** Extra. */
	depthsOfYoth: { finalDepth: Extent };
	/** Shattered Aeons' endings, best first. Its Resolution 5 turns back time and ends the campaign
	 *  in Turn Back Time instead. */
	shatteredAeons: { endings: FinaleEnding[] };
	/** `reached` also counts plays with its XP or resolution recorded; `endings` are its two. */
	turnBackTime: { reached: Tally; endings: FinaleEnding[] };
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
/** The subject's purchases recorded at `scenario`, scoped like {@link subjectCodes}. */
function subjectPurchases(p: Play, scenario: string, choiceId: string) {
	const subject = subjectSet(p);
	return parseSupplyPurchases(p.choice(scenario, choiceId)).filter(
		(b) => subject.size === 0 || subject.has(canonInvestigator(b.investigator))
	);
}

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
	return { id, a, b, ...(nonLog ? { nonLog } : {}) };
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
		if (fury !== undefined) bumpTally(ensureTally(agendaPlays, String(depthsAgendaFor(fury))), p);
	}

	const costs = new Map(
		(
			(
				log.db.sections.find((s) => s.id === 'supplies') as
					{ items?: { id: string; cost?: number }[] } | undefined
			)?.items ?? []
		).map((it) => [it.id, it.cost ?? 0])
	);
	const start: Record<string, number> = {};
	const threads: Record<string, number> = {};
	let pointsSpent = 0;
	const purchasesOf = (p: Play) => ({
		start: subjectPurchases(p, 'the_untamed_wilds', 'supplies_bought_start'),
		threads: subjectPurchases(p, 'threads_of_fate', 'supplies_bought')
	});
	/** Each of the subject's investigators' points left unspent at the purchases the play recorded:
	 *  the allowance for the number of investigators (10/7/5/4 at the start, 8/5/4/3 at Threads of
	 *  Fate) less what they spent. Null when the play recorded neither or its size is unknown. */
	const wastedBy = (p: Play): Map<string, number> | null => {
		const size = p.rec.investigators?.length || p.rec.playerCount || 0;
		if (size < 1 || size > 4) return null;
		const subject = p.rec.subjectInvestigators?.length
			? p.rec.subjectInvestigators
			: (p.rec.investigators ?? []);
		const out = new Map<string, number>();
		let any = false;
		for (const [scenario, choice, allowance] of [
			['the_untamed_wilds', 'supplies_bought_start', [10, 7, 5, 4]],
			['threads_of_fate', 'supplies_bought', [8, 5, 4, 3]]
		] as const) {
			if (p.choice(scenario, choice) === undefined) continue;
			any = true;
			const spent = new Map<string, number>();
			for (const b of subjectPurchases(p, scenario, choice)) {
				const who = canonInvestigator(b.investigator);
				spent.set(who, (spent.get(who) ?? 0) + (costs.get(b.item) ?? 0) * b.count);
			}
			for (const who of subject.map(canonInvestigator))
				out.set(
					who,
					(out.get(who) ?? 0) + Math.max(0, allowance[size - 1] - (spent.get(who) ?? 0))
				);
		}
		return any ? out : null;
	};
	const purchaseRecorded = (p: Play) =>
		p.choice('the_untamed_wilds', 'supplies_bought_start') !== undefined ||
		p.choice('threads_of_fate', 'supplies_bought') !== undefined;
	const buyers: Record<string, { start: PlayDeckRef[]; threads: PlayDeckRef[] }> = {};
	for (const p of plays) {
		const bought = purchasesOf(p);
		for (const [when, into, list] of [
			['start', start, bought.start],
			['threads', threads, bought.threads]
		] as const)
			for (const b of list) {
				bumpCount(into, b.item, b.count);
				pointsSpent += (costs.get(b.item) ?? 0) * b.count;
				(buyers[b.item] ??= { start: [], threads: [] })[when].push({
					code: canonInvestigator(b.investigator),
					count: b.count,
					finishDate: p.rec.finishDate ?? null,
					campaignId: p.rec.campaignId ?? null
				});
			}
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
	for (const p of plays)
		for (const t of poisonTrails(p) ?? [])
			if (t.gained) bumpCount(poisonBy, t.investigator, t.gained);
	const story = new Set(
		(log.db.scenarioMeta ?? []).filter((s) => s.type === 'story').map((s) => s.id)
	);
	const poisonedInTally: Record<string, Tally> = {};
	let poisonedInUnknown = 0;
	for (const p of plays) {
		const route = (p.rec.route ?? [])
			.map((s) => originalScenarioOf(p.rec.campaignCode, s))
			.filter((s) => story.has(s));
		for (const t of poisonTrails(p) ?? [])
			for (const scenario of poisonedIn(t.counts, route)) {
				if (scenario) bumpTally(ensureTally(poisonedInTally, scenario), p);
				else poisonedInUnknown += 1;
			}
	}
	const byScenario: Record<string, number> = {};
	for (const p of plays)
		for (const scenario of TFA_POISON_SCENARIOS)
			for (const _ of subjectCodes(p, scenario, 'poisoned')) bumpCount(byScenario, scenario);
	const ranked = (pick: (t: { gained: number; longest: number }) => number) =>
		rankPlays(plays, (p) => bestTrail(p, pick)?.score ?? null, {
			order: 'most',
			cards: (p) => bestTrail(p, pick)?.who ?? []
		});

	/** Shattered Aeons' Resolution 5 led on to Turn Back Time (its note is crossed off there). */
	const turnedBack = (p: Play) =>
		p.has(TURNED_BACK) ||
		p.crossed(TURNED_BACK) ||
		p.resolution('shattered_aeons') === 'R5' ||
		p.resolution(TURN_BACK_TIME) !== undefined;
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
			most: rankPlays(plays, (p) => p.count('yigs_fury') ?? null, { order: 'most' }),
			fewest: rankPlays(plays, (p) => p.count('yigs_fury') ?? null, { order: 'fewest' }),
			runs
		},
		supplies,
		suppliesRuns,
		suppliesBought: {
			start,
			threads,
			buyers,
			pointsSpent,
			pointsWasted: plays.reduce(
				(n, p) => n + [...(wastedBy(p)?.values() ?? [])].reduce((a, b) => a + b, 0),
				0
			),
			mostWasted: rankPlays(
				plays,
				(p) => {
					const w = wastedBy(p);
					return w && w.size ? Math.max(...w.values()) || null : null;
				},
				{
					order: 'most',
					cards: (p) => {
						const w = wastedBy(p);
						if (!w?.size) return [];
						const most = Math.max(...w.values());
						return [...w].filter(([, n]) => n === most).map(([who]) => who);
					}
				}
			),
			recorded: tallyPlays(plays, purchaseRecorded),
			boughtNothing: tallyPlays(plays, (p) => {
				const bought = purchasesOf(p);
				return purchaseRecorded(p) && !bought.start.length && !bought.threads.length;
			})
		},
		ichtaca: { ...ichtaca, recorded: sum(ichtaca) },
		alejandro: { ...alejandro, recorded: sum(alejandro) },
		harbinger: {
			final: extentOf(damage.map((d) => d.final)),
			eztli: extentOf(damage.map((d) => d.eztli)),
			hote2: extentOf(damage.map((d) => d.hote2)),
			mostDamage: rankPlays(plays, (p) => p.count('harbinger_alive') ?? null, { order: 'most' })
		},
		poison: {
			total: Object.values(poisonBy).reduce((a, b) => a + b, 0),
			poisonings: recentFirst(
				plays.flatMap((p) =>
					(poisonTrails(p) ?? []).flatMap((t) =>
						Array.from({ length: t.gained }, () => ({
							code: t.investigator,
							finishDate: p.rec.finishDate ?? null,
							campaignId: p.rec.campaignId ?? null
						}))
					)
				)
			),
			mostTimes: ranked((t) => t.gained),
			longestCarried: ranked((t) => t.longest),
			neverPoisoned: tallyPlays(plays, (p) => {
				const trails = poisonTrails(p);
				return !!trails && trails.every((t) => t.gained === 0);
			}),
			finishedPoisoned: tallyPlays(plays, (p) => !!poisonTrails(p)?.some((t) => t.last)),
			byScenario,
			poisonedIn: poisonedInTally,
			poisonedInUnknown,
			heartOfTheElders:
				(byScenario.heart_of_the_elders_part_1 ?? 0) + (byScenario.heart_of_the_elders_part_2 ?? 0)
		},
		untamedWilds: tallyNotes(plays, { clearedPath: 'cleared_path_to_temple' }),
		doomOfEztli: {
			...tallyNotes(plays, {
				investigatorsRelic: 'investigators_recovered_relic',
				alejandroRelic: 'alejandro_recovered_relic'
			}),
			replays: replaysOf(plays, 'the_doom_of_eztli')
		},
		threadsOfFate: {
			forks: [
				fork('relic', relic.toAlejandro, relic.toHarlan),
				fork('ichtaca', conversation('stop_her'), conversation('let_her_leave'), true),
				fork('bond', ichtaca.bond, ichtaca.inTheDark),
				fork('alejandro', alejandro.rescued, alejandro.missing)
			],
			...tallyNotes(plays, { forgingOwnPath: 'forging_own_path' }),
			actDecks: (['ab', 'cd', 'ef', 'gh'] as const)
				.map((deck) => ({
					deck,
					stages: Object.fromEntries(
						TFA_ACT_STAGES.map((stage) => [
							stage,
							tallyPlays(plays, (p) => actStage(p, deck) === stage)
						])
					) as Record<TfaActStage, Tally>
				}))
				.filter((d) => d.deck !== 'gh' || Object.values(d.stages).some((t) => t.total > 0)),
			mostCompleted: rankPlays(
				plays,
				(p) => {
					const stages = (['ab', 'cd', 'ef', 'gh'] as const).map((d) => actStage(p, d));
					return stages.some((st) => st !== null) || p.resolution('threads_of_fate')
						? stages.filter((st) => st === 'completed').length
						: null;
				},
				{ order: 'most' }
			)
		},
		boundaryBeyond: {
			mostPaths: rankPlays(plays, (p) => p.count('paths_known') ?? null, { order: 'most' }),
			part1Skipped: tallyPlays(plays, (p) => (p.count('paths_known') ?? 0) >= 6),
			...tallyNotes(plays, { ichtacaConfidence: 'ichtaca_has_confidence' })
		},
		heartOfElders: {
			replays: replaysOf(plays, 'heart_of_the_elders_part_1'),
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
			yithianBodies: recentFirst(
				plays.flatMap((p) =>
					subjectCodes(p, 'the_city_of_archives', 'yithian_aftermath').map((code) => ({
						code,
						finishDate: p.rec.finishDate ?? null,
						campaignId: p.rec.campaignId ?? null
					}))
				)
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
				// Turn Back Time unweaves the fabric of time too, when lost.
				{ id: 'unwoven', resolutions: ['R4'], ending: UNWOVEN, only: (p) => !turnedBack(p) }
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
			endings: tallyFinaleEndings(plays, log, [
				{ id: 'sealed', resolutions: ['R1'], ending: SEALED_FOREVER },
				{ id: 'unwoven', resolutions: ['no_resolution'], ending: UNWOVEN, only: turnedBack }
			])
		}
	};
});
