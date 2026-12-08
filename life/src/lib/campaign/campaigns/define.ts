import { getCampaignLog, type CampaignLog } from '@5argon/arkham-campaign-data';
import type { CampaignRecord } from '../records/campaign-record';
import { filterFamilyRecords } from '../records/campaign-family';
import {
	endingKinds,
	playEnding,
	type EndingKind,
	type PlayEnding
} from '../outcomes/clear-status';
import { noteKey } from '../records/log-keys';
import { readPlay, tallyPlays, type Play } from '../records/play';
import type { Tally } from '../utils/tally';

export interface BuildOptions {
	/** Fold the family's Return-to box into it (the `combineReturnTo` setting). */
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
	/** The ending's log key. */
	ending: string;
	kind: EndingKind;
	/** The finale resolutions that are this ending. */
	resolutions: string[];
	tally: Tally;
	/** Known only from an Extra input, so hidden in Log-only mode. */
	nonLog?: boolean;
}

/** A finale ending as a builder declares it: the ending a play counts under ({@link playEnding}),
 *  which also gives its kind, and the finale resolutions that are it. */
export interface FinaleEndingRule {
	id: string;
	/** A Campaign Note id (`campaign_notes.` is implied) or a synthetic ending key. */
	ending: string;
	resolutions: string[];
	/** Counts only the plays that also pass this, e.g. ended in this finale rather than earlier. */
	only?: (p: Play) => boolean;
	nonLog?: boolean;
}

/** The one ending the play counts under, read from the log of the box it was played with. */
export function endingOf(p: Play): PlayEnding | null {
	const own = getCampaignLog(p.rec.campaignCode);
	return own ? playEnding(own, p.rec.recorded, p.rec) : null;
}

const endingKeyOf = (ending: string, kinds: ReadonlyMap<string, EndingKind>): string =>
	kinds.has(ending) ? ending : noteKey(ending);

/** Each ending's plays, in the order the rules list them. A rule naming no ending of `log` throws. */
export function tallyFinaleEndings(
	plays: readonly Play[],
	log: CampaignLog,
	rules: readonly FinaleEndingRule[]
): FinaleEnding[] {
	const kinds = endingKinds(log);
	const ended = new Map(plays.map((p) => [p, endingOf(p)?.key]));
	return rules.map(({ id, ending, resolutions, only, nonLog }) => {
		const key = endingKeyOf(ending, kinds);
		const kind = kinds.get(key);
		if (!kind) throw new Error(`${log.db.code} has no ending ${ending}`);
		return {
			id,
			ending: key,
			kind,
			resolutions,
			tally: tallyPlays(plays, (p) => ended.get(p) === key && (only?.(p) ?? true)),
			...(nonLog ? { nonLog } : {})
		};
	});
}
