/** The Scarlet Keys aggregate: routes, the Coterie vote, the chaos bag, the Keys and per-scenario tallies. */
import { achievementsFor, getCampaignLog, isCleared } from '@5argon/arkham-campaign-data';
import { playEarned } from '../../achievements/achievement-aggregate';
import { canonInvestigator } from '../../decks/card-identity';
import { choiceNumber, tallyNotes, tallyPlays, type Play } from '../../records/play';
import { rankPlays, type RankedPlay } from '../../records/play-ref';
import { subjectSet } from '../../records/subject';
import {
	bumpTally,
	emptyTally,
	ensureTally,
	mergeTally,
	recentFirst,
	type DatedCard,
	type Tally
} from '../../utils/tally';
import { defineCampaignBuilder, type CampaignBlobBase } from '../define';
import {
	bagActDetected,
	bagOverflowXp,
	congressJudgment,
	congressVersionForJudgment,
	keyObtainedFromScenario,
	tallyEntryPresent,
	TSK_BAG_ACTS,
	TSK_CELL_DECEPTION,
	TSK_FOUNDATION_TRUST,
	TSK_KEY_SCENARIOS
} from './rules';
import {
	coterieAllyMembers,
	coterieEnemyMembers,
	coterieVoteRows,
	scenarioVersionFromLogs
} from './solver';
import { playersInPlay } from '$lib/database/document';

/** The achievements the Successful Routes widget finds a route for, in display order. */
const TSK_ROUTE_ACHIEVEMENTS = [
	'red_looks_good',
	'bloody_red',
	'speed_demon',
	'trust_nobody',
	'trust_everybody',
	'badge'
] as const;

/** A scenario stop on a route with the tier played. */
export interface RouteStep {
	scenarioId: string;
	level?: string;
	version?: string;
	/** Congress of the Keys: the finale version its trial judgment led to. */
	finaleVersion?: string;
}

/** The scenarios one campaign played, in order. */
export interface TskRoute {
	steps: RouteStep[];
	/** The campaign that took it, for its log sheet. */
	campaignId: string | null;
	/** Time passed at the end (the `time` counter); null if unrecorded. */
	time: number | null;
	finishDate: number | null;
}

export interface TskRouteHighlights {
	/** The most recent winning route of each length, shortest first. */
	byLength: { length: number; route: TskRoute }[];
	/** The 3 winning plays per difficulty with the least time passed (Speed Demon at 17 or less). */
	fewestTime: TskRankedPlays;
	/** The most recent winning route that earned each of {@link TSK_ROUTE_ACHIEVEMENTS}. */
	achievements: { id: string; route: TskRoute | null }[];
}

/** A ranked play with what its scoreboard shows beside the score. */
export interface TskRankedPlay extends RankedPlay {
	route?: TskRoute | null;
	/** Chaos bag: the XP earned by adding a token to a full side. */
	bonusXp?: number;
	/** The Trial's votes. */
	votes?: { yea: number; nay: number; silent: number };
	/** The epilogue's tallies. */
	trust?: number;
	deception?: number;
	/** Dead Heat: civilians rescued. */
	rescued?: number;
}

export type TskRankedPlays = { difficulty: string; plays: TskRankedPlay[] }[];

/** A Scarlet Key: plays where the cell obtained it vs where the subject's own investigator bore it,
 *  and the latest bearer on each side. */
export interface TskKeyStat {
	id: string;
	obtained: Tally;
	borne: Tally;
	obtainedBearer: string | null;
	borneBearer: string | null;
}

/** The best Dead Heat run at a player count, ranked by `score`. */
export interface DeadHeatBestRun {
	players: number;
	/** Civilians in play: players + 1 at each of the 5 locations. */
	civilians: number;
	rescued: number;
	slain: number;
	/** rescued − slain, or rescued − 2 × slain. */
	score: number;
}

