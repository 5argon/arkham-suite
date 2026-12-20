/**
 * Which family a campaign log belongs to. A Return-to box is its own family (keyed by its own
 * code); `baseFamilyOf` names the original campaign it can be merged into.
 */
import { getCampaignLog, type CampaignLog } from '@5argon/arkham-campaign-data';
import type { CampaignRecord } from './campaign-record';

/** Return-to box ⇄ its original campaign, by campaign-data code. (`originalId` is not usable for
 *  this: Return to the Night of the Zealot's is `'core'`.) */
export const RT_PAIRS: { base: string; rt: string }[] = [
	{ base: 'notz', rt: 'rtnotz' },
	{ base: 'dwl', rt: 'rtdwl' },
	{ base: 'ptc', rt: 'rtptc' },
	{ base: 'tfa', rt: 'rttfa' },
	{ base: 'tcu', rt: 'rttcu' }
];

export function familyOf(log: CampaignLog): string {
	return log.db.code;
}

/** The original campaign a Return-to box merges into; a non-Return-to campaign is its own base. */
export function baseFamilyOf(log: CampaignLog): string {
	return RT_PAIRS.find((p) => p.rt === log.db.code)?.base ?? log.db.code;
}

export function baseFamilyOfCode(code: string): string {
	const log = getCampaignLog(code);
	return log ? baseFamilyOf(log) : code;
}

export function isReturnToCode(code: string): boolean {
	const log = getCampaignLog(code);
	return log ? baseFamilyOf(log) !== log.db.code : false;
}

export function returnToCodeFor(baseFamily: string): string | null {
	return RT_PAIRS.find((p) => p.base === baseFamily)?.rt ?? null;
}

export const RETURN_TO_NAME = 'Return to ';
const originalIdsByCode = new Map<string, ReadonlyMap<string, string>>();

/** A Return-to box's scenario ids that replay one of its original's, each with that original id:
 *  the same id, `return_to_<id>`, or the scenario a "Return to X" name pairs with (Dunwich's
 *  `return_to_essex_county_express` → `the_essex_county_express`). campaign-data's apply step pairs
 *  them the same way to give the box its original's verdicts. Empty for any other campaign. */
function originalScenarioIds(code: string): ReadonlyMap<string, string> {
	const cached = originalIdsByCode.get(code);
	if (cached) return cached;
	const out = new Map<string, string>();
	const base = RT_PAIRS.find((p) => p.rt === code)?.base;
	const rtLog = getCampaignLog(code);
	const baseLog = base ? getCampaignLog(base) : undefined;
	if (rtLog && baseLog) {
		const baseIds = new Set((baseLog.db.scenarioMeta ?? []).map((m) => m.id));
		const names = rtLog.en.scenarioNames ?? {};
		const originalOf = (id: string): string | null => {
			if (baseIds.has(id)) return id;
			const stripped = id.replace(/^return_to_/, '');
			if (baseIds.has(stripped)) return stripped;
			const name = names[id];
			if (!name?.startsWith(RETURN_TO_NAME)) return null;
			const want = name.slice(RETURN_TO_NAME.length);
			const named = Object.keys(names).find((x) => x !== id && names[x] === want);
			return named ? originalOf(named) : null;
		};
		for (const m of rtLog.db.scenarioMeta ?? []) {
			const original = originalOf(m.id);
			if (original && original !== m.id) out.set(m.id, original);
		}
	}
	originalIdsByCode.set(code, out);
	return out;
}

/** The original scenario a scenario of `code` replays; the id itself when it replays none. */
export function originalScenarioOf(code: string, scenario: string): string {
	return originalScenarioIds(code).get(scenario) ?? scenario;
}

/** An Extra map keyed by scenario (`scoped`: by `"scenario.<id>"`) re-keyed by the original
 *  scenarios `code` replays. A value recorded under both ids keeps the Return-to one. */
export function byOriginalScenario<V>(
	code: string,
	map: Readonly<Record<string, V>> | undefined,
	scoped = false
): Record<string, V> | undefined {
	const ids = originalScenarioIds(code);
	if (!map || !ids.size) return map as Record<string, V> | undefined;
	const rekey = (key: string) => {
		const dot = scoped ? key.indexOf('.') : -1;
		const scenario = dot < 0 ? key : key.slice(0, dot);
		const original = ids.get(scenario);
		return original === undefined ? null : original + (dot < 0 ? '' : key.slice(dot));
	};
	const out: Record<string, V> = {};
	const replayed: [string, V][] = [];
	for (const [key, value] of Object.entries(map)) {
		const original = rekey(key);
		if (original === null) out[key] = value;
		else replayed.push([original, value]);
	}
	for (const [key, value] of replayed) out[key] = value;
	return out;
}

const foldedRecords = new WeakMap<CampaignRecord, CampaignRecord>();

/** A Return-to play as its original campaign counts it: the Extra inputs and the log's resolutions
 *  keyed by the original's scenario ids. Any other play is returned as it is. */
