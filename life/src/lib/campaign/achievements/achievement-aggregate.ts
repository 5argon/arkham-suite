/**
 * Lifetime official achievements (earned in any play). A Return-to `shared` achievement, which
 * campaign-data injects into the base campaign under the same family and id, counts toward the
 * base family.
 */
import { inDifficultyOrder } from '../utils/difficulty';
import {
	achievementsFor,
	evaluateAchievement,
	evaluateInference,
	getCampaignLog,
	isCleared,
	type AchievementDef,
	type AchievementInference,
	type CampaignLog,
	type EnAchievement,
	type RecordedCampaignState
} from '@5argon/arkham-campaign-data';
import type { CampaignRecord } from '../records/campaign-record';
import { difficultyOf } from '../records/play';
import { manualTickKey } from '../records/recorded-state';
import { tskTrustAchievements } from '../campaigns/tsk/rules';
import { achievementFamilyOf, baseFamilyOf } from '../records/campaign-family';
import { tierTracked } from '../records/tracking';
import { endingKinds, playEnding } from '../outcomes/clear-status';
import type { CampaignGroup, Difficulty } from '../profile/profile-settings';

/** One sub-item of a `list` achievement (e.g. each survivor in "There and Back Again"). */
export interface ProfileAchievementItem {
	id: string;
	label: string;
	earned: boolean;
}
export interface ProfileFamilyAchievement {
	id: string;
	title: string;
	text: string;
	/** A whole sentence for a hover, where `text` leads into the item list. */
	summary?: string;
	earned: boolean;
	/** How it is checked: from the log, from the log and the Extra tab, or by hand. */
	scope: 'log' | 'extra' | 'manual';
	/** A manual one the log proves earned in some plays (`impliedBy`). */
	partlyInferred?: true;
	/** Its progress carries from one playthrough to the next. */
	acrossCampaigns?: true;
	/** Kept through one playthrough's scenarios: a count to tally, or a rule to keep. */
	acrossScenarios?: 'tally' | 'rule';
	/** The highest count a campaign kept for a tally, and the count that earns it when it is fixed. */
	tally?: { highest: number; goal?: number };
	/** The scenario it is earned in, when it is tied to one. */
	scenario?: string;
	/** Earnable only in its Return To box. */
	returnToOnly?: true;
	/** The player cards it needs, investigators included: any printing, level or parallel of each. */
	needsCards?: string[];
	/** Plays that earned it. */
	earnCount: number;
	earnedDifficulties: string[];
	/** `list` achievements only. */
	items?: ProfileAchievementItem[];
}
export interface ProfileFamily {
	family: string;
	name: string;
	/** The chapter group it is listed under; null for a campaign outside them. */
	group: CampaignGroup | null;
	earned: number;
	total: number;
	achievements: ProfileFamilyAchievement[];
}

/** The difficulties a rule can only be met at, or null when any will do. */
function ruleTiers(rule: AchievementInference | undefined): Set<string> | null {
	if (!rule) return null;
	switch (rule.type) {
		case 'difficulty':
			return new Set(typeof rule.is === 'string' ? [rule.is] : rule.is);
		case 'allOf':
			return rule.of
				.map(ruleTiers)
				.reduce<Set<string> | null>(
					(tiers, t) => (!t ? tiers : tiers ? new Set([...tiers].filter((x) => t.has(x))) : t),
					null
				);
		case 'anyOf': {
			const parts = rule.of.map(ruleTiers);
			return parts.every((t) => t !== null) ? new Set(parts.flatMap((t) => [...t!])) : null;
		}
		default:
			return null;
	}
}

/** Whether a rule asks for a play at a difficulty none of the tracked ones is. */
const ruleNeedsUntracked = (
	rule: AchievementInference | undefined,
	trackedDifficulties: Difficulty[]
): boolean => {
	const tiers = ruleTiers(rule);
	return tiers !== null && ![...tiers].some((t) => tierTracked(t, trackedDifficulties));
};

/** Whether earning it needs a play at a difficulty none of the tracked ones is: Expertise (Expert
 *  only), or a manual one whose proof asks for some (Season Two, Hard or Expert). Nothing does when
 *  every tier is tracked. A list whose items each need a difficulty loses only those items
 *  (`trackedItems`). */
export function needsUntrackedTier(
	def: AchievementDef,
	trackedDifficulties: Difficulty[]
): boolean {
	return [def.infer, def.impliedBy].some((rule) => ruleNeedsUntracked(rule, trackedDifficulties));
}

/** A list's items a play at a tracked difficulty can tick, those of an untracked one left out
 *  (Waterfront Wet Work without Expert); null when it keeps them all. */