export interface CampaignTsk extends CampaignBlobBase {
	/** Plays recording each Foundation Trust / Cell Deception entry, keyed by note id. */
	foundationTrustTally: Record<string, Tally>;
	cellDeceptionTally: Record<string, Tally>;
	/** Foundation Trust − Cell Deception at the epilogue: a permanent position needs it at 0 or more.
	 *  The 3 plays per difficulty with the most. */
	mostTrustOverDeception: TskRankedPlays;
	epilogue: { permanent: Tally; dismantled: Tally };
	/** Plays making each chaos-bag swap, keyed by `BagAct.id`. */
	bagActCounts: Record<string, Tally>;
	/** The 3 plays per difficulty that ended with the most Tablet / Elder Thing tokens in the bag
	 *  (Trust Everybody / Trust Nobody need 4). */
	mostTablet: TskRankedPlays;
	mostElderThing: TskRankedPlays;
	/** Member → the vote they ended on → plays, among runs that reached the Congress. */
	voteTransitions: Record<string, Record<string, Tally>>;
	/** Members who fought the final battle alongside the cell (voted Nay) / against it. */
	finaleAllies: Record<string, Tally>;
	finaleEnemies: Record<string, Tally>;
	/** Nay − Yea at the Trial: a tie or more yeas deem the cell a liability. The 3 plays per
	 *  difficulty with the most. */
	mostNayOverYea: TskRankedPlays;
	/** Plays reaching each Congress judgment. */
	judgments: Record<string, Tally>;
	routeHighlights: TskRouteHighlights;
	/** Scenario → version or level id → the most recent route through the scenario on it. */
	variantRoutes: Record<string, Record<string, TskRoute>>;
	/** Scenario → the version its most recent run recorded. */
	recentVersion: Record<string, string>;
	/** Every Scarlet Key, in log-sheet order. */
	keys: TskKeyStat[];
	/** Key scenario → plays that took its Key, among the plays whose resolution tells. */
	keyObtained: Record<string, { obtained: Tally }>;
	/** Tuwile Masai trusts the cell at Nairobi, or flees to Bermuda where he can be won back. */
	baleEngine: { obtained: Tally; nairobi: Tally; bermuda: Tally; fled: Tally; lost: Tally };
	/** Dr. Irawan: met in Perth, chased to New Guinea, won at Manokwari or vanished. */
	ruinousChime: { obtained: Tally; met: Tally; newGuinea: Tally; vanished: Tally };
	/** Delivery and architecture complete when their note is crossed off. */
	sideQuests: {
		delivery: { delivered: Tally; pickedUp: Tally };
		architecture: { completed: Tally; noticed: Tally };
		quidProQuo: { amaranth: Tally; desi: Tally };
		ruses: { wrongLeadsTotal: number; wrongLeadsMax: number };
	};
	/** The secret path to Without a Trace. */
	deadAndGone: {
		whistle: Tally;
		refusedWhistle: Tally;
		quinnVanished: Tally;
		offMission: Tally;
		enteredWaT: Tally;
	};
	/** Sanguine Shadows' secret boss; `confronted` is both outcomes together. */
	sanguineWatcher: { tookDown: Tally; tormentContinues: Tally; confronted: Tally };
	/** The 3 plays per difficulty that kept the most targets at Sanguine Shadows (1 XP each). */
	mostTargets: TskRankedPlays;
	shadesOfSuffering: { tzuUnderYourSway: Tally; tzuHasYouUnderHerSway: Tally };
	/** `cellHollowed` counts only runs that never reached a Congress judgment. */
	withoutATrace: {
		knowsTrueNature: Tally;
		alikiOnYourSide: Tally;
		notSeenAliki: Tally;
		cellHollowed: Tally;
	};
	/** `act2Setup` is the Extra choice: the Grand Bazaar layout Act 2 revealed → plays. */
	dealings: {
		workedWithEce: Tally;
		deceivedEce: Tally;
		refusedEce: Tally;
		act2Setup: Record<string, Tally>;
	};
	/** `deal` / `refused` are the Extra `raw_deal` choice. */
	onThinIce: { deal: Tally; refused: Tally; thorneDisappeared: Tally; neverHappened: Tally };
	/** Civilians from the Extra counters; the comparisons count plays that recorded both. */
	deadHeat: {
		rescuedOverSlain: Tally;
		rescuedOverDoubleSlain: Tally;
		slainOverRescued: Tally;
		slainOverDoubleRescued: Tally;
		/** The 3 plays per difficulty with the fewest civilians slain (Take That, Ghulat at 0). */
		fewestSlain: TskRankedPlays;
		loversReunited: Tally;
		bestByNet: DeadHeatBestRun[];
		bestByDouble: DeadHeatBestRun[];
	};
	/** The 10 most recent unique cards erased from existence (Dancing Mad / On Thin Ice). */
	erasedFromExistence: DatedCard[];
}

