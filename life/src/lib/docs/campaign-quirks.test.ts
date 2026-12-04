import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { availableCampaignLogCodes, getCampaignLog } from '@5argon/arkham-campaign-data';
import { ENDING_PRECEDENCE, endingKinds } from '$lib/campaign/outcomes/clear-status';
import { RT_PAIRS } from '$lib/campaign/records/campaign-family';

/** The Campaign Quirks guide (/guides#campaign-quirks): one `## <campaign name>` section per campaign
 *  whose log can't settle everything on its own. Return-to boxes are covered by their original's
 *  section. */
const guide = readFileSync(new URL('./guide/campaign-quirks/en.md', import.meta.url), 'utf8');
const sections = new Set([...guide.matchAll(/^## (.+)$/gm)].map((h) => h[1].trim()));

const returnTo = new Set(RT_PAIRS.map((p) => p.rt));
const campaigns = availableCampaignLogCodes().filter(
	(code) => code !== 'side' && !returnTo.has(code)
);

/** Why a campaign must have a section: it asks Extra questions, orders endings a finale records
 *  together, or has an ending only an Extra answer can reach. */
function quirks(code: string): string[] {
	const log = getCampaignLog(code)!;
	const why: string[] = [];
	if (log.db.scenarioMeta?.some((m) => m.choices?.length)) why.push('Extra questions');
	if (ENDING_PRECEDENCE[code]) why.push('ending order');
	// A synthetic ending key has no section prefix, unlike a log entry's `section.id`.
	if ([...endingKinds(log).keys()].some((k) => !k.includes('.'))) why.push('an Extra-only ending');
	return why;
}

describe('Campaign Quirks guide', () => {
	it.each(campaigns.filter((code) => quirks(code).length))(
		'%s has a section explaining its quirks',
		(code) => {
			const name = getCampaignLog(code)!.db.name;
			expect(sections, `${name}: ${quirks(code).join(', ')}`).toContain(name);
		}
	);

	it('names only campaigns that exist', () => {
		const names = new Set(campaigns.map((code) => getCampaignLog(code)!.db.name));
		for (const section of sections)
			if (section !== 'Every campaign') expect(names).toContain(section);
	});
});
