import { describe, expect, it } from 'vitest';
import { getCampaignLog } from '@5argon/arkham-campaign-data';
import { GROUPED_CAMPAIGNS } from '../utils/campaign-group';
import { endingEntries, endingOfEntries, endingOptions } from './ending-only';

describe('Ending only', () => {
	it('every ending of every campaign reads back as itself from the entries it writes', () => {
		let checked = 0;
		for (const code of GROUPED_CAMPAIGNS) {
			const log = getCampaignLog(code);
			if (!log) continue;
			for (const option of endingOptions(log)) {
				expect(endingOfEntries(log, endingEntries(log, option.key)), `${code} ${option.key}`).toBe(
					option.key
				);
				expect(option.text, `${code} ${option.key}`).not.toBe('');
				checked++;
			}
		}
		expect(checked).toBeGreaterThan(20);
	});

	it('lists wins before losses', () => {
		const log = getCampaignLog('notz')!;
		const kinds = endingOptions(log).map((o) => o.kind);
		expect(kinds.indexOf('loss')).toBeGreaterThan(kinds.lastIndexOf('win'));
		expect(endingOfEntries(log, [])).toBeNull();
	});
});