interface Run {
	p: Play;
	route: TskRoute | null;
	date: number;
	won: boolean;
	judgment: string | null;
	achievements: string[];
}

function routeOf(p: Play, judgment: string | null): TskRoute | null {
	const { rec } = p;
	const logs = rec.recorded.recordedLogs ?? new Set<string>();
	const tiers = rec.scenarioTiers ?? {};
	const finale = judgment ? congressVersionForJudgment(judgment) : null;
	const steps = (rec.route ?? []).map((scenarioId): RouteStep => ({
		scenarioId,
		level: tiers[`${scenarioId}.level`],
		version:
			tiers[`${scenarioId}.version`] || scenarioVersionFromLogs(scenarioId, logs) || undefined,
		finaleVersion: scenarioId === 'congress_of_the_keys' && finale ? finale : undefined
	}));
	if (!steps.length) return null;
	return {
		steps,
		campaignId: rec.campaignId ?? null,
		time: p.count('time') ?? null,
		finishDate: rec.finishDate ?? null
	};
}

/** Newest first; ties keep play order. */
const byRecent = (runs: Run[]) => [...runs].sort((a, b) => b.date - a.date);

/** {@link rankPlays} over runs, each ranked play carrying what `beside` gives for its run. */
function rankRuns(
	runs: readonly Run[],
	score: (r: Run) => number | null,
	order: 'most' | 'fewest',
	beside: (r: Run) => Omit<TskRankedPlay, keyof RankedPlay> = (r) => ({ route: r.route })
): TskRankedPlays {
	const byPlay = new Map(runs.map((r) => [r.p, r]));
	const byCampaign = new Map(runs.map((r) => [r.p.rec.campaignId, r]));
	return rankPlays(
		runs.map((r) => r.p),
		(p) => score(byPlay.get(p)!),
		{ order }
	).map(({ difficulty, plays }) => ({
		difficulty,
		plays: plays.map((rp) => {
			const run = rp.campaignId ? byCampaign.get(rp.campaignId) : undefined;
			return run ? { ...rp, ...beside(run) } : rp;
		})
	}));
}

function routeHighlights(runs: Run[]): TskRouteHighlights {
	const won = byRecent(runs.filter((r) => r.won && r.route));
	const byLength = new Map<number, TskRoute>();
	for (const r of won)
		if (!byLength.has(r.route!.steps.length)) byLength.set(r.route!.steps.length, r.route!);
	return {
		byLength: [...byLength]
			.sort((a, b) => a[0] - b[0])
			.map(([length, route]) => ({ length, route })),
		fewestTime: rankRuns(won, (r) => r.route?.time ?? null, 'fewest'),
		achievements: TSK_ROUTE_ACHIEVEMENTS.map((id) => ({
			id,
			route: won.find((r) => r.achievements.includes(id))?.route ?? null
		}))
	};
}

function variantRoutes(runs: Run[]) {
	const routes: Record<string, Record<string, TskRoute>> = {};
	const recentVersion: Record<string, string> = {};
	for (const { route } of byRecent(runs)) {
		if (!route) continue;
		for (const s of route.steps) {
			for (const variant of [s.version, s.level])
				if (variant) (routes[s.scenarioId] ??= {})[variant] ??= route;
			if (s.version) recentVersion[s.scenarioId] ??= s.version;
		}
	}
	return { variantRoutes: routes, recentVersion };
}

