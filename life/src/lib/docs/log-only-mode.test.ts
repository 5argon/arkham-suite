import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { availableCampaignLogCodes, getCampaignLog } from '@5argon/arkham-campaign-data';
import { RT_PAIRS } from '$lib/campaign/records/campaign-family';
import { logOnlyRows, logOnlyTable } from './log-only-mode';

/** The Log-only Mode guide (/guides/log-only-mode): one `## <campaign name>` section per campaign,
 *  each with the table of what its log tells. Return-to boxes are covered by their original's. */
const guide = readFileSync(new URL('./guide/log-only-mode/en.md', import.meta.url), 'utf8');

/** Section heading → its table rows, cells trimmed (prettier pads them). */
const tables = new Map<string, string[][]>();
for (const block of guide.split(/^## /m).slice(1)) {
	const [heading, ...lines] = block.split('\n');
	const rows = lines
		.filter((l) => l.startsWith('|') && !/^\|\s*-/.test(l))
		.slice(1)
		.map((l) =>
			l
				.split('|')
				.slice(1, -1)
				.map((c) => c.trim())
		);
	tables.set(heading.trim(), rows);
}

const returnTo = new Set(RT_PAIRS.map((p) => p.rt));
const campaigns = availableCampaignLogCodes().filter(
	(code) => code !== 'side' && !returnTo.has(code)
);

describe('Log-only Mode guide', () => {
	it.each(campaigns)('%s has a section whose table matches campaign-data', (code) => {
		const name = getCampaignLog(code)!.db.name;
		expect([...tables.keys()], name).toContain(name);
		const expected = logOnlyRows(code).map((r) => [r.scenario, r.names, r.result]);
		// On a mismatch, paste the table printed here into the guide.
		expect(tables.get(name), `${name}:\n\n${logOnlyTable(code)}\n`).toEqual(expected);
	});

	it('names only campaigns that exist', () => {
		const names = new Set(campaigns.map((code) => getCampaignLog(code)!.db.name));
		for (const section of tables.keys())
			if (section !== 'Every campaign') expect(names).toContain(section);
	});
});
