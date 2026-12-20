/**
 * Predicts the finale. Each Coterie member votes by the first row of their `voteTable` that holds,
 * the votes and the log pick the judgment, and that sets the finale's version and the epilogue.
 */

import { computeDeception, computeTrust } from '../graph/state.js';
import { evalCondition, type FinaleContext } from '../graph/conditions.js';
import { getFile, loadLogic, metadata } from '../data/load.js';
import type { CampaignState, CharacterId, Condition, LogId, OptionId, Vote } from '../types.js';

export interface MemberVote {
	member: CharacterId;
	vote: Vote;
}

export interface MemberVoteDetail extends MemberVote {
	/** Nothing in the log changed it. */
	isDefault: boolean;
	/** A coin flip, or a forced vote. */
	note?: string;
	/** The log entry that changed it. */
	viaLog?: LogId;
}

export interface FinalePrediction {
	votes: MemberVote[];
	yea: number;
	nay: number;
	abstain: number;
	silent: number;
	/** More nays than yeas. A tie is a yea. */
	nayWins: boolean;
	judgment: OptionId;
	judgmentLog?: LogId;
	version: OptionId;
	epilogue: OptionId;
	/** The tallies the epilogue compares. */
	trust: number;
	deception: number;
}

/** What the cell may choose when it can. */
export type CoterieAttempt = 'overthrow' | 'join' | 'asset';

/** Whether the cell can overthrow or join. */
export interface CoteriePathCheck {
	judgment: OptionId;
	/** Members who must all vote nay. */
	requiredNay: CharacterId[];
	metNay: CharacterId[];
	missingNay: CharacterId[];
	nayWins: boolean;
	eligible: boolean;
}

export interface EpilogueCheck {
	log: LogId;
	met: boolean;
}

export interface FinaleInsights {
	prediction: FinalePrediction;
	members: MemberVoteDetail[];
	overthrow: CoteriePathCheck;
	join: CoteriePathCheck;
	foundationTrust: EpilogueCheck[];
	cellDeception: EpilogueCheck[];
	/** Empty when the judgment is forced. `asset` declines. */
	attemptOptions: CoterieAttempt[];
	attempt?: CoterieAttempt;
}

const OVERTHROW: OptionId = 'COTK.judgment.overthrow';
const JOIN: OptionId = 'COTK.judgment.join';

/** Starts the assertion that keeps the player's choice in a plan (`finaleAttempt:join`). */
export const COTERIE_ATTEMPT_PREFIX = 'finaleAttempt:';

export function coterieAttemptAssertion(a: CoterieAttempt): string {
	return COTERIE_ATTEMPT_PREFIX + a;
}

/**
 * By judgment, since `asset` and `spared` record the same log entry but lead to different versions.
 */
const JUDGMENT_TO_VERSION: Record<string, OptionId> = {
	'COTK.judgment.liability': 'COTK.v1',
	'COTK.judgment.asset': 'COTK.v2',
	'COTK.judgment.overthrow': 'COTK.v2',
	'COTK.judgment.join': 'COTK.v2',
	'COTK.judgment.spared': 'COTK.v3',
	'COTK.judgment.destroyed': 'COTK.v3',
};

function readAttempt(state: CampaignState): CoterieAttempt | undefined {
	for (const b of state.boardStates) {
		if (!b.startsWith(COTERIE_ATTEMPT_PREFIX)) continue;
		const v = b.slice(COTERIE_ATTEMPT_PREFIX.length);
		if (v === 'overthrow' || v === 'join' || v === 'asset') return v;
	}
	return undefined;
}

/**
 * `asset` leaves overthrow and join out, `join` goes before overthrow, and by default overthrow
 * goes first.
 */
function orderForAttempt(base: OptionId[], attempt: CoterieAttempt | undefined): OptionId[] {
	if (attempt === 'asset') return base.filter((j) => j !== OVERTHROW && j !== JOIN);
	if (attempt === 'join') {
		const out: OptionId[] = [];
		for (const j of base) {
			if (j === JOIN) continue; // inserted right before overthrow below
			if (j === OVERTHROW) {
				out.push(JOIN, OVERTHROW);
				continue;
			}
			out.push(j);
		}
		return out;
	}
	return base;
}