function epilogueTally(runs: Run[]) {
	const plays = runs.map((r) => r.p);
	const foundationTrustTally: Record<string, Tally> = {};
	const cellDeceptionTally: Record<string, Tally> = {};
	const sides = new Map<Run, { trust: number; deception: number }>();
	const epilogue = tallyNotes(plays, {
		permanent: 'cell_was_given_a_permanent_position',
		dismantled: 'cell_was_dismantled'
	});
	for (const r of runs) {
		const { p } = r;
		const ft = TSK_FOUNDATION_TRUST.filter((e) => tallyEntryPresent(p, e));
		const cd = TSK_CELL_DECEPTION.filter((e) => tallyEntryPresent(p, e));
		for (const e of ft) bumpTally(ensureTally(foundationTrustTally, e.id), p);
		for (const e of cd) bumpTally(ensureTally(cellDeceptionTally, e.id), p);
		if (p.has('cell_was_given_a_permanent_position') || p.has('cell_was_dismantled'))
			sides.set(r, { trust: ft.length, deception: cd.length });
	}
	return {
		foundationTrustTally,
		cellDeceptionTally,
		mostTrustOverDeception: rankRuns(
			[...sides.keys()],
			(r) => sides.get(r)!.trust - sides.get(r)!.deception,
			'most',
			(r) => sides.get(r)!
		),
		epilogue
	};
}

function chaosBag(runs: Run[]) {
	const bagActCounts: Record<string, Tally> = {};
	const bags = new Map<Run, { tablet: number; elderThing: number; bonusXp: number }>();
	for (const run of runs) {
		const { p } = run;
		const { recorded, scenarioChoices } = p.rec;
		const acts = TSK_BAG_ACTS.filter((a) =>
			bagActDetected(
				a,
				recorded.recordedLogs ?? new Set<string>(),
				recorded.crossedLogs,
				scenarioChoices
			)
		);
		for (const a of acts) bumpTally(ensureTally(bagActCounts, a.id), p);
		const bag = recorded.finalChaosBag;
		if (!bag || (bag['tablet'] === undefined && bag['elder_thing'] === undefined)) continue;
		bags.set(run, {
			tablet: bag['tablet'] ?? 0,
			elderThing: bag['elder_thing'] ?? 0,
			bonusXp: bagOverflowXp(acts, p.rec.route ?? [])
		});
	}
	const bagged = [...bags.keys()];
	const beside = (r: Run) => ({ bonusXp: bags.get(r)!.bonusXp });
	return {
		bagActCounts,
		mostTablet: rankRuns(bagged, (r) => bags.get(r)!.tablet || null, 'most', beside),
		mostElderThing: rankRuns(bagged, (r) => bags.get(r)!.elderThing || null, 'most', beside)
	};
}

/** Desi's vote needs the Congress Extra: the card flipped at the Trial shows the real Desi or an
 *  impostor. In his debt without that input is left uncounted. */
function desiVote(p: Play): string | undefined {
	const identity = p.choice('congress_of_the_keys', 'desi_identity');
	if (p.has('have_not_seen_the_last_of_desi') || identity === 'impostor') return 'silent';
	if (p.has('desi_is_in_your_debt')) return identity === 'real' ? 'nay' : undefined;
	return 'yea';
}

