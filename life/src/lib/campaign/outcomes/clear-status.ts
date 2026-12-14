/**
 * Campaign clear-state from the win / loss / special `outcome` tags campaign-data stamps on
 * resolution entries, pivoted per family and difficulty for the clear grid, the win/loss record
 * and the endings list.
 */
import {
	getCampaignLog,
	outcomeSignals,
	type CampaignLog,
	type RecordedCampaignState
} from '@5argon/arkham-campaign-data';
import { campaignToProductMap, type Product } from '@5argon/arkham-kohaku';
import * as m from '$lib/paraglide/messages.js';
import type { CampaignRecord } from '../records/campaign-record';
import { campaignTracked } from '../records/tracking';
import {
	baseFamilyOf,
	byOriginalScenario,
	familyOf,
	isReturnToCode,
	recordsByFamily,
	returnToCodeFor
} from '../records/campaign-family';
import { GROUPED_CAMPAIGNS } from '../utils/campaign-group';
import { noteKey, difficultyOf } from '../records/play';
import { cleanEntryText } from '../utils/entry-text';
import { bumpTally, emptyTally, type Tally } from '../utils/tally';

/** `special` is a rival-faction ending (TCU Lodge / Coven victory): neither a clear nor a loss. */
export type ClearState = 'cleared' | 'special' | 'attempted';

const RANK: Record<ClearState, number> = { cleared: 3, special: 2, attempted: 1 };

const DWL_FINALE_NOTES = [
	'closed_tear',
	'yog_sothoth_fled',
	'yog_sothoth_became_one_with_reality',
	'yog_sothoth_escaped'
].map(noteKey);

/** Dunwich's Lost in Time and Space R2 (the investigators win but are never seen again) writes no
 *  campaign note: the Extra `final_act` = Act 4 with no finale note recorded is its only trace. */
export function dwlWonLostForever(
	log: CampaignLog,
	recorded: RecordedCampaignState,
	scenarioChoices: Record<string, string> | undefined
): boolean {
	return (
		baseFamilyOf(log) === 'dwl' &&
		scenarioChoices?.['lost_in_time_and_space.final_act'] === 'act_4' &&
		!DWL_FINALE_NOTES.some((k) => recorded.recordedLogs?.has(k))
	);
}

/** Whether a play's resolution of a scenario (by its original id) wins or loses, once the endings
 *  that hang on an Extra answer are read: Dunwich's Lost in Time and Space with no resolution is a
 *  win when it was the Act 4 win that writes no note. */
export function playScenarioVerdict(
	rec: Pick<CampaignRecord, 'campaignCode' | 'recorded' | 'scenarioChoices'>,
	scenario: string,
	resolution: string,
	verdicts: Readonly<Record<string, string>>
): string | undefined {
	if (scenario === 'lost_in_time_and_space' && resolution === 'no_resolution') {
		const log = getCampaignLog(rec.campaignCode);
		if (
			log &&
			dwlWonLostForever(
				log,
				rec.recorded,
				byOriginalScenario(log.db.code, rec.scenarioChoices, true)
			)
		)
			return 'win';
	}
	return verdicts[resolution];
}

export const COB_FAILED_TO_STOP = noteKey('failed_to_stop_the_children_of_blood');

/** Children of Blood's Blood Money R2 records "failed to stop the children of blood" and still wins
 *  the campaign, while no resolution and every investigator killed record the same note and lose.
 *  The note is tagged a loss, so only an R2 entered on the Extra tab marks the win. */
export function cobFailedButWon(
	log: CampaignLog,
	recorded: RecordedCampaignState,
	scenarioResolutions: Record<string, string> | undefined
): boolean {
	return (
		baseFamilyOf(log) === 'cob' &&
		scenarioResolutions?.blood_money === 'R2' &&
		recorded.recordedLogs?.has(COB_FAILED_TO_STOP) === true
	);
}

/** The Extra-tab inputs some endings hinge on; a `CampaignRecord` carries both. */
export interface PlayExtras {
	scenarioChoices?: Record<string, string>;
	scenarioResolutions?: Record<string, string>;
}

/** Finales where one path records several tagged endings, by base family: a play ends on the first
 *  of these it recorded. Every other play ends on its strongest tagged ending. */
