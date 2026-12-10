/**
 * What the log sheets add to each compiled profile: every sheet its `.ahlifepro` would carry (its own,
 * its solo play view's and its sub-profiles'), gzipped as the file is. Gzipped beside the rest of the
 * file they come out about the same, so it reads as what turning log sheets off saves.
 */
import { resolveProfileSettings } from '$lib/campaign/profile/profile-settings';
import { soloSubjectKey } from '$lib/profile/play-mode';
import type { ProfileSubject } from '$lib/profile/profile-types';
import type { LogSheets } from './compiled-profile';
import { allPlayers, subProfileCodes, type DatabaseDocument } from './document';
import { gzipJsonText } from './file-format';
import { buildSubjectIdentity, logSheetsFor } from './profile-local';

export interface LogSheetSize {
	subject: ProfileSubject;
	/** Campaigns with a log sheet in the file. */
	campaigns: number;
	/** Their sheets gzipped; 0 without any. */
	bytes: number;
}

/** Every player's compiled profile, starred first, then every play group's. */
export function logSheetSizes(doc: DatabaseDocument): LogSheetSize[] {
	const { separateSolo } = resolveProfileSettings(doc.profileSettings);
	const codes = [...allPlayers(doc), ...doc.playGroups].map((s) => s.playerCode);
	return codes.flatMap((code) => {
		const subject = buildSubjectIdentity(doc, code);
		if (subject.kind === 'unknown') return [];
		const sheets: LogSheets = {};
		for (const sub of [code, ...subProfileCodes(doc, code)]) {
			// A player's solo plays may be in their solo play view alone.
			const solo = separateSolo && buildSubjectIdentity(doc, sub).kind === 'player';
			for (const key of solo ? [sub, soloSubjectKey(sub)] : [sub]) {
				Object.assign(sheets, logSheetsFor(doc, key));
			}
		}
		const campaigns = Object.keys(sheets).length;
		const bytes = campaigns ? gzipJsonText(JSON.stringify(sheets)).length : 0;
		return [{ subject, campaigns, bytes }];
	});
}
