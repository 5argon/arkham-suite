/**
 * Campaigns and standalones as a file to hand to another player: one `.ahlifecam` holds any number
 * of records. Participants travel as baked snapshots with their player codes. On import each participant
 * goes to whoever the importer picks; by default the one with the same player code, so their own players
 * resolve live and everyone else is a guest. Import always appends new copies under fresh ids.
 */
import {
	bakeFromRoster,
	epicOf,
	findPlayer,
	findRecord,
	insertRecord,
	isStandaloneRecord,
	pastGuests,
	rosterByCode,
	type CampaignParticipant,
	type CampaignRecord,
	type DatabaseDocument,
	type EpicRecord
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
	/** The Epic Campaigns of those records, naming only records in the file. */
	epics?: EpicRecord[];
}

/** What a share file brings in: its records under fresh ids, and their Epic Campaigns naming them. */
export interface CampaignShare {
	records: CampaignRecord[];
	epics: EpicRecord[];
}

/** The ids with every campaign of each Epic Campaign among them, so none is shared or imported apart. */
export function withWholeEpics(
	epics: readonly EpicRecord[] | undefined,
	ids: Iterable<string>
): string[] {
	const out = new Set<string>();
	for (const id of ids) {
		const epic = epics?.find((e) => e.campaignIds.includes(id));
		for (const x of epic ? epic.campaignIds : [id]) out.add(x);
	}
	return [...out];
}

/** The given records as a share file's JSON, each with the rest of its Epic Campaign; null when none
 *  of them exists. */
export function serializeCampaignShare(
	doc: DatabaseDocument,
	ids: Iterable<string>
): string | null {
	const records: CampaignRecord[] = [];
	for (const id of withWholeEpics(doc.epics, ids)) {
		const r = findRecord(doc, id);
		if (r) {
			// Photos stay in the database they were attached in.
			const { photo: _, ...copy } = JSON.parse(JSON.stringify(r)) as CampaignRecord;
			records.push(copy);
		}
	}
	if (!records.length) return null;
	bakeFromRoster(records, rosterByCode(doc));
	const shared = new Set(records.map((r) => r.id));
	const epics: EpicRecord[] = [];
	for (const r of records) {
		const epic = epicOf(doc, r.id);
		if (!epic || epics.some((e) => e.id === epic.id)) continue;
		const copy = JSON.parse(JSON.stringify(epic)) as EpicRecord;
		copy.campaignIds = copy.campaignIds.filter((id) => shared.has(id));
		epics.push(copy);
	}
	const file: CampaignShareFile = {
		shareVersion: CAMPAIGN_SHARE_VERSION,
		exportedAt: new Date().toISOString(),
		records,
		...(epics.length ? { epics } : {})
	};
	return JSON.stringify(file, null, 2);
}

/**
 * Save the records as one `.ahlifecam`. One record or one Epic Campaign is named after its title,
 * anything more after the database owner and `suffix` (e.g. `-campaigns`). False when none exists
 * or the user cancelled.
 */
export async function downloadCampaignShare(
	doc: DatabaseDocument,
	ids: Iterable<string>,
	suffix = ''
): Promise<boolean> {
	const list = withWholeEpics(doc.epics, ids);
	const json = serializeCampaignShare(doc, list);
	if (!json) return false;
	const epic = epicOf(doc, list[0]);
	const one = list.length === 1 || (!!epic && list.every((id) => epic.campaignIds.includes(id)));
	const stem = one
		? fileStem('arkham-campaign', epic?.title ?? findRecord(doc, list[0])?.title ?? '')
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

function isEpic(src: unknown): src is EpicRecord {
	if (typeof src !== 'object' || src === null) return false;
	const e = src as Partial<EpicRecord>;
	return typeof e.id === 'string' && Array.isArray(e.campaignIds);
}

/** The records a share file carries, validated and copied under fresh ids, with their Epic
 *  Campaigns. Throws a `DatabaseError` on a malformed or newer file. */
export function readCampaignShare(value: unknown): CampaignShare {
	if (!isShareFile(value)) throw new DatabaseError('share-unrecognized');
	if (value.shareVersion > CAMPAIGN_SHARE_VERSION) {
		throw new DatabaseError('share-newer', { found: value.shareVersion });
	}
	if (!value.records.length || !value.records.every(isRecord)) {
		throw new DatabaseError('share-incomplete');
	}
	if (value.epics !== undefined && !(Array.isArray(value.epics) && value.epics.every(isEpic))) {
		throw new DatabaseError('share-incomplete');
	}
	const ts = Date.now();
	const freshIds = new Map<string, string>();
	const records = value.records.map((src) => {
		const id = crypto.randomUUID();
		freshIds.set(src.id, id);
		return {
			...(JSON.parse(JSON.stringify(src)) as CampaignRecord),
			id,
			createdAt: ts,
			updatedAt: ts
		};
	});
	const epics = (value.epics ?? []).flatMap((src): EpicRecord[] => {
		const campaignIds = src.campaignIds.flatMap((id) => freshIds.get(id) ?? []);
		if (!campaignIds.length) return [];
		return [
			{
				...(JSON.parse(JSON.stringify(src)) as EpicRecord),
				id: crypto.randomUUID(),
				campaignIds,
				createdAt: ts,
				updatedAt: ts
			}
		];
	});
	return { records, epics };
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
 *  here, and the Epic Campaigns they make up. Counts what went where. */
export function insertSharedRecords(
	doc: DatabaseDocument,
	records: readonly CampaignRecord[],
	epics: readonly EpicRecord[] = []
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
	const inserted = new Set(records.filter((r) => !isStandaloneRecord(r)).map((r) => r.id));
	for (const epic of epics) {
		const campaignIds = epic.campaignIds.filter((id) => inserted.has(id));
		if (!campaignIds.length) continue;
		// Read back, not `??=`'s value: in the browser the document is a reactive proxy.
		if (!doc.epics) doc.epics = [];
		doc.epics.push({ ...epic, campaignIds });
	}
	return { campaigns, standalones };
}
