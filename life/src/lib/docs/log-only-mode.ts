/**
 * The Log-only Mode guide's per-campaign tables (/guides/log-only-mode), worked out from
 * campaign-data: what the campaign log alone tells about each scenario's resolutions. The guide is
 * checked against these rows, so it can't drift from the data.
 */
import { getCampaignLog, scenarioLogReach } from '@5argon/arkham-campaign-data';

export interface LogOnlyRow {
	scenario: string;
	/** The resolutions the log names. */
	names: string;
	/** Whether it tells succeed from failed. */
	result: string;
}

const resolutionLabel = (id: string): string =>
	id === 'no_resolution'
		? 'no resolution'
		: id.startsWith('no_resolution_')
			? `no resolution (${id.slice('no_resolution_'.length).replace(/_/g, ' ')})`
			: id.replace(/_/g, ' ');

const joined = (xs: string[]): string =>
	xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`;

const capitalized = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** One row per story scenario with two or more resolutions, in book order; a name played more than
 *  once (Fatal Mirage) is listed once. */
export function logOnlyRows(code: string): LogOnlyRow[] {
	const log = getCampaignLog(code);
	if (!log) return [];
	const names = log.en.scenarioNames ?? {};
	const rows: LogOnlyRow[] = [];
	const seen = new Set<string>();
	for (const sm of log.db.scenarioMeta ?? []) {
		if (sm.type !== 'story') continue;
		const reach = scenarioLogReach(log, sm.id);
		if (!reach) continue;
		const scenario = names[sm.id] ?? sm.id;
		if (seen.has(scenario)) continue;
		seen.add(scenario);
		const all = sm.resolutions ?? [];
		rows.push({
			scenario,
			names:
				reach.named.length === all.length
					? 'All'
					: reach.named.length
						? capitalized(joined(reach.named.map(resolutionLabel)))
						: 'None',
			result:
				reach.results.length === all.length ? 'Always' : reach.results.length ? 'Sometimes' : '—'
		});
	}
	return rows;
}

/** The table as the guide writes it. */
export function logOnlyTable(code: string): string {
	return [
		'| Scenario | Resolutions it names | Succeed or failed |',
		'| --- | --- | --- |',
		...logOnlyRows(code).map((r) => `| ${r.scenario} | ${r.names} | ${r.result} |`)
	].join('\n');
}