function coterieVote(runs: Run[]) {
	const members = new Map<
		string,
		{ defaultVote: string; transitions: { toVote: string; keys: string[] }[] }
	>();
	for (const r of coterieVoteRows()) {
		const e = members.get(r.member) ?? { defaultVote: r.defaultVote, transitions: [] };
		if (!r.isDefault) e.transitions.push({ toVote: r.toVote, keys: r.triggerNoteKeys });
		members.set(r.member, e);
	}
	const allyIds = new Set(coterieAllyMembers().map((a) => a.member));
	const enemyIds = new Set(coterieEnemyMembers().map((a) => a.member));
	const voteTransitions: Record<string, Record<string, Tally>> = {};
	const finaleAllies: Record<string, Tally> = {};
	const finaleEnemies: Record<string, Tally> = {};
	const judgments: Record<string, Tally> = {};
	const tallied = new Map<Run, { yea: number; nay: number; silent: number }>();

	for (const run of runs) {
		const { p, judgment } = run;
		if (!judgment) continue;
		bumpTally(ensureTally(judgments, judgment), p);
		const votes = { yea: 0, nay: 0, silent: 0 };
		for (const [member, info] of members) {
			const vote =
				member === 'desi'
					? desiVote(p)
					: (info.transitions.find((t) => t.keys.some((k) => p.has(k)))?.toVote ??
						info.defaultVote);
			// Razin Farhi's `absent` default: he votes only when a transition fires.
			if (!vote || vote === 'absent') continue;
			bumpTally(ensureTally((voteTransitions[member] ??= {}), vote), p);
			if (vote === 'yea') votes.yea += 1;
			if (vote === 'nay') votes.nay += 1;
			if (vote === 'silent') votes.silent += 1;
			if (vote === 'yea' && enemyIds.has(member)) bumpTally(ensureTally(finaleEnemies, member), p);
			if (vote === 'nay' && allyIds.has(member)) bumpTally(ensureTally(finaleAllies, member), p);
		}
		if (enemyIds.has('redGlovedMan')) bumpTally(ensureTally(finaleEnemies, 'redGlovedMan'), p);
		tallied.set(run, votes);
	}
	return {
		voteTransitions,
		finaleAllies,
		finaleEnemies,
		judgments,
		// Abstain counts for neither side.
		mostNayOverYea: rankRuns(
			[...tallied.keys()],
			(r) => tallied.get(r)!.nay - tallied.get(r)!.yea,
			'most',
			(r) => ({ votes: tallied.get(r)! })
		)
	};
}

function scarletKeys(plays: Play[], keyIds: string[]) {
	const keys: TskKeyStat[] = keyIds.map((id) => ({
		id,
		obtained: emptyTally(),
		borne: emptyTally(),
		obtainedBearer: null,
		borneBearer: null
	}));
	const byId = new Map(keys.map((k) => [k.id, k]));
	const obtainedDate: Record<string, number> = {};
	const borneDate: Record<string, number> = {};
	for (const p of plays) {
		const date = p.rec.finishDate ?? 0;
		const own = subjectSet(p);
		for (const [keyId, bearers] of Object.entries(p.rec.scarletKeyBearers ?? {})) {
			const k = byId.get(keyId);
			if (!k) continue;
			bumpTally(k.obtained, p);
			if (date >= (obtainedDate[keyId] ?? -Infinity)) {
				obtainedDate[keyId] = date;
				k.obtainedBearer = bearers[bearers.length - 1] ?? null;
			}
			const mine = bearers.find((c) => own.has(canonInvestigator(c)));
			if (!mine) continue;
			bumpTally(k.borne, p);
			if (date >= (borneDate[keyId] ?? -Infinity)) {
				borneDate[keyId] = date;
				k.borneBearer = mine;
			}
		}
	}

	const keyObtained: CampaignTsk['keyObtained'] = {};
	for (const p of plays) {
		for (const { scenarioId } of TSK_KEY_SCENARIOS) {
			const got = keyObtainedFromScenario(p, scenarioId);
			if (got === null) continue;
			const k = (keyObtained[scenarioId] ??= { obtained: emptyTally() });
			if (got) bumpTally(k.obtained, p);
		}
	}
	return { keys, keyObtained };
}

/** Targets kept at Sanguine Shadows; null when not recorded. Recruiting La Chica Roja needs all six
 *  kept, and players stop counting once on that path. */
function targetsKept(p: Play): number | null {
	const count = p.has('chica_roja_is_on_your_side')
		? 6
		: choiceNumber(p, 'sanguine_shadows', 'targets');
	return count !== undefined && Number.isInteger(count) ? count : null;
}