export const ENDING_PRECEDENCE: Record<string, readonly string[]> = {
	// Into the Maelstrom: the alignment's outcome is followed by Agent Harper's act card.
	tic: [
		'agent_harpers_mission_is_complete',
		'riches_of_the_deep_are_lost_forever',
		'agent_harpers_mission_is_complete_at_what_cost',
		'riches_of_the_deep_are_destroyed_at_what_cost',
		'plot_of_the_deep_ones_was_thwarted'
	],
	// Before the Black Throne R4 records Azathoth slumbering, then the Black Book signed. R2's
	// lead investigator joining the pipers outranks a slumbering Azathoth recorded before it.
	tcu: ['signed_the_black_book', 'lead_investigator_joins_pipers'],
	// Where the Gods Dwell R2 records Nyarlathotep banished, then the dreamers' fate: banishing him
	// and waking is the best ending, staying or going beneath the monastery stays bittersweet.
	tdea: [
		'dreamers_stayed_in_dreamlands_forever',
		'dreamers_traveled_beneath_the_monastery',
		'dreamers_banished_nyarlathotep',
		'dreamers_awoke'
	]
};

const kindsByLog = new Map<string, ReadonlyMap<string, EndingKind>>();

/** Every ending a campaign log can end on, with its kind: its tagged notes, then its endings that
 *  hinge on an Extra input. */
export function endingKinds(log: CampaignLog): ReadonlyMap<string, EndingKind> {
	const cached = kindsByLog.get(log.db.code);
	if (cached) return cached;
	const kinds = new Map<string, EndingKind>();
	const sig = outcomeSignals(log);
	for (const k of sig.bestWin) kinds.set(k, 'best');
	for (const k of sig.win) if (!kinds.has(k)) kinds.set(k, 'win');
	for (const k of sig.special) kinds.set(k, 'special');
	for (const k of sig.loss) kinds.set(k, 'loss');
	const base = baseFamilyOf(log);
	if (base === 'dwl') kinds.set(DWL_WIN_LOST_FOREVER_KEY, 'win');
	if (base === 'cob') kinds.set(COB_FAILED_BUT_WON_KEY, 'win');
	kindsByLog.set(log.db.code, kinds);
	return kinds;
}

export interface PlayEnding {
	key: string;
	kind: EndingKind;
}

/** The one ending a play counts under, which its result, the endings lists and every finale widget
 *  read; null while it recorded none. */
export function playEnding(
	log: CampaignLog,
	recorded: RecordedCampaignState,
	extras: PlayExtras = {}
): PlayEnding | null {
	const logs = recorded.recordedLogs;
	if (!logs) return null;
	const kinds = endingKinds(log);
	// A Return-to play's Extra inputs, keyed by the original scenarios they replayed.
	const code = log.db.code;
	const failedButWon = cobFailedButWon(
		log,
		recorded,
		byOriginalScenario(code, extras.scenarioResolutions)
	);
	const reached = [...logs]
		.map((k) => (failedButWon && k === COB_FAILED_TO_STOP ? COB_FAILED_BUT_WON_KEY : k))
		.filter((k) => kinds.has(k));
	if (dwlWonLostForever(log, recorded, byOriginalScenario(code, extras.scenarioChoices, true)))
		reached.push(DWL_WIN_LOST_FOREVER_KEY);
	if (!reached.length) return null;
	const first = (ENDING_PRECEDENCE[baseFamilyOf(log)] ?? []).map(noteKey);
	const order = [...kinds.keys()];
	const rank = (k: string) => {
		const i = first.indexOf(k);
		return i >= 0
			? i
			: first.length + ENDING_KIND_ORDER.indexOf(kinds.get(k)!) * order.length + order.indexOf(k);
	};
	const key = reached.reduce((a, b) => (rank(b) < rank(a) ? b : a));
	return { key, kind: kinds.get(key)! };
}

const STATE_OF: Record<EndingKind, ClearState> = {
	best: 'cleared',
	win: 'cleared',
	special: 'special',
	loss: 'attempted'
};

/** How a play that counts under `ending` ended; null without one. */
export const endingClearState = (ending: PlayEnding | null): ClearState | null =>
	ending ? STATE_OF[ending.kind] : null;

/** How a play ended, from {@link playEnding}; null while no ending is recorded. */
export function playClearState(
	log: CampaignLog,
	recorded: RecordedCampaignState,
	extras: PlayExtras = {}
): ClearState | null {
	return endingClearState(playEnding(log, recorded, extras));
}

/** Whether a play won its campaign, for achievement rules (`won`): unknown on a special ending or
 *  while no ending is recorded. */
export function playWon(
	log: CampaignLog,
	recorded: RecordedCampaignState,
	extras: PlayExtras = {}
): boolean | undefined {
	const state = playClearState(log, recorded, extras);
	return state === 'cleared' ? true : state === 'attempted' ? false : undefined;
}

