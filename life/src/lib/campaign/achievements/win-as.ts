import * as m from '$lib/paraglide/messages.js';
import {
	isCleared,
	traceInference,
	type AchievementDef,
	type AchievementTrace,
	type CampaignLog,
	type RecordedCampaignState
} from '@5argon/arkham-campaign-data';
import { cardByCode } from '$lib/card-data';

/** Achievements for winning the campaign with one investigator among the play's (`lifeInfer`), by
 *  that investigator's canonical code: FHV's Captivating Scream is Patrice Hathaway. */
const WIN_AS: Record<string, string> = { captivating_scream: '06005' };

/** The investigator a win-as achievement asks for, by canonical code; undefined for any other. */
export const winAsInvestigator = (def: AchievementDef): string | undefined =>
	def.lifeInfer ? WIN_AS[def.id] : undefined;

/** Whether a play earned a win-as achievement: won, with that investigator among its
 *  `investigators` (canonical codes). False for any other achievement. */
export function wonAs(
	def: AchievementDef,
	log: CampaignLog,
	recorded: RecordedCampaignState,
	investigators: readonly string[] | undefined
): boolean {
	const code = winAsInvestigator(def);
	if (!code || !investigators?.includes(code)) return false;
	return (recorded.won ?? isCleared(log, recorded)) === true;
}

/** The two conditions of a win-as achievement, each marked for the play; undefined for any other. */
export function winAsTrace(
	def: AchievementDef,
	log: CampaignLog,
	recorded: RecordedCampaignState,
	investigators: readonly string[]
): AchievementTrace | undefined {
	const code = winAsInvestigator(def);
	if (!code) return undefined;
	const won = traceInference({ type: 'won' }, log, { state: recorded });
	const played = {
		kind: 'leaf' as const,
		text: m.archive_ach_cond_investigator({ name: cardByCode(code)?.name ?? code }),
		result: !investigators.length
			? ('unknown' as const)
			: investigators.includes(code)
				? ('met' as const)
				: ('unmet' as const)
	};
	const results = [won.result, played.result];
	return {
		earnedWhen: {
			kind: 'all',
			result: results.includes('unmet')
				? 'unmet'
				: results.every((r) => r === 'met')
					? 'met'
					: 'unknown',
			children: [won, played]
		}
	};
}
