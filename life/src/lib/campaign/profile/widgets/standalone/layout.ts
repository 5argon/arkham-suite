/** Which shared widgets a standalone page can hold, and its default rows built from them. */
import { getCampaignLog } from '@5argon/arkham-campaign-data';
import { rewardFor } from '../../../rewards/reward-defs';
import { STANDALONE_RULES } from '../../../standalones/rules-registry';
import { CHALLENGES } from '../../../standalones/side/challenges';
import { playableAsSideStory } from '../../../standalones/standalone-difficulties';
import type { ProfileRow } from '../../profile-settings';
import { full, split } from '../../widget-def';

/** A standalone page key's catalogue and scenario, when campaign-data knows both. */
export function parseStandaloneKey(key: string): { catalogue: string; scenario: string } | null {
	const dot = key.indexOf('.');
	if (dot < 1) return null;
	const catalogue = key.slice(0, dot);
	const scenario = key.slice(dot + 1);
	const known = getCampaignLog(catalogue)?.db.scenarioMeta?.some((m) => m.id === scenario);
	return known ? { catalogue, scenario } : null;
}

export function challengeFor(key: string) {
	const parsed = parseStandaloneKey(key);
	return parsed?.catalogue === 'side'
		? (CHALLENGES.find((c) => c.scenario === parsed.scenario) ?? null)
		: null;
}

/** Whether a shared standalone widget has anything to show on this page. */
export function standaloneWidgetFits(id: string, key: string): boolean {
	switch (id) {
		case 'standaloneReward': {
			const parsed = parseStandaloneKey(key);
			const code = parsed && getCampaignLog(parsed.catalogue)?.db.code;
			return !!parsed && !!code && rewardFor(code, parsed.scenario) != null;
		}
		case 'standaloneEndings':
			return !!STANDALONE_RULES[key]?.endings?.length;
		case 'standaloneCards':
			return !!STANDALONE_RULES[key]?.cards?.length;
		case 'challengeScore':
			return !!challengeFor(key)?.score;
		// Standalone Mode against side-story plays, so only where it can be a side-story.
		case 'standaloneSources': {
			const parsed = parseStandaloneKey(key);
			return !!parsed && playableAsSideStory(parsed.catalogue, parsed.scenario);
		}
		default:
			return true;
	}
}

/** What a play can win, on a row of its own under the overview: a Chapter 1 scenario's cards, a
 *  Chapter 2 one's reward card. A challenge's advanced cards are told with its endings. */
const PRIZES = ['standaloneCards', 'standaloneReward'];

/** Half-width widgets two to a row; an odd one out gets the row to itself. */
function pairRows(ids: string[]): ProfileRow[] {
	const rows: ProfileRow[] = [];
	for (let i = 0; i < ids.length; i += 2)
		rows.push(i + 1 < ids.length ? split(ids[i], ids[i + 1]) : full(ids[i]));
	return rows;
}

/** A standalone page's default rows: its full-width widgets, the overview beside the endings, what a
 *  play can win across the page, then the shared and its own half-width ones in pairs, then every
 *  play. */
export function standaloneLayout(
	key: string,
	own: { lead?: string[]; halves?: string[] } = {}
): ProfileRow[] {
	const fits = (id: string) => standaloneWidgetFits(id, key);
	const head = ['standaloneOverview', 'standaloneEndings'].filter(fits);
	const halves = [
		...['challengeScore'].filter(fits),
		...(own.halves ?? []),
		...['standaloneSources'].filter(fits),
		'standaloneDeckXp'
	];
	return [
		...(own.lead ?? []).map(full),
		...pairRows(head),
		...PRIZES.filter(fits).map(full),
		...pairRows(halves),
		full('standalonePlays')
	];
}