/** The first log entry a condition asks for. */
function firstLog(c: Condition | null | undefined): LogId | undefined {
	if (!c) return undefined;
	if (c.recorded) return c.recorded;
	for (const arr of [c.all, c.any]) if (arr) for (const x of arr) {
		const l = firstLog(x);
		if (l) return l;
	}
	if (c.not) return firstLog(c.not);
	return undefined;
}

/** The first row that holds wins, and a later option overwrites. */
function computeVotes(state: CampaignState): { details: MemberVoteDetail[]; fin: FinaleContext } {
	const finale = getFile(metadata().finaleFile);
	const memberVotes = finale?.decisions.find((d) => d.decisionId === 'COTK.memberVotes');
	const map = new Map<CharacterId, MemberVoteDetail>();
	for (const opt of memberVotes?.options ?? []) {
		const row = (opt.voteTable ?? []).find((r) => evalCondition(r.when, state));
		if (!row) continue;
		const isDefault = row.when?.default === true;
		const viaLog = isDefault ? undefined : firstLog(row.when);
		for (const [member, vote] of Object.entries(row.votes)) map.set(member, { member, vote, isDefault, note: row.note, viaLog });
	}
	const details = [...map.values()];
	const nay = details.filter((d) => d.vote === 'nay').length;
	const yea = details.filter((d) => d.vote === 'yea').length;
	const silent = details.filter((d) => d.vote === 'silent').length;
	const fin: FinaleContext = { votedNay: new Set(details.filter((d) => d.vote === 'nay').map((d) => d.member)), nayWins: nay > yea, silentCount: silent };
	return { details, fin };
}

export function predictFinale(state: CampaignState): FinalePrediction {
	const { details, fin } = computeVotes(state);
	const votes: MemberVote[] = details.map(({ member, vote }) => ({ member, vote }));
	const count = (v: Vote) => details.filter((x) => x.vote === v).length;
	const yea = count('yea');
	const nay = count('nay');
	const abstain = count('abstain');
	const silent = count('silent');
	const nayWins = fin.nayWins;

	const finale = getFile(metadata().finaleFile);
	const judgmentDecision = finale?.decisions.find((d) => d.decisionId === 'COTK.judgment');
	let judgment: OptionId = 'COTK.judgment.liability';
	for (const jid of orderForAttempt(loadLogic().judgmentOrder, readAttempt(state))) {
		const o = judgmentDecision?.options.find((x) => x.id === jid);
		if (o && evalCondition(o.conditionLogic, state, fin)) {
			judgment = jid;
			break;
		}
	}
	const judgmentRecord = judgmentDecision?.options.find((o) => o.id === judgment)?.effects.find((e) => e.type === 'record');
	const judgmentLog = judgmentRecord && 'entryId' in judgmentRecord ? judgmentRecord.entryId : undefined;
	const version = JUDGMENT_TO_VERSION[judgment] ?? 'COTK.v1';

	const trust = computeTrust(state.recorded);
	const deception = computeDeception(state.recorded);
	const recorded = new Set(state.recorded);
	if (judgmentLog) recorded.add(judgmentLog);
	const tallies = new Map(state.tallies);
	tallies.set('log.foundationTrust', trust);
	tallies.set('log.cellDeception', deception);
	const epState: CampaignState = { ...state, recorded, tallies };
	const epDecision = getFile('Epilogue')?.decisions[0];
	const epilogue = epDecision?.options.find((o) => evalCondition(o.conditionLogic, epState, fin))?.id ?? epDecision?.options[0]?.id ?? 'EP.dismantled';

	return { votes, yea, nay, abstain, silent, nayWins, judgment, judgmentLog, version, epilogue, trust, deception };
}

function requiredNayFor(judgmentId: OptionId): CharacterId[] {
	const finale = getFile(metadata().finaleFile);
	const o = finale?.decisions.find((d) => d.decisionId === 'COTK.judgment')?.options.find((x) => x.id === judgmentId);
	const clauses = o?.conditionLogic?.all ?? (o?.conditionLogic?.votedNay ? [o.conditionLogic] : []);
	return clauses.map((c) => c.votedNay).find((v): v is CharacterId[] => Array.isArray(v)) ?? [];
}