function recordClearState(rec: CampaignRecord): ClearState | null {
	const log = getCampaignLog(rec.campaignCode);
	return log ? playClearState(log, rec.recorded, rec) : null;
}

export interface CampaignClear {
	family: string;
	name: string;
	/** Strongest state per difficulty tier; a tier without a finished play is absent. */
	byDifficulty: Partial<Record<string, ClearState>>;
	plays: number;
}

export function buildClearGrid(records: CampaignRecord[], mergeReturnTo = true): CampaignClear[] {
	return [...recordsByFamily(records, mergeReturnTo)].map(([family, { log, recs }]) => {
		const byDifficulty: CampaignClear['byDifficulty'] = {};
		for (const rec of recs) {
			const state = recordClearState(rec);
			if (!state) continue;
			const tier = difficultyOf(rec);
			const prev = byDifficulty[tier];
			if (!prev || RANK[state] > RANK[prev]) byDifficulty[tier] = state;
		}
		return { family, name: log.db.name, byDifficulty, plays: recs.length };
	});
}

export interface ClearGridRow extends CampaignClear {
	product: Product;
}

/**
 * Every official campaign box of the tracked products as a row, played or not. `trackedProducts ===
 * null` tracks everything. `hideReturnTo` drops the Return-to rows (their plays already fold into
 * the base row when merging).
 */
export function buildFullClearGrid(
	records: CampaignRecord[],
	trackedProducts: Product[] | null,
	mergeReturnTo = true,
	hideReturnTo = false
): ClearGridRow[] {
	const played = new Map(buildClearGrid(records, mergeReturnTo).map((c) => [c.family, c]));
	const seen = new Set<string>();
	const rows: ClearGridRow[] = [];
	for (const campaign of GROUPED_CAMPAIGNS) {
		if (!campaignTracked(campaign, trackedProducts)) continue;
		const log = getCampaignLog(campaign);
		if (!log) continue;
		const family = familyOf(log);
		if (hideReturnTo && isReturnToCode(family)) continue;
		if (seen.has(family)) continue;
		seen.add(family);
		const product = campaignToProductMap[campaign];
		const base = played.get(family) ?? { family, name: log.db.name, byDifficulty: {}, plays: 0 };
		rows.push({ ...base, product });
	}
	return rows;
}

export interface WinLossDifficultyRecord {
	plays: number;
	wins: number;
	losses: number;
	special: number;
	/** Plays that reached the best ending of the version they were played in. */
	best: number;
	/** The plays behind `plays`, `wins`, `losses` and `special`, as indices into the logs segment's
	 *  `playIds`. */
	playRefs?: { plays: number[]; wins: number[]; losses: number[]; special: number[] };
}
/** The Return-to box's share of a combined campaign's plays. */
export interface ReturnToShare {
	plays: number;
	wins: number;
	byDifficulty: Record<string, { plays: number; wins: number }>;
}
export interface WinLossRecord extends WinLossDifficultyRecord {
	family: string;
	name: string;
	/** Plays with no ending recorded yet. */
	inProgress: number;
	byDifficulty: Record<string, WinLossDifficultyRecord>;
	/** Present when Return-to plays are combined into this campaign and some were recorded. */
	returnTo?: ReturnToShare;
}

/** A play ended on its version's best ending, or on any win when the version has no best one. */
export function playReachedBest(
	log: CampaignLog,
	recorded: RecordedCampaignState,
	extras: PlayExtras = {}
): boolean {
	const ending = playEnding(log, recorded, extras);
	if (!ending) return false;
	return outcomeSignals(log).bestWin.length ? ending.kind === 'best' : ending.kind === 'win';
}

const WIN_LOSS_FIELD = { cleared: 'wins', attempted: 'losses', special: 'special' } as const;