export function trackedItems(
	def: AchievementDef,
	trackedDifficulties: Difficulty[]
): string[] | null {
	if (!def.items || !def.itemInfer) return null;
	const kept = def.items.filter(
		(id) => !ruleNeedsUntracked(def.itemInfer?.[id], trackedDifficulties)
	);
	return kept.length === def.items.length ? null : kept;
}

function isInferred(def: AchievementDef): boolean {
	return Boolean(def.infer || def.itemInfer);
}

/** A manual achievement the log proves earned (`impliedBy`), counted without a tick. */
export function impliedEarned(def: AchievementDef, recorded: RecordedCampaignState): boolean {
	return def.impliedBy ? evaluateInference(def.impliedBy, recorded) === true : false;
}

/** Whether the count kept for a tally reached its goal, which earns it without a tick. One without a
 *  fixed goal (the cafes of Local Cuisine, each to visit once) never does. */
export function tallyReached(def: AchievementDef, count: unknown): boolean {
	return (
		def.acrossScenarios === 'tally' &&
		def.type === 'count' &&
		!!def.max &&
		typeof count === 'number' &&
		count >= def.max
	);
}

/** Whether one play earned the achievement, inferred, tallied or ticked. TSK's two "Trust …"
 *  achievements (`lifeInfer`) need a rule campaign-data can't express, so they are computed here. */
export function playEarned(
	def: AchievementDef,
	rec: CampaignRecord,
	log: CampaignLog,
	progress?: ReturnType<typeof evaluateAchievement>
): boolean {
	const base = isInferred(def)
		? (progress ?? evaluateAchievement(def, rec.recorded)).earned === true || rec.manual.has(def.id)
		: rec.manual.has(def.id) ||
			impliedEarned(def, rec.recorded) ||
			tallyReached(def, rec.tallies?.[def.id]);
	if (base) return true;
	if (def.lifeInfer && (def.id === 'trust_nobody' || def.id === 'trust_everybody')) {
		return tskTrustAchievements({
			recordedLogs: rec.recorded.recordedLogs ?? new Set<string>(),
			crossedLogs: rec.recorded.crossedLogs,
			scenarioChoices: rec.scenarioChoices,
			finalChaosBag: rec.recorded.finalChaosBag,
			won: isCleared(log, rec.recorded) === true
		})[def.id];
	}
	return false;
}

/** Achievements for reaching every ending of their campaign across all plays (`lifeInfer`): FHV's
 *  Unshattered. No single play can earn one, so the lifetime pass below does. */
const EVERY_ENDING = new Set(['unshattered']);

/** Earns each every-ending achievement whose plays, in date order, have reached every ending its
 *  campaign log knows; the play that completed the set is the one counted. */
function earnEveryEnding(
	byKey: Map<string, AchievementTierStats & { _tiers: Set<string> }>,
	playsByKey: Map<string, { rec: CampaignRecord; log: CampaignLog }[]>
): void {
	for (const [key, plays] of playsByKey) {
		const e = byKey.get(key);
		const family = getCampaignLog(e?.family ?? '');
		if (!e || e.earned || !family) continue;
		const every = [...endingKinds(family).keys()];
		const reached = new Set<string>();
		const ordered = [...plays].sort(
			(a, b) => (a.rec.finishDate ?? Infinity) - (b.rec.finishDate ?? Infinity)
		);
		for (const { rec, log } of ordered) {
			const ending = playEnding(log, rec.recorded, rec)?.key;
			if (ending) reached.add(ending);
			if (every.length && every.every((k) => reached.has(k))) {
				e.earned = true;
				e.earnCount = 1;
				e._tiers.add(difficultyOf(rec));
				break;
			}
		}
	}
}

/** Earns each `acrossCampaigns` list whose items, ticked over the plays in date order, are all ticked;
 *  the play that ticked the last one is the one counted. */
function earnAcrossPlays(
	byKey: Map<string, AchievementTierStats & { _tiers: Set<string> }>,
	ticks: Map<string, { rec: CampaignRecord; items: Set<string> }[]>
): void {
	for (const [key, plays] of ticks) {
		const e = byKey.get(key);
		if (!e || e.earned || !e.def.items?.length) continue;
		const ticked = new Set<string>();
		const ordered = [...plays].sort(
			(a, b) => (a.rec.finishDate ?? Infinity) - (b.rec.finishDate ?? Infinity)
		);
		for (const { rec, items } of ordered) {
			for (const id of items) ticked.add(id);
			if (e.def.items.every((id) => ticked.has(id))) {
				e.earned = true;
				e.earnCount = 1;
				e._tiers.add(difficultyOf(rec));
				break;
			}
		}
	}
}