function deadHeat(runs: Run[]): CampaignTsk['deadHeat'] {
	const plays = runs.map((r) => r.p);
	const counter = (p: Play, id: string) => choiceNumber(p, 'dead_heat', id) ?? null;
	const both: { rescued: number; slain: number; players: number | null; difficulty: string }[] = [];
	for (const p of plays) {
		const rescued = counter(p, 'rescued_civilians');
		const slain = counter(p, 'slain_civilians');
		if (rescued !== null && slain !== null)
			both.push({
				rescued,
				slain,
				players: playersInPlay(p.rec.playerCount, p.rec.hands),
				difficulty: p.difficulty
			});
	}
	// Per player count, the highest score; a tie goes to more rescued, then to the earlier play.
	const best = (score: (r: { rescued: number; slain: number }) => number): DeadHeatBestRun[] => {
		const byPlayers = new Map<number, DeadHeatBestRun>();
		for (const r of both) {
			if (!r.players || r.players <= 0) continue;
			const cur = byPlayers.get(r.players);
			const s = score(r);
			if (!cur || s > cur.score || (s === cur.score && r.rescued > cur.rescued))
				byPlayers.set(r.players, {
					players: r.players,
					civilians: (r.players + 1) * 5,
					rescued: r.rescued,
					slain: r.slain,
					score: s
				});
		}
		return [...byPlayers.values()].sort((a, b) => a.players - b.players);
	};
	const count = (pred: (r: { rescued: number; slain: number }) => boolean) => {
		const t = emptyTally();
		for (const r of both) if (pred(r)) bumpTally(t, r.difficulty);
		return t;
	};
	return {
		rescuedOverSlain: count((r) => r.rescued > r.slain),
		rescuedOverDoubleSlain: count((r) => r.rescued > 2 * r.slain),
		slainOverRescued: count((r) => r.slain > r.rescued),
		slainOverDoubleRescued: count((r) => r.slain > 2 * r.rescued),
		fewestSlain: rankRuns(
			runs,
			(r) => counter(r.p, 'slain_civilians'),
			'fewest',
			(r) => ({ rescued: counter(r.p, 'rescued_civilians') ?? undefined })
		),
		loversReunited: tallyPlays(plays, (p) => p.has('lovers_are_reunited')),
		bestByNet: best((r) => r.rescued - r.slain),
		bestByDouble: best((r) => r.rescued - 2 * r.slain)
	};
}

function act2Setup(plays: Play[]): Record<string, Tally> {
	const out: Record<string, Tally> = {};
	for (const p of plays) {
		const layout = p.choice('dealings_in_the_dark', 'act_2_setup');
		if (layout) bumpTally(ensureTally(out, layout), p);
	}
	return out;
}

function erasedFromExistence(plays: Play[]): DatedCard[] {
	const latest: Record<string, number | null> = {};
	for (const p of plays) {
		const date = p.rec.finishDate ?? null;
		for (const code of p.rec.erasedCards ?? [])
			if (!(code in latest) || (date ?? 0) >= (latest[code] ?? 0)) latest[code] = date;
	}
	return recentFirst(
		Object.entries(latest).map(([code, finishDate]) => ({ code, finishDate })),
		10
	);
}

