import { describe, expect, it } from 'vitest';
import { DEFAULT_PROFILE_SETTINGS } from '$lib/campaign/profile/profile-settings';
import {
	addParticipant,
	addPlayer,
	createCampaign,
	createPlayGroup,
	setRecordEndingOnly,
	setSubProfiles
} from './document';
import { logSheetSizes } from './log-sheet-size';
import { databaseWithPlayer } from './test-database';

function build() {
	const doc = databaseWithPlayer({ name: 'Anna' });
	const anna = doc.players[0];
	const bob = addPlayer(doc, { name: 'Bob' });
	const both = createCampaign(doc, { campaignCode: 'notz', title: 'Both' });
	addParticipant(doc, both.id, anna);
	addParticipant(doc, both.id, bob);
	const bobs = createCampaign(doc, { campaignCode: 'notz', title: 'Bob alone' });
	addParticipant(doc, bobs.id, bob);
	return { doc, anna, bob, both };
}

const sizeOf = (rows: ReturnType<typeof logSheetSizes>, code: string) =>
	rows.find((r) => r.subject.playerCode === code)!;

describe('logSheetSizes', () => {
	it("counts each profile's campaign log sheets, even with log sheets off", () => {
		const { doc, anna, bob } = build();
		doc.profileSettings = JSON.stringify({ ...DEFAULT_PROFILE_SETTINGS, showLogSheets: false });
		const rows = logSheetSizes(doc);
		expect(sizeOf(rows, anna.playerCode).campaigns).toBe(1);
		expect(sizeOf(rows, bob.playerCode).campaigns).toBe(2);
		expect(sizeOf(rows, bob.playerCode).bytes).toBeGreaterThan(sizeOf(rows, anna.playerCode).bytes);
	});

	it("takes in a player's sub-profiles, each sheet once", () => {
		const { doc, anna, bob } = build();
		const group = createPlayGroup(doc, {
			name: 'Table',
			memberCodes: [anna.playerCode, bob.playerCode]
		});
		setSubProfiles(doc, anna.playerCode, [bob.playerCode, group.playerCode]);
		const rows = logSheetSizes(doc);
		expect(sizeOf(rows, anna.playerCode).campaigns).toBe(2);
		expect(sizeOf(rows, group.playerCode).campaigns).toBe(2);
		expect(rows.map((r) => r.subject.playerCode)).toEqual([
			anna.playerCode,
			bob.playerCode,
			group.playerCode
		]);
	});

	it('leaves out an Ending only campaign, which has no log to write on a sheet', () => {
		const { doc, anna, bob, both } = build();
		setRecordEndingOnly(doc, both.id, true);
		const rows = logSheetSizes(doc);
		expect(sizeOf(rows, anna.playerCode).campaigns).toBe(0);
		expect(sizeOf(rows, bob.playerCode).campaigns).toBe(1);
	});

	it('is zero for a profile without campaigns', () => {
		const doc = databaseWithPlayer({ name: 'Anna' });
		expect(logSheetSizes(doc)).toEqual([expect.objectContaining({ campaigns: 0, bytes: 0 })]);
	});
});
