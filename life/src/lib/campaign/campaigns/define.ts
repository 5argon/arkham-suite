import { getCampaignLog, type CampaignLog } from '@5argon/arkham-campaign-data';
import type { CampaignRecord } from '../records/campaign-record';
import { filterFamilyRecords } from '../records/campaign-family';
import type { EndingKind } from '../outcomes/clear-status';
import { readPlay, tallyPlays, type Play } from '../records/play';
import type { Tally } from '../utils/tally';

export interface BuildOptions {
	/** Fold the family's Return-to box into it (the `mergeReturnToStats` setting). */
	mergeReturnTo?: boolean;
}

/** The fields every per-campaign blob carries. */
export interface CampaignBlobBase {
	family: string;
	plays: number;
}

export type CampaignBuilder<T extends CampaignBlobBase> = (
	records: CampaignRecord[],
	opts?: BuildOptions
) => T | null;

/** A per-campaign aggregate over the family's plays; null when the subject has none. */
export function defineCampaignBuilder<T extends CampaignBlobBase>(
	family: string,
	build: (plays: Play[], log: CampaignLog) => Omit<T, keyof CampaignBlobBase>
): CampaignBuilder<T> {
	return (records, { mergeReturnTo = true } = {}) => {
		const log = getCampaignLog(family);
		if (!log) return null;
		const recs = filterFamilyRecords(records, family, mergeReturnTo);
		if (!recs.length) return null;
		return { family, plays: recs.length, ...build(recs.map(readPlay), log) } as T;
	};
}

/** One ending of a campaign's finale and the plays that reached it. */
export interface FinaleEnding {
	id: string;
	kind: EndingKind;
	/** The finale resolutions that are this ending. */
	resolutions: string[];
	tally: Tally;
	/** Known only from an Extra input, so hidden in Log-only mode. */
	nonLog?: boolean;
}

/** A finale ending as a builder declares it: reached by the Campaign Note that records it, or by a
 *  rule of its own. */
export interface FinaleEndingRule {
	id: string;
	kind: EndingKind;
	resolutions: string[];
	note?: string;
	when?: (p: Play) => boolean;
	nonLog?: boolean;
}

/** Each ending's plays, in the order the rules list them. */
export function tallyFinaleEndings(
	plays: readonly Play[],
	rules: readonly FinaleEndingRule[]
): FinaleEnding[] {
	return rules.map(({ id, kind, resolutions, note, when, nonLog }) => ({
		id,
		kind,
		resolutions,
		tally: tallyPlays(plays, (p) => (note ? p.has(note) : false) || !!when?.(p)),
		...(nonLog ? { nonLog } : {})
	}));
}