export const buildTsk = defineCampaignBuilder<CampaignTsk>('tskc', (plays, log) => {
	const routeAchievements = achievementsFor(log)
		.map((a) => a.def)
		.filter((d) => (TSK_ROUTE_ACHIEVEMENTS as readonly string[]).includes(d.id));
	const runs = plays.map((p): Run => {
		const recLog = getCampaignLog(p.rec.campaignCode);
		const judgment = congressJudgment(p);
		return {
			p,
			route: routeOf(p, judgment),
			date: p.rec.finishDate ?? 0,
			won: recLog ? isCleared(recLog, p.rec.recorded) === true : false,
			judgment,
			achievements: recLog
				? routeAchievements.filter((d) => playEarned(d, p.rec, recLog)).map((d) => d.id)
				: []
		};
	});
	const count = (pred: (p: Play) => boolean) => tallyPlays(plays, pred);
	const keyIds = (log.db.sections.find((s) => s.id === 'keys')?.items ?? []).map((it) => it.id);
	const watcher = tallyNotes(plays, {
		tookDown: 'have_not_seen_the_last_of_the_sanguine_watcher',
		tormentContinues: 'sanguine_watchers_torment_continues'
	});
	const tuwileJoined = (p: Play) => p.has('tuwile_masai_is_on_your_side');
	const tuwileFled = (p: Play) => p.has('tuwile_masai_fled_to_bermuda');
	const wrongLeads = plays.map((p) => p.count('wrong_leads') ?? 0);
	const rawDeal = (value: string) => count((p) => p.choice('on_thin_ice', 'raw_deal') === value);

	return {
		...epilogueTally(runs),
		...chaosBag(runs),
		...coterieVote(runs),
		routeHighlights: routeHighlights(runs),
		...variantRoutes(runs),
		...scarletKeys(plays, keyIds),
		baleEngine: {
			obtained: tallyPlays(plays, tuwileJoined),
			nairobi: count((p) => tuwileJoined(p) && !tuwileFled(p)),
			bermuda: count((p) => tuwileJoined(p) && tuwileFled(p)),
			fled: count(tuwileFled),
			lost: count((p) => tuwileFled(p) && !tuwileJoined(p))
		},
		ruinousChime: {
			obtained: tallyPlays(plays, (p) => p.has('dr_irawan_joined_the_cell')),
			...tallyNotes(plays, {
				met: 'cell_met_dr_irawan',
				newGuinea: 'dr_irawan_traveled_to_new_guinea',
				vanished: 'dr_irawan_vanished_from_existence'
			})
		},
		sideQuests: {
			delivery: {
				delivered: tallyPlays(plays, (p) => p.crossed('cell_is_delivering_foundation_intel')),
				pickedUp: count((p) => p.has('cell_is_delivering_foundation_intel'))
			},
			architecture: {
				completed: tallyPlays(plays, (p) => p.crossed('cell_appreciated_the_architecture')),
				noticed: count((p) => p.has('cell_appreciated_the_architecture'))
			},
			quidProQuo: tallyNotes(plays, {
				amaranth: 'cell_knows_amaranths_real_name',
				desi: 'cell_knows_desis_past'
			}),
			ruses: {
				wrongLeadsTotal: wrongLeads.reduce((a, b) => a + b, 0),
				wrongLeadsMax: Math.max(0, ...wrongLeads)
			}
		},
		deadAndGone: {
			...tallyNotes(plays, {
				whistle: 'cell_possesses_a_mysterious_whistle',
				refusedWhistle: 'cell_refused_alikis_offer',
				quinnVanished: 'agent_quinn_vanished_from_existence',
				offMission: 'cell_is_off_mission'
			}),
			enteredWaT: tallyPlays(
				plays,
				(p) => p.has('cell_blew_the_whistle') || p.has('cell_threw_away_the_whistle')
			)
		},
		sanguineWatcher: {
			...watcher,
			confronted: mergeTally(watcher.tookDown, watcher.tormentContinues)
		},
		mostTargets: rankRuns(runs, (r) => targetsKept(r.p), 'most'),
		shadesOfSuffering: tallyNotes(plays, {
			tzuUnderYourSway: 'tzu_san_niang_is_under_your_sway',
			tzuHasYouUnderHerSway: 'tzu_san_niang_has_you_under_her_sway'
		}),
		withoutATrace: {
			// Without a Trace is played before the Congress, which checks these notes but never records them.
			...tallyNotes(plays, {
				knowsTrueNature: 'cell_knows_the_true_nature_of_the_coterie',
				alikiOnYourSide: 'aliki_is_on_your_side',
				notSeenAliki: 'have_not_seen_the_last_of_aliki_zoni_uperetria'
			}),
			// The Congress can hollow the cell too; a Without a Trace hollowing ends the run before any judgment.
			cellHollowed: tallyPlays(
				plays,
				(p) => congressJudgment(p) === null && p.has('cell_was_hollowed')
			)
		},
		dealings: {
			...tallyNotes(plays, {
				workedWithEce: 'cell_is_working_with_ece',
				deceivedEce: 'cell_is_deceiving_ece',
				refusedEce: 'cell_refused_eces_offer'
			}),
			act2Setup: act2Setup(plays)
		},
		onThinIce: {
			deal: rawDeal('accept'),
			refused: rawDeal('reject'),
			...tallyNotes(plays, {
				thorneDisappeared: 'thorne_disappeared',
				neverHappened: 'nothing_of_note_in_anchorage'
			})
		},
		deadHeat: deadHeat(runs),
		erasedFromExistence: erasedFromExistence(plays)
	};
});
