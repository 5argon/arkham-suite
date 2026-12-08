/** Which shared widgets a standalone page can hold, and its default rows built from them. */
import { getCampaignLog } from '@5argon/arkham-campaign-data';
import { rewardFor } from '../../../rewards/reward-defs';
import { STANDALONE_RULES } from '../../../standalones/rules-registry';
import { CHALLENGES } from '../../../standalones/side/challenges';
import type { ProfileRow } from '../../profile-settings';
import { full, split } from '../../widget-def';
import { splitStandalonePage } from '../../../standalones/define';

/** A standalone page key's catalogue and scenario, when campaign-data knows both. Only a Scenario
 *  Pack has a page of its Standalone Mode plays alone. */
export function parseStandaloneKey(
	pageKey: string
): { catalogue: string; scenario: string; modeOnly: boolean } | null {
	const { key, modeOnly } = splitStandalonePage(pageKey);
	const dot = key.indexOf('.');
	if (dot < 1) return null;
	const catalogue = key.slice(0, dot);
	const scenario = key.slice(dot + 1);
	const known = getCampaignLog(catalogue)?.db.scenarioMeta?.some((m) => m.id === scenario);
	return known && (!modeOnly || catalogue === 'side') ? { catalogue, scenario, modeOnly } : null;
}

export function challengeFor(key: string) {
	const parsed = parseStandaloneKey(key);
	return parsed?.catalogue === 'side'
		? (CHALLENGES.find((c) => c.scenario === parsed.scenario) ?? null)
		: null;
}

/** Whether a shared standalone widget has anything to show on this page. */
export function standaloneWidgetFits(id: string, pageKey: string): boolean {
	const key = splitStandalonePage(pageKey).key;
	switch (id) {
		// Every play of the page of Standalone Mode plays alone is one.
		case 'standaloneSources':
			return !splitStandalonePage(pageKey).modeOnly;
		case 'standaloneReward': {
			const parsed = parseStandaloneKey(key);
			const code = parsed && getCampaignLog(parsed.catalogue)?.db.code;
			return !!parsed && !!code && rewardFor(code, parsed.scenario) != null;
		}
		case 'standaloneEndings':
			return !!STANDALONE_RULES[key]?.endings?.length;
		case 'standaloneCards':
			return !!STANDALONE_RULES[key]?.cards?.length;
		case 'challengeAdvanced':
			return challengeFor(key) != null;
		case 'challengeScore':
			return !!challengeFor(key)?.score;
		default:
			return true;
	}
}

/** What a play can win, on a row of its own under the overview: a Chapter 1 scenario's cards (a
 *  challenge's advanced ones), a Chapter 2 one's reward card. */
const PRIZES = ['standaloneCards', 'challengeAdvanced', 'standaloneReward'];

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
		'standaloneSources',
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

/** A page's default rows without some widgets; a split row that loses one half becomes full. */
export function withoutWidgets(rows: ProfileRow[], ids: readonly string[]): ProfileRow[] {
	const kept = (id: string | undefined) => id !== undefined && !ids.includes(id);
	return rows.flatMap((row): ProfileRow[] => {
		if (row.kind === 'full') return row.slot && !kept(row.slot.id) ? [] : [row];
		const left = row.left && kept(row.left.id) ? row.left : null;
		const right = row.right && kept(row.right.id) ? row.right : null;
		if (left && right) return [row];
		const one = left ?? right;
		return one ? [{ kind: 'full', slot: one }] : [];
	});
}