export function buildWinLossRecord(
	records: CampaignRecord[],
	mergeReturnTo = true,
	hideReturnTo = false
): WinLossRecord[] {
	const rows: WinLossRecord[] = [];
	for (const [family, { log, recs }] of recordsByFamily(records, mergeReturnTo)) {
		if (hideReturnTo && isReturnToCode(family)) continue;
		const row: WinLossRecord = {
			family,
			name: log.db.name,
			plays: 0,
			wins: 0,
			losses: 0,
			special: 0,
			best: 0,
			inProgress: 0,
			byDifficulty: {}
		};
		for (const rec of recs) {
			const own = getCampaignLog(rec.campaignCode);
			if (!own) continue;
			const tier = difficultyOf(rec);
			const t = (row.byDifficulty[tier] ??= { plays: 0, wins: 0, losses: 0, special: 0, best: 0 });
			row.plays += 1;
			t.plays += 1;
			const refs = (t.playRefs ??= { plays: [], wins: [], losses: [], special: [] });
			const index = rec.playIndex;
			if (index !== undefined) refs.plays.push(index);
			const state = playClearState(own, rec.recorded, rec);
			if (state) {
				row[WIN_LOSS_FIELD[state]] += 1;
				t[WIN_LOSS_FIELD[state]] += 1;
				if (index !== undefined) refs[WIN_LOSS_FIELD[state]].push(index);
			} else row.inProgress += 1;
			if (playReachedBest(own, rec.recorded, rec)) {
				row.best += 1;
				t.best += 1;
			}
			if (familyOf(own) !== family) {
				const rt = (row.returnTo ??= { plays: 0, wins: 0, byDifficulty: {} });
				const rtTier = (rt.byDifficulty[tier] ??= { plays: 0, wins: 0 });
				rt.plays += 1;
				rtTier.plays += 1;
				if (state === 'cleared') {
					rt.wins += 1;
					rtTier.wins += 1;
				}
			}
		}
		rows.push(row);
	}
	return rows;
}

/** The synthetic ending key for {@link dwlWonLostForever}, and its text (the log has none). */
export const DWL_WIN_LOST_FOREVER_KEY = 'dwl_win_lost_forever';
/** The synthetic ending key for {@link cobFailedButWon}: the same text as the note, as a win. */
export const COB_FAILED_BUT_WON_KEY = 'cob_failed_but_won';

/** The text of a synthetic ending key, or null for a log key. */
export function syntheticEndingText(key: string): string | null {
	if (key === DWL_WIN_LOST_FOREVER_KEY) return dwlWinLostForeverText();
	if (key === COB_FAILED_BUT_WON_KEY) {
		const cob = getCampaignLog('cob');
		return cob ? endingText(cob, COB_FAILED_TO_STOP) : null;
	}
	return null;
}
export const dwlWinLostForeverText = (): string => m.campaign_dwl_ending_won_lost_forever();

/** `best` is a superior win. */
export type EndingKind = 'best' | 'win' | 'special' | 'loss';
export const ENDING_KIND_ORDER: readonly EndingKind[] = ['best', 'win', 'special', 'loss'];
export interface Ending {
	key: string;
	text: string;
	kind: EndingKind;
	/** Plays that reached this ending. */
	tally: Tally;
	/** Known only from an Extra input, so hidden in Log-only mode. */
	nonLog?: boolean;
}
export interface CampaignEndings {
	family: string;
	name: string;
	endings: Ending[];
}

/** The display text of an ending / outcome log key; the key itself when the entry has no text. */
export function endingText(log: CampaignLog, key: string): string {
	return cleanEntryText(log.en.entries[key]?.text ?? key);
}

/** Every ending a family offers (from each of its logs, and its Return-to box's when merging) with
 *  how often the player reached it. `alsoFamilies` adds families nobody played yet, every ending at
 *  zero. */
export function buildEndings(
	records: CampaignRecord[],
	mergeReturnTo = true,
	alsoFamilies: readonly string[] = []
): CampaignEndings[] {
	const out: CampaignEndings[] = [];
	const groups = recordsByFamily(records, mergeReturnTo);
	for (const family of alsoFamilies) {
		const log = getCampaignLog(family);
		if (log && !groups.has(family)) groups.set(family, { log, recs: [], codes: new Set([family]) });
	}
	for (const [family, { log: familyLog, recs, codes }] of groups) {
		const rtCode = mergeReturnTo ? returnToCodeFor(family) : null;
		if (rtCode) codes.add(rtCode);
		const byKey = new Map<string, Ending>();
		for (const code of codes) {
			const log = getCampaignLog(code);
			if (!log) continue;
			for (const [key, kind] of endingKinds(log)) {
				if (byKey.has(key)) continue;
				const synthetic = syntheticEndingText(key);
				byKey.set(key, {
					key,
					text: synthetic ?? endingText(log, key),
					kind,
					tally: emptyTally(),
					// A synthetic ending hinges on an Extra input.
					...(synthetic === null ? {} : { nonLog: true })
				});
			}
		}
		for (const rec of recs) {
			const own = getCampaignLog(rec.campaignCode);
			const reached = own ? playEnding(own, rec.recorded, rec) : null;
			const target = reached ? byKey.get(reached.key) : undefined;
			if (target) bumpTally(target.tally, { difficulty: difficultyOf(rec), rec });
		}
		const endings = [...byKey.values()];
		if (!endings.length) continue;
		out.push({
			family,
			name: familyLog.db.name,
			endings
		});
	}
	return out;
}
