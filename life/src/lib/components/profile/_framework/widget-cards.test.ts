import { describe, expect, it } from 'vitest';
import { cardByCode } from '$lib/card-data';
import { WIDGET_CATALOGUE } from '$lib/campaign/profile/profile-widgets';
import { WIDGET_RENDERERS } from './widget-renderers';

/**
 * Every card list a widget can show, as reviewed on arkham.life, so a change to the tags or a filter
 * shows here as cards moving in or out instead of only on the site. The lists are each investigator's,
 * whatever the profile owns. After looking over a diff that is meant, keep it with
 * `yarn widget-cards:accept`.
 */
describe('widget cards', () => {
	it('are what was reviewed', async () => {
		const sections: string[] = [];
		for (const def of WIDGET_CATALOGUE) {
			const cards = WIDGET_RENDERERS[def.id]?.cards;
			if (!cards) continue;
			for (const investigator of def.investigators ?? [null]) {
				const codes = [...cards(investigator)].sort();
				const heading = investigator
					? `${def.id} · ${investigator} ${cardByCode(investigator)?.name ?? ''}`
					: def.id;
				sections.push(
					[
						`## ${heading} (${codes.length})`,
						...codes.map((code) => `${code} ${cardByCode(code)?.name ?? '?'}`)
					].join('\n')
				);
			}
		}
		expect(sections.length).toBeGreaterThan(50);
		await expect(`${sections.join('\n\n')}\n`).toMatchFileSnapshot(
			'./__snapshots__/widget-cards.txt'
		);
	});
});