/** A way a member's vote can change. */
export interface VoteTransition {
	toVote: Vote;
	/** Any one of them. */
	triggerLogs: LogId[];
	/** Board outcomes that do it too. */
	boardStates?: string[];
	/** A coin flip, or a forced vote. */
	note?: string;
}

export interface CoterieMemberVotes {
	member: CharacterId;
	/** `absent`: votes only under a condition. */
	defaultVote: Vote | 'absent';
	transitions: VoteTransition[];
}

function collectInto(c: Condition | null | undefined, logs: Set<LogId>, board: Set<string>): void {
	if (!c) return;
	if (c.recorded) logs.add(c.recorded);
	if (c.scenarioState) board.add(c.scenarioState);
	for (const arr of [c.all, c.any]) if (arr) for (const x of arr) collectInto(x, logs, board);
	if (c.not) collectInto(c.not, logs, board);
}

/** How each member votes, and what in the log changes it. Not about any one plan. */
export function coterieVoteGuide(): CoterieMemberVotes[] {
	const finale = getFile(metadata().finaleFile);
	const memberVotes = finale?.decisions.find((d) => d.decisionId === 'COTK.memberVotes');
	const order: CharacterId[] = [];
	const defaults = new Map<CharacterId, Vote>();
	const trans = new Map<CharacterId, Map<Vote, { logs: Set<LogId>; board: Set<string>; note?: string }>>();

	for (const opt of memberVotes?.options ?? []) {
		for (const row of opt.voteTable ?? []) {
			const isDefault = row.when?.default === true;
			const logs = new Set<LogId>();
			const board = new Set<string>();
			if (!isDefault) collectInto(row.when, logs, board);
			for (const [member, vote] of Object.entries(row.votes) as [CharacterId, Vote][]) {
				if (!order.includes(member)) order.push(member);
				if (isDefault) {
					defaults.set(member, vote);
					continue;
				}
				const mt = trans.get(member) ?? new Map();
				const cur = mt.get(vote) ?? { logs: new Set<LogId>(), board: new Set<string>() };
				for (const l of logs) cur.logs.add(l);
				for (const b of board) cur.board.add(b);
				if (row.note && !cur.note) cur.note = row.note;
				mt.set(vote, cur);
				trans.set(member, mt);
			}
		}
	}

	return order.map((member) => {
		const defaultVote: Vote | 'absent' = defaults.get(member) ?? 'absent';
		const transitions: VoteTransition[] = [];
		for (const [toVote, info] of trans.get(member) ?? new Map()) {
			if (toVote === defaultVote) continue; // an alternative row that lands on the baseline isn't a change
			transitions.push({
				toVote,
				triggerLogs: [...info.logs],
				...(info.board.size ? { boardStates: [...info.board] } : {}),
				...(info.note ? { note: info.note } : {}),
			});
		}
		return { member, defaultVote, transitions };
	});
}

export function finaleInsights(state: CampaignState): FinaleInsights {
	const prediction = predictFinale(state);
	const { details, fin } = computeVotes(state);
	const nayVoters = new Set(details.filter((d) => d.vote === 'nay').map((d) => d.member));

	const pathCheck = (judgment: OptionId): CoteriePathCheck => {
		const requiredNay = requiredNayFor(judgment);
		const metNay = requiredNay.filter((m) => nayVoters.has(m));
		const missingNay = requiredNay.filter((m) => !nayVoters.has(m));
		return { judgment, requiredNay, metNay, missingNay, nayWins: fin.nayWins, eligible: fin.nayWins && missingNay.length === 0 };
	};
	const overthrow = pathCheck(OVERTHROW);
	const join = pathCheck(JOIN);

	const tally = loadLogic().epilogueTally;
	const foundationTrust: EpilogueCheck[] = tally.foundationTrust.map((log) => ({ log, met: state.recorded.has(log) }));
	const cellDeception: EpilogueCheck[] = tally.cellDeception.map((log) => ({ log, met: state.recorded.has(log) }));

	const attemptOptions: CoterieAttempt[] = [];
	if (overthrow.eligible) attemptOptions.push('overthrow');
	if (join.eligible) attemptOptions.push('join');
	if (attemptOptions.length) attemptOptions.push('asset');

	return { prediction, members: details, overthrow, join, foundationTrust, cellDeception, attemptOptions, attempt: readAttempt(state) };
}