export function foldIntoOriginal(rec: CampaignRecord): CampaignRecord {
	const ids = originalScenarioIds(rec.campaignCode);
	if (!ids.size) return rec;
	let folded = foldedRecords.get(rec);
	if (!folded) {
		const code = rec.campaignCode;
		const id = (scenario: string) => ids.get(scenario) ?? scenario;
		folded = {
			...rec,
			scenarioXp: byOriginalScenario(code, rec.scenarioXp),
			scenarioResolutions: byOriginalScenario(code, rec.scenarioResolutions),
			logResolutions: byOriginalScenario(code, rec.logResolutions),
			scenarioChoices: byOriginalScenario(code, rec.scenarioChoices, true),
			scenarioTiers: byOriginalScenario(code, rec.scenarioTiers, true),
			scenarioSkipped: rec.scenarioSkipped?.map(id),
			route: rec.route?.map(id)
		};
		foldedRecords.set(rec, folded);
	}
	return folded;
}

/** A family's plays. With `mergeReturnTo`, a base family also takes its Return-to box's plays,
 *  folded into it ({@link foldIntoOriginal}). */
export function filterFamilyRecords(
	records: CampaignRecord[],
	family: string,
	mergeReturnTo = true
): CampaignRecord[] {
	return records
		.filter((r) => {
			const log = getCampaignLog(r.campaignCode);
			if (!log) return false;
			return mergeReturnTo ? baseFamilyOf(log) === family : familyOf(log) === family;
		})
		.map((r) => (mergeReturnTo ? foldIntoOriginal(r) : r));
}

/** Every family a play counts toward: its own, plus its base family when merging a Return-to box. */
export function contributingFamilies(log: CampaignLog, mergeReturnTo: boolean): string[] {
	const own = familyOf(log);
	if (!mergeReturnTo) return [own];
	const base = baseFamilyOf(log);
	return base === own ? [own] : [own, base];
}

export interface FamilyRecords {
	/** The family's own campaign log. */
	log: CampaignLog;
	recs: CampaignRecord[];
	/** Campaign-data codes of the family and of every log its records came from (a merged base
	 *  family also lists its Return-to box). */
	codes: Set<string>;
}

/**
 * Records grouped by every family they count toward (`contributingFamilies`): with
 * `mergeReturnTo`, a Return-to play lands in its own family and, folded into it
 * ({@link foldIntoOriginal}), in its base family. Families keep first-seen order and records keep
 * input order; records of unknown campaigns are dropped.
 */
export function recordsByFamily(
	records: readonly CampaignRecord[],
	mergeReturnTo: boolean
): Map<string, FamilyRecords> {
	const out = new Map<string, FamilyRecords>();
	for (const rec of records) {
		const log = getCampaignLog(rec.campaignCode);
		if (!log) continue;
		for (const family of contributingFamilies(log, mergeReturnTo)) {
			let group = out.get(family);
			if (!group) {
				group = { log: getCampaignLog(family) ?? log, recs: [], codes: new Set([family]) };
				out.set(family, group);
			}
			group.recs.push(family === log.db.code ? rec : foldIntoOriginal(rec));
			group.codes.add(log.db.code);
		}
	}
	return out;
}

type ScenarioMeta = NonNullable<CampaignLog['db']['scenarioMeta']>[number];

/** A family's scenarioMeta. When merging, each Return-to scenario folds into the original it
 *  replays, adding the resolutions (and their verdicts) only the Return-to version has; a scenario
 *  only the box has follows. */
export function familyScenarioMeta(family: string, mergeReturnTo: boolean): ScenarioMeta[] {
	const meta = [...(getCampaignLog(family)?.db.scenarioMeta ?? [])];
	const rtCode = mergeReturnTo ? returnToCodeFor(family) : null;
	const rtLog = rtCode ? getCampaignLog(rtCode) : null;
	if (!rtCode || !rtLog) return meta;
	const index = new Map(meta.map((m, i) => [m.id, i]));
	for (const m of rtLog.db.scenarioMeta ?? []) {
		const id = originalScenarioOf(rtCode, m.id);
		const at = index.get(id);
		if (at === undefined) {
			index.set(m.id, meta.length);
			meta.push(m);
			continue;
		}
		const original = meta[at];
		const added = (m.resolutions ?? []).filter((r) => !original.resolutions?.includes(r));
		if (!added.length) continue;
		meta[at] = {
			...original,
			resolutions: [...(original.resolutions ?? []), ...added],
			resolutionOutcomes: { ...m.resolutionOutcomes, ...original.resolutionOutcomes }
		};
	}
	return meta;
}

/** A family's scenario names merged with its Return-to box's (base names win on shared ids). */
export function familyScenarioNames(
	family: string,
	mergeReturnTo: boolean
): Record<string, string> {
	const base = getCampaignLog(family)?.en.scenarioNames ?? {};
	const rtCode = mergeReturnTo ? returnToCodeFor(family) : null;
	const rtLog = rtCode ? getCampaignLog(rtCode) : null;
	return rtLog ? { ...(rtLog.en.scenarioNames ?? {}), ...base } : { ...base };
}

/** The family an official achievement is attributed to. Return-to definitions declare the base
 *  family, but an RT play's achievements belong to the RT family; other logs honor `def.family`. */
export function achievementFamilyOf(log: CampaignLog, defFamily: string | undefined): string {
	return log.db.originalId ? log.db.code : (defFamily ?? log.db.code);
}
