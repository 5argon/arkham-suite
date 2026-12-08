/**
 * Each ending of a campaign numbered 1, 2, 3… in book order (the order its log lists the entries),
 * for showing endings without saying which is better: the profile's look when it hides campaign
 * outcomes. A Return-to box continues its original's numbers, so an ending keeps one number on
 * every page whether Return-to plays are combined or not.
 */
import { getCampaignLog, type CampaignLog } from '@5argon/arkham-campaign-data';
import { RT_PAIRS } from '../records/campaign-family';
import { endingKinds } from './clear-status';

const numbersByFamily = new Map<string, ReadonlyMap<string, number>>();

/** Book order of one log's endings; endings that are no log entry (worked out from the Extra tab)
 *  come last. */
function inBookOrder(log: CampaignLog): string[] {
	const position = new Map(log.db.entries.map((e, i) => [`${e.section}.${e.id}`, i]));
	return [...endingKinds(log).keys()].sort(
		(a, b) =>
			(position.get(a) ?? Number.MAX_SAFE_INTEGER) - (position.get(b) ?? Number.MAX_SAFE_INTEGER)
	);
}

/** The ending numbers of the family `campaignCode` belongs to: the original's, then its Return-to
 *  box's own. */
export function endingNumbers(campaignCode: string): ReadonlyMap<string, number> {
	const code = getCampaignLog(campaignCode)?.db.code ?? campaignCode;
	const pair = RT_PAIRS.find((p) => p.rt === code || p.base === code);
	const codes = pair ? [pair.base, pair.rt] : [code];
	const cacheKey = codes.join('+');
	let numbers = numbersByFamily.get(cacheKey);
	if (!numbers) {
		const map = new Map<string, number>();
		for (const c of codes) {
			const log = getCampaignLog(c);
			if (!log) continue;
			for (const key of inBookOrder(log)) if (!map.has(key)) map.set(key, map.size + 1);
		}
		numbers = map;
		numbersByFamily.set(cacheKey, numbers);
	}
	return numbers;
}

/** An ending's number in its campaign; null for a key that is no ending of it. */
export const endingNumber = (campaignCode: string, key: string): number | null =>
	endingNumbers(campaignCode).get(key) ?? null;
