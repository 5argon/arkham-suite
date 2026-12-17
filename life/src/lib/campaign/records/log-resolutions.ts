/**
 * Resolutions read from the campaign log alone: the notes each resolution writes tell which one a
 * play reached ({@link resolutionsFromLog}). The Extra tab's resolution wins; the log's fills only
 * where the Extra tab has none, and is all Log-only mode counts.
 */
import { resolutionsFromLog, type CampaignLog } from '@5argon/arkham-campaign-data';
import type { CampaignRecord } from './campaign-record';
import { LOG_TAB_CHOICES } from './extra-fields';
import { applyTskTierResolutionInference } from '../campaigns/tsk/rules';
import type { ResolutionVerdict } from '../utils/scenario-meta';

/** Each scenario whose notes show it was played → the first-choice resolutions they allow. */
export function logResolutionsOf(
	log: CampaignLog,
	recordedLogs: ReadonlySet<string> | undefined
): Record<string, string[]> {
	const out: Record<string, string[]> = {};
	if (!recordedLogs?.size) return out;
	for (const sm of log.db.scenarioMeta ?? []) {
		const read = resolutionsFromLog(log, sm.id, recordedLogs);
		if (read?.played) out[sm.id] = read.candidates;
	}
	return out;
}

/** The scenarios whose resolution the log names: one candidate left. */
export function namedByLog(
	logResolutions: Readonly<Record<string, readonly string[]>> | undefined
): Record<string, string> {
	const out: Record<string, string> = {};
	for (const [scenario, candidates] of Object.entries(logResolutions ?? {}))
		if (candidates.length === 1) out[scenario] = candidates[0];
	return out;
}

/** A play's result in a scenario it has no resolution for, when the log narrows it to resolutions
 *  that all win or all lose; null otherwise. */
export function narrowedVerdict(
	rec: CampaignRecord,
	scenario: string,
	verdicts: Readonly<Record<string, ResolutionVerdict>>
): 'win' | 'loss' | null {
	if (rec.scenarioResolutions?.[scenario]) return null;
	const candidates = rec.logResolutions?.[scenario];
	if (!candidates?.length) return null;
	const first = verdicts[candidates[0]];
	if (first !== 'win' && first !== 'loss') return null;
	return candidates.every((r) => verdicts[r] === first) ? first : null;
}

const logOnlyRecords = new WeakMap<CampaignRecord, CampaignRecord>();

/** The answers of the choices the Log tab asks; undefined when there are none. */
function logTabChoices(
	choices: Record<string, string> | undefined
): Record<string, string> | undefined {
	const kept = Object.entries(choices ?? {}).filter(([k]) => LOG_TAB_CHOICES.has(k));
	return kept.length ? Object.fromEntries(kept) : undefined;
}

/** A play as Log-only mode counts it: no Extra input but the Log tab's own questions, resolutions
 *  only where the log names them, and the TSK tiers those resolutions imply. Its side stories still
 *  count as played, without their resolution, victory display or choices. */
export function logOnlyRecord(rec: CampaignRecord): CampaignRecord {
	let out = logOnlyRecords.get(rec);
	if (!out) {
		const { resolutions, tiers } = applyTskTierResolutionInference(
			namedByLog(rec.logResolutions),
			{}
		);
		out = {
			...rec,
			scenarioXp: undefined,
			// The Log tab's own questions (TDC's tasks) are log data.
			scenarioChoices: logTabChoices(rec.scenarioChoices),
			scenarioResolutions: resolutions,
			scenarioSkipped: undefined,
			scenarioTiers: tiers,
			standalones: rec.standalones?.map(({ standalone }) => ({ standalone }))
		};
		logOnlyRecords.set(rec, out);
	}
	return out;
}
