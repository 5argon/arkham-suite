import { describe, expect, it } from 'vitest';
import { getCampaignLog, outcomeSignals } from '@5argon/arkham-campaign-data';

import { createCampaign, setRecordLogs } from './document';
import { recordClearState } from './record-clear-state';
import { databaseWithPlayer } from './test-database';

describe('recordClearState', () => {
	it('has no outcome for an unknown campaign or an empty log', () => {
		const doc = databaseWithPlayer({ name: 'Keeper' });
		const unknown = createCampaign(doc, { campaignCode: 'x', title: 'X' });
		const empty = createCampaign(doc, { campaignCode: 'notz', title: 'N' });
		expect(recordClearState(unknown)).toEqual({ state: null, ending: null, reachedBestWin: false });
		expect(recordClearState(empty)).toEqual({ state: null, ending: null, reachedBestWin: false });
	});

	it('reads a recorded loss ending as attempted', () => {
		const loss = outcomeSignals(getCampaignLog('notz')!).loss[0];
		const doc = databaseWithPlayer({ name: 'Keeper' });
		const c = createCampaign(doc, { campaignCode: 'notz', title: 'N' });
		setRecordLogs(doc, c.id, [{ key: loss, section: loss.slice(0, loss.indexOf('.')), args: [] }]);
		expect(recordClearState(c).state).toBe('attempted');
		expect(recordClearState(c).ending?.kind).toBe('loss');
	});
});
