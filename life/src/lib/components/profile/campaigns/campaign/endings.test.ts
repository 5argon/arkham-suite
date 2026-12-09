import { describe, expect, it } from 'vitest';
import { getCampaignLog } from '@5argon/arkham-campaign-data';
import { endingKinds } from '$lib/campaign/outcomes/clear-status';
import { endingLabel } from '$lib/campaign/records/campaign-log-source';

/** The campaigns whose finale widget lists its endings. */
const FAMILIES = ['notz', 'dwl', 'ptc', 'tfa', 'tcu', 'tdea', 'tdeb', 'tic', 'fhv', 'tdc', 'boa'];

describe('finale ending labels', () => {
	it('quote the log, without a leading "the investigators" or the final full stop', () => {
		expect(endingLabel('dwl', 'yog_sothoth_fled')).toBe(
			'Yog-Sothoth has fled to another dimension'
		);
		expect(endingLabel('dwl', 'closed_tear')).toBe('Closed the tear in reality');
		// An ellipsis or a question mark stays.
		expect(endingLabel('tcu', 'azathoth_slumbers')).toBe('Azathoth slumbers… for now');
	});

	it('come from the log for every ending but one worded with a name', () => {
		const missing = FAMILIES.flatMap((family) => {
			const log = getCampaignLog(family)!;
			return (
				[...endingKinds(log).keys()]
					// A synthetic ending (no section) is no log entry.
					.filter((key) => key.includes('.') && !endingLabel(family, key))
					.map((key) => `${family} ${key}`)
			);
		});
		expect(missing).toEqual(['tcu campaign_notes.lead_investigator_joins_pipers']);
	});
});