export interface AchievementTierStats {
	def: AchievementDef;
	en: EnAchievement;
	family: string;
	earned: boolean;
	/** Plays that earned it. */
	earnCount: number;
	earnedDifficulties: string[];
	/** `list` achievements only: each item, earned in any play (inferred or ticked). */
	items?: Record<string, boolean>;
	/** The highest count any play kept for one tallied across scenarios. */
	highestTally?: number;
}

/** Lifetime state per (family, achievement), grouped by family. The achievements of `listed`
 *  campaigns are there even when none of `records` played them, none earned. With `mergeReturnTo`
 *  a Return-to box's achievements count toward its base campaign: a shared one with the base's,
 *  its own beside them, and a list takes the longer of the two item lists. */
export function aggregateOfficialTiered(
	records: CampaignRecord[],
	listed: readonly CampaignLog[] = [],
	mergeReturnTo = false
): Map<string, AchievementTierStats[]> {
	const familyFor = (log: CampaignLog, defFamily: string | undefined) =>
		mergeReturnTo ? baseFamilyOf(log) : achievementFamilyOf(log, defFamily);
	const byKey = new Map<string, AchievementTierStats & { _tiers: Set<string> }>();
	/** The longer item list wins when a base and a Return-to list achievement merge. */
	const widen = (e: AchievementTierStats, def: AchievementDef, en: EnAchievement) => {
		if ((def.items?.length ?? 0) > (e.def.items?.length ?? 0)) {
			e.def = def;
			e.en = en;
		}
	};
	for (const log of listed)
		for (const a of achievementsFor(log)) {
			const family = familyFor(log, a.def.family);
			const key = `${family}::${a.def.id}`;
			const seen = byKey.get(key);
			if (seen) {
				widen(seen, a.def, a.en);
				continue;
			}
			const isList = a.def.type === 'list' && Array.isArray(a.def.items);
			byKey.set(key, {
				def: a.def,
				en: a.en,
				family,
				earned: false,
				earnCount: 0,
				earnedDifficulties: [],
				_tiers: new Set(),
				...(isList ? { items: {} } : {})
			});
		}
	const everyEndingPlays = new Map<string, { rec: CampaignRecord; log: CampaignLog }[]>();
	const acrossPlayTicks = new Map<string, { rec: CampaignRecord; items: Set<string> }[]>();
	for (const rec of records) {
		const log = getCampaignLog(rec.campaignCode);
		if (!log) continue;
		const tier = difficultyOf(rec);
		for (const a of achievementsFor(log)) {
			const family = familyFor(log, a.def.family);
			if (a.def.lifeInfer && EVERY_ENDING.has(a.def.id)) {
				const k = `${family}::${a.def.id}`;
				everyEndingPlays.set(k, [...(everyEndingPlays.get(k) ?? []), { rec, log }]);
			}
			const isList = a.def.type === 'list' && Array.isArray(a.def.items);
			const progress =
				isInferred(a.def) || isList ? evaluateAchievement(a.def, rec.recorded) : undefined;
			const earned = playEarned(a.def, rec, log, progress);
			const key = `${family}::${a.def.id}`;
			let e = byKey.get(key);
			if (!e) {
				e = {
					def: a.def,
					en: a.en,
					family,
					earned: false,
					earnCount: 0,
					earnedDifficulties: [],
					_tiers: new Set()
				};
				if (isList) e.items = {};
				byKey.set(key, e);
			} else widen(e, a.def, a.en);
			if (e.items && a.def.items) {
				const ticked = new Set<string>();
				for (const itemId of a.def.items) {
					const auto = progress?.items?.[itemId] === true;
					const manual = rec.manual.has(manualTickKey(a.def.id, itemId));
					if (auto || manual) ticked.add(itemId);
					e.items[itemId] = (e.items[itemId] ?? false) || auto || manual;
				}
				if (a.def.acrossCampaigns)
					acrossPlayTicks.set(key, [...(acrossPlayTicks.get(key) ?? []), { rec, items: ticked }]);
			}
			const tally = a.def.acrossScenarios === 'tally' ? rec.tallies?.[a.def.id] : undefined;
			if (tally) e.highestTally = Math.max(e.highestTally ?? 0, tally);
			if (earned) {
				e.earned = true;
				e.earnCount += 1;
				e._tiers.add(tier);
			}
		}
	}
	earnEveryEnding(byKey, everyEndingPlays);
	earnAcrossPlays(byKey, acrossPlayTicks);
	const byFamily = new Map<string, AchievementTierStats[]>();
	for (const e of byKey.values()) {
		const { _tiers, ...stats } = e;
		stats.earnedDifficulties = inDifficultyOrder([..._tiers]);
		const arr = byFamily.get(stats.family);
		if (arr) arr.push(stats);
		else byFamily.set(stats.family, [stats]);
	}
	return byFamily;
}
