/**
 * Campaigns and standalones as a file to hand to another player: one `.ahlifecam` holds any number
 * of records. Participants travel as baked snapshots with their player codes. On import each participant
 * goes to whoever the importer picks; by default the one with the same player code, so their own players
 * resolve live and everyone else is a guest. Import always appends new copies under fresh ids.
 */
import {
	bakeFromRoster,
	findPlayer,
	findRecord,
	insertRecord,
	isStandaloneRecord,
	pastGuests,
	rosterByCode,
	type CampaignParticipant,
	type CampaignRecord,
	type DatabaseDocument
} from './document';
import { DatabaseError } from './errors';
import { fileStem, saveArtifact } from './file-format';

/** Bumped only on a breaking change to the share file's shape. */
const CAMPAIGN_SHARE_VERSION = 1;

interface CampaignShareFile {
	shareVersion: number;
	/** ISO-8601. */
	exportedAt: string;
	/** Campaign and standalone records, verbatim. */
	records: CampaignRecord[];
}

/** The given records as a share file's JSON; null when none of them exists. */
export function serializeCampaignShare(
	doc: DatabaseDocument,
	ids: Iterable<string>
): string | null {
	const records: CampaignRecord[] = [];
	for (const id of ids) {
		const r = findRecord(doc, id);
		if (r) {
			// Photos stay in the database they were attached in.
			const { photo: _, ...copy } = JSON.parse(JSON.stringify(r)) as CampaignRecord;
			records.push(copy);
		}
	}
	if (!records.length) return null;
	bakeFromRoster(records, rosterByCode(doc));
	const file: CampaignShareFile = {
		shareVersion: CAMPAIGN_SHARE_VERSION,
		exportedAt: new Date().toISOString(),
		records
	};
	return JSON.stringify(file, null, 2);
}

/**
 * Save the records as one `.ahlifecam`. One record is named after its title, several after the
 * database owner and `suffix` (e.g. `-campaigns`). False when none exists or the user cancelled.
 */
export async function downloadCampaignShare(
	doc: DatabaseDocument,
	ids: Iterable<string>,
	suffix = ''
): Promise<boolean> {
	const list = [...ids];
	const json = serializeCampaignShare(doc, list);
	if (!json) return false;
	const stem =
		list.length === 1
			? fileStem('arkham-campaign', findRecord(doc, list[0])?.title ?? '')
			: fileStem('arkham-life', 'archive', suffix);
	return (await saveArtifact('campaign', stem, json)) !== null;
}

function isShareFile(value: unknown): value is CampaignShareFile {
	if (typeof value !== 'object' || value === null) return false;
	const v = value as Record<string, unknown>;
	return typeof v.shareVersion === 'number' && Array.isArray(v.records);
}

function isRecord(src: unknown): src is CampaignRecord {
	if (typeof src !== 'object' || src === null) return false;
	const r = src as Partial<CampaignRecord>;
	return [r.participants, r.decks, r.logs, r.manualAchievements].every((list) =>
		Array.isArray(list)
	);
}

/** The records a share file carries, validated and copied under fresh ids. Throws a
 *  `DatabaseError` on a malformed or newer file. */
export function readCampaignShare(value: unknown): CampaignRecord[] {
	if (!isShareFile(value)) throw new DatabaseError('share-unrecognized');
	if (value.shareVersion > CAMPAIGN_SHARE_VERSION) {
		throw new DatabaseError('share-newer', { found: value.shareVersion });
	}
	if (!value.records.length || !value.records.every(isRecord)) {
		throw new DatabaseError('share-incomplete');
	}
	const ts = Date.now();
	const records = value.records.map((src) => ({
		...(JSON.parse(JSON.stringify(src)) as CampaignRecord),
		id: crypto.randomUUID(),
		createdAt: ts,
		updatedAt: ts
	}));
	return records;
}

/** Where each participant of a record goes: their player code in the file → a player code in this database. A player code
 *  left out goes to itself. */
export type ParticipantMapping = Record<string, string>;

/**
 * The record with its participants and their decks sent where the mapping says. A player code of a player
 * here takes that player; one of an earlier guest here takes how that guest shows; any other stays
 * as the file has them. Several participants sent to one person become one.
 */
export function remapRecord(
	doc: DatabaseDocument,
	record: CampaignRecord,
	mapping: ParticipantMapping
): CampaignRecord {
	const to = (playerCode: string) => mapping[playerCode] ?? playerCode;
	const guests = new Map(pastGuests(doc).map((g) => [g.playerCode, g]));
	const participants: CampaignParticipant[] = [];
	for (const p of record.participants) {
		const playerCode = to(p.playerCode);
		if (participants.some((x) => x.playerCode === playerCode)) continue;
		const shown =
			findPlayer(doc, playerCode) ??
			(playerCode !== p.playerCode ? guests.get(playerCode) : undefined) ??
			p;
		participants.push({ playerCode, name: shown.name, iconCardCode: shown.iconCardCode });
	}
	return {
		...record,
		participants,
		decks: record.decks.map((d) => ({
			...d,
			ownerCode: d.ownerCode == null ? null : to(d.ownerCode)
		}))
	};
}

/** Append records as new copies, each participant of this database's players shown as they are
 *  here. Counts what went where. */
export function insertSharedRecords(
	doc: DatabaseDocument,
	records: readonly CampaignRecord[]
): { campaigns: number; standalones: number } {
	let campaigns = 0;
	let standalones = 0;
	const roster = rosterByCode(doc);
	for (const r of records) {
		bakeFromRoster([r], roster);
		// A share carries no photos.
		delete r.photo;
		insertRecord(doc, r);
		if (isStandaloneRecord(r)) standalones++;
		else campaigns++;
	}
	return { campaigns, standalones };
}
