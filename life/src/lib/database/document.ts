/**
 * The Database document and the pure operations on it. Operations mutate the passed document in
 * place (a `$state` proxy in the app, a plain object in tests) and stamp `updatedAt`.
 */
import * as m from '$lib/paraglide/messages.js';

import type { ProfileSubject } from '$lib/profile/profile-types';
import type { HostedService } from '$lib/viewer/hosted-source';
import { DatabaseError } from './errors';
import type { ProfileCache } from './profile-cache';
import { campaignName } from './record-names';
import { generateUid, generateUniqueUid, normalizeUid } from './uid';

/** Bumped only on a breaking change to this document's shape. */
export const DATABASE_FORMAT_VERSION = 1;

/** Portrait card for a person created without one. */
const DEFAULT_ICON = '01001';

export type Difficulty = 'easy' | 'standard' | 'hard' | 'expert';

/**
 * The head count a campaign is considered to have: `'auto'` = participants clamped to 4, a number
 * overrides it, `'unspecified'` = none.
 */
export type PlayerCount = 'auto' | 'unspecified' | 1 | 2 | 3 | 4;

/** The concrete head count, or `null` when there is none to show. */
export function resolvePlayerCount(setting: PlayerCount, participantCount: number): number | null {
	if (setting === 'unspecified') return null;
	if (typeof setting === 'number') return setting;
	const n = Math.min(participantCount, 4);
	return n > 0 ? n : null;
}

export type SoloType = 'true-solo' | 'multi-handed';

/** The solo flavour of a 1-player play, or `null` when it is not solo. */
export function resolveSoloType(
	setting: PlayerCount,
	participantCount: number,
	multiHanded: boolean | undefined
): SoloType | null {
	if (resolvePlayerCount(setting, participantCount) !== 1) return null;
	return multiHanded ? 'multi-handed' : 'true-solo';
}

/** The X in "Solo X-Handed": distinct assigned deck hands. */
export function distinctHands(decks: DeckRecord[]): number {
	return new Set(decks.flatMap((d) => (d.hand != null ? [d.hand] : []))).size;
}

// ─── Entities ────────────────────────────────────────────────────────────────

/** The owner or a sub-player. `uid` (`XXX-XXX-XXX`) is the cross-file join key. */
export interface LocalPlayer {
	uid: string;
	name: string;
	/** Card code used as the portrait. */
	iconCardCode: string;
	/** A sub-player marked as frequent: listed before the others everywhere, and the only ones
	 *  shown in Other Players until the rest are asked for. Never set on the owner. */
	starred?: true;
	/** The players and play groups whose profiles go along in this one's; read it through
	 *  `subProfileUids`. A play group has none. */
	subProfiles?: string[];
}

/** A named group of roster members with its own combined profile; never recorded onto a campaign. */
export interface LocalPlayGroup {
	uid: string;
	name: string;
	memberUids: string[];
}

/** A baked snapshot of who played. A uid outside the file's roster is a frozen guest. */
export interface CampaignParticipant {
	uid: string;
	name: string;
	iconCardCode: string;
}

export interface DeckInvestigator {
	investigatorCode: string;
	alternateFrontCode: string | null;
	alternateBackCode: string | null;
	factionSelected: string | null;
	faction1: string | null;
	faction2: string | null;
	optionSelected: string | null;
	deckSizeSelected: number | null;
}

export interface DeckVersion {
	/** 0-based position in the upgrade history. */
	sequenceIndex: number;
	/** Raw AhdbDeck JSON. Its previous_deck / next_deck aren't read: the chain is the versions' order. */
	ahdbJson: string;
}

/** A deck chain played in a campaign. */
export interface DeckRecord {
	id: string;
	/** Participant uid, or null when unassigned. */
	ownerUid: string | null;
	investigator: DeckInvestigator;
	/** Ascending `sequenceIndex`. */
	versions: DeckVersion[];
	/** Hand number (1–4) in a multi-handed solo play. */
	hand?: number;
}

/**
 * A deck chain recorded without a campaign: decks imported on their own, or one play of an
 * investigator remembered without its deck (no versions). It counts toward its owner's deck
 * statistics only, never toward anything a campaign log decides.
 */
export interface FreeDeckRecord {
	id: string;
	/** A roster member. */
	ownerUid: string;
	investigator: DeckInvestigator;
	/** Ascending `sequenceIndex`; empty for an investigator played without a recorded deck. */
	versions: DeckVersion[];
	/** When it was played (ms since epoch); null when unknown. */
	date: number | null;
	createdAt: number;
}

/** One recorded campaign-log entry, in the `saveLogs` payload shape. */
export interface CampaignLogEntry {
	/** campaign-data composite "section.id" (or the section id alone). */
	key: string;
	/** Owning section id, or a reserved `__*` section. */
	section: string;
	args: { type: 'string' | 'number'; value: string }[];
}

/** A manually ticked achievement (inferred ones are recomputed, never stored). */
export interface ManualAchievement {
	family: string;
	achievementId: string;
	itemId: string | null;
}

/** Whether the record is listed on the profile (calendar, campaigns played). Hidden, its decks name
 *  it without its title, as a stripped name does; its stats aggregate either way. */
export type DisplayInProfile = 'visible' | 'hidden';

/** Records that still say `'default'` from before show as visible. */
function normalizeDisplay(records: CampaignRecord[]): void {
	for (const r of records) if (r.displayInProfile !== 'hidden') r.displayInProfile = 'visible';
}

export interface CampaignRecord {
	id: string;
	title: string;
	/** kohaku `Campaign` value, e.g. "notz"; empty for an unspecified campaign. */
	campaignCode: string;
	difficulty: Difficulty;
	playerCount: PlayerCount;
	/** One person piloted several decks; only meaningful when the resolved count is 1. */
	multiHanded?: boolean;
	draft: boolean;
	displayInProfile: DisplayInProfile;
	/** ms since epoch. */
	startDate: number | null;
	/** ms since epoch. */
	finishDate: number | null;
	createdAt: number;
	updatedAt: number;
	/** Includes the owner. */
	participants: CampaignParticipant[];
	decks: DeckRecord[];
	logs: CampaignLogEntry[];
	/** The Dream-Eaters Linked Campaign Log: entries transcribed from the sibling campaign. */
	linkedLog?: CampaignLogEntry[];
	manualAchievements: ManualAchievement[];
}

/**
 * One scenario played standalone. `campaignCode` names the campaign-data catalogue to load:
 * `'side'` for a Scenario Pack, else the host campaign.
 */
export interface StandaloneRecord extends CampaignRecord {
	source: 'pack' | 'campaign';
	/** campaign-data scenario id within that catalogue. */
	scenario: string;
}

export interface DatabaseDocument {
	formatVersion: number;
	createdAt: number;
	updatedAt: number;
	owner: LocalPlayer;
	players: LocalPlayer[];
	playGroups: LocalPlayGroup[];
	campaigns: CampaignRecord[];
	/** Kept apart from `campaigns` so campaign compilation never sees them. */
	standalones: StandaloneRecord[];
	/** Decks recorded without a campaign. */
	freeDecks: FreeDeckRecord[];
	/** `ProfileSettings` JSON; absent resolves to defaults. */
	profileSettings?: string;
	/** Derived; kept in memory only and rebuilt after load. */
	profileCache?: ProfileCache;
	/** Links to other people's hosted profiles, kept to open again. */
	bookmarks: ProfileBookmark[];
}

/** A link to someone's profile hosted on Google Drive or Dropbox. Only the link is kept: the
 *  profile downloads again on every visit. */
export interface ProfileBookmark {
	service: HostedService;
	/** The file's id on the service, as in `/p/<service>/<id>`. */
	id: string;
	/** Who the profile showed at its latest download, to label the bookmark. */
	subject: ProfileSubject;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function now(): number {
	return Date.now();
}

/** Stamp the document (and a record, when given) as just edited. */
function touch(doc: DatabaseDocument, record?: CampaignRecord): void {
	const ts = now();
	if (record) record.updatedAt = ts;
	doc.updatedAt = ts;
}

function snapshot(person: {
	uid: string;
	name: string;
	iconCardCode?: string;
}): CampaignParticipant {
	return { uid: person.uid, name: person.name, iconCardCode: person.iconCardCode || DEFAULT_ICON };
}

/** A JSON-pure copy (a `$state` proxy cannot be structured-cloned) without the derived cache. */
export function toPlainDocument(doc: DatabaseDocument): DatabaseDocument {
	const plain = JSON.parse(JSON.stringify(doc)) as DatabaseDocument;
	delete plain.profileCache;
	return plain;
}

/** The title a new record gets for a campaign code. */
export function defaultCampaignTitle(campaignCode: string): string {
	return campaignCode ? campaignName(campaignCode) : m.archive_campaign_unspecified_title();
}

export function createEmptyDatabase(owner: {
	name: string;
	iconCardCode?: string;
}): DatabaseDocument {
	const ts = now();
	return {
		formatVersion: DATABASE_FORMAT_VERSION,
		createdAt: ts,
		updatedAt: ts,
		owner: snapshot({ ...owner, uid: generateUid() }),
		players: [],
		playGroups: [],
		campaigns: [],
		standalones: [],
		freeDecks: [],
		bookmarks: []
	};
}

// ─── Roster ──────────────────────────────────────────────────────────────────

/** Owner first, then {@link otherPlayers}. Every list of players follows this order. */
export function allPlayers(doc: DatabaseDocument): LocalPlayer[] {
	return [doc.owner, ...otherPlayers(doc)];
}

/** Sub-players, starred first, each part in roster order. */
export function otherPlayers(doc: DatabaseDocument): LocalPlayer[] {
	return [...doc.players.filter((p) => p.starred), ...doc.players.filter((p) => !p.starred)];
}

/** 0 the owner, 1 a starred sub-player, 2 another sub-player, 3 anyone off the roster. */
export function rosterTier(doc: DatabaseDocument, uid: string): number {
	if (uid === doc.owner.uid) return 0;
	const player = doc.players.find((p) => p.uid === uid);
	if (!player) return 3;
	return player.starred ? 1 : 2;
}

export function rosterUids(doc: DatabaseDocument): Set<string> {
	return new Set(allPlayers(doc).map((p) => p.uid));
}

export function rosterByUid(doc: DatabaseDocument): Map<string, LocalPlayer> {
	return new Map(allPlayers(doc).map((p) => [p.uid, p]));
}

/** Campaigns and standalone plays. */
export function allRecords(doc: DatabaseDocument): CampaignRecord[] {
	return [...doc.campaigns, ...doc.standalones];
}

export function findPlayer(doc: DatabaseDocument, uid: string): LocalPlayer | undefined {
	return allPlayers(doc).find((p) => p.uid === uid);
}

/** A roster member resolves live; anyone else shows their frozen snapshot as a guest. */
export function resolveParticipant(
	doc: DatabaseDocument,
	p: CampaignParticipant
): CampaignParticipant & { isGuest: boolean } {
	const member = findPlayer(doc, p.uid);
	const shown = member ?? p;
	return { uid: shown.uid, name: shown.name, iconCardCode: shown.iconCardCode, isGuest: !member };
}

/**
 * Copy each roster member's current name/icon onto their participant snapshots. Returns the
 * records that carried at least one such participant.
 */
export function bakeFromRoster(
	records: CampaignRecord[],
	roster: Map<string, LocalPlayer>
): CampaignRecord[] {
	const baked: CampaignRecord[] = [];
	for (const c of records) {
		let hit = false;
		for (const p of c.participants) {
			const member = roster.get(p.uid);
			if (!member) continue;
			p.name = member.name;
			p.iconCardCode = member.iconCardCode;
			hit = true;
		}
		if (hit) baked.push(c);
	}
	return baked;
}

/** Refresh every managed participant snapshot before serializing. Mutates — pass a copy. */
export function rebakeManaged(doc: DatabaseDocument): void {
	bakeFromRoster(allRecords(doc), rosterByUid(doc));
}

/** Roster members in {@link allPlayers} order, then guests (stable). */
export function sortParticipants(
	doc: DatabaseDocument,
	participants: CampaignParticipant[]
): CampaignParticipant[] {
	const order = new Map(allPlayers(doc).map((p, i) => [p.uid, i]));
	const rank = (uid: string) => order.get(uid) ?? Number.MAX_SAFE_INTEGER;
	return participants
		.map((p, i) => ({ p, i }))
		.sort((a, b) => rank(a.p.uid) - rank(b.p.uid) || a.i - b.i)
		.map((x) => x.p);
}

/** Decks grouped by owner in the (already sorted) participant order; unassigned last. */
export function sortDecksByParticipants(
	sortedParticipants: CampaignParticipant[],
	decks: DeckRecord[]
): DeckRecord[] {
	const pos = new Map(sortedParticipants.map((p, i) => [p.uid, i]));
	const rank = (uid: string | null) =>
		(uid != null ? pos.get(uid) : undefined) ?? Number.MAX_SAFE_INTEGER;
	return decks
		.map((d, i) => ({ d, i }))
		.sort((a, b) => rank(a.d.ownerUid) - rank(b.d.ownerUid) || a.i - b.i)
		.map((x) => x.d);
}

export function addPlayer(
	doc: DatabaseDocument,
	fields: { name: string; iconCardCode?: string }
): LocalPlayer {
	const player = snapshot({ ...fields, uid: generateUniqueUid(doc) });
	doc.players.push(player);
	touch(doc);
	return player;
}

/** Edit a roster member (owner included) and write through to their snapshots. */
export function updatePlayer(
	doc: DatabaseDocument,
	uid: string,
	fields: Partial<Pick<LocalPlayer, 'name' | 'iconCardCode'>>
): void {
	const player = findPlayer(doc, uid);
	if (!player) return;
	if (fields.name !== undefined) player.name = fields.name;
	if (fields.iconCardCode !== undefined) player.iconCardCode = fields.iconCardCode;
	const ts = now();
	for (const c of bakeFromRoster(allRecords(doc), new Map([[uid, player]]))) c.updatedAt = ts;
	doc.updatedAt = ts;
}

/** Star or unstar a sub-player as frequent. The owner always comes first and is never starred. */
export function setPlayerStarred(doc: DatabaseDocument, uid: string, starred: boolean): void {
	const player = doc.players.find((p) => p.uid === uid);
	if (!player || !!player.starred === starred) return;
	if (starred) player.starred = true;
	else delete player.starred;
	touch(doc);
}

/**
 * Remove a sub-player. Their snapshots are refreshed first so they freeze as a guest with current
 * values; their campaign decks keep the owner uid. Their free decks go with them, since no page
 * could reach them any more. The owner cannot be removed.
 */
export function removePlayer(doc: DatabaseDocument, uid: string): void {
	if (uid === doc.owner.uid) return;
	const member = findPlayer(doc, uid);
	if (!member) return;
	const ts = now();
	for (const c of bakeFromRoster(allRecords(doc), new Map([[uid, member]]))) c.updatedAt = ts;
	doc.players = doc.players.filter((p) => p.uid !== uid);
	for (const g of doc.playGroups) g.memberUids = g.memberUids.filter((m) => m !== uid);
	dropSubProfile(doc, uid);
	doc.freeDecks = doc.freeDecks.filter((d) => d.ownerUid !== uid);
	doc.updatedAt = ts;
}

// ─── Guests ──────────────────────────────────────────────────────────────────

/** Someone who played in a record without being a player of this database. */
export interface PastGuest extends CampaignParticipant {
	/** Campaigns and standalones they played in. */
	plays: number;
	/** The latest of those plays' dates, ms since epoch; null when none is dated. */
	lastPlayed: number | null;
}

/**
 * Every guest of the database's records, once per uid: anyone recorded as a participant who is not a
 * player here. Each shows as in their latest record. Most recently played first.
 */
export function pastGuests(doc: DatabaseDocument): PastGuest[] {
	const roster = rosterUids(doc);
	const groups = new Set(doc.playGroups.map((g) => g.uid));
	const byUid = new Map<string, PastGuest & { at: number }>();
	for (const r of allRecords(doc)) {
		const at = r.finishDate ?? r.startDate ?? r.createdAt;
		for (const p of r.participants) {
			if (roster.has(p.uid) || groups.has(p.uid)) continue;
			const seen = byUid.get(p.uid);
			const dated = r.finishDate ?? r.startDate;
			if (!seen) {
				byUid.set(p.uid, { ...snapshot(p), plays: 1, lastPlayed: dated, at });
				continue;
			}
			seen.plays++;
			if (dated != null && (seen.lastPlayed == null || dated > seen.lastPlayed))
				seen.lastPlayed = dated;
			if (at > seen.at) Object.assign(seen, snapshot(p), { at });
		}
	}
	return [...byUid.values()]
		.sort(
			(a, b) =>
				(b.lastPlayed ?? -Infinity) - (a.lastPlayed ?? -Infinity) || a.name.localeCompare(b.name)
		)
		.map(({ at: _at, ...g }) => g);
}

/**
 * Make a guest a player of this database, keeping their uid, so every record they played in is
 * theirs. They take the name and icon of their latest record, which is written through to the rest.
 */
export function promoteGuest(doc: DatabaseDocument, uid: string): LocalPlayer | undefined {
	const guest = pastGuests(doc).find((g) => g.uid === uid);
	if (!guest) return undefined;
	const player: LocalPlayer = { uid, name: guest.name, iconCardCode: guest.iconCardCode };
	doc.players.push(player);
	const ts = now();
	for (const c of bakeFromRoster(allRecords(doc), new Map([[uid, player]]))) c.updatedAt = ts;
	doc.updatedAt = ts;
	return player;
}

// ─── Play groups ─────────────────────────────────────────────────────────────

export function findPlayGroup(doc: DatabaseDocument, uid: string): LocalPlayGroup | undefined {
	return doc.playGroups.find((g) => g.uid === uid);
}

/** Roster uids only, de-duplicated, order kept. */
function sanitizeMembers(doc: DatabaseDocument, memberUids: string[]): string[] {
	const roster = rosterUids(doc);
	return [...new Set(memberUids)].filter((uid) => roster.has(uid));
}

export function createPlayGroup(
	doc: DatabaseDocument,
	fields: { name: string; memberUids?: string[] }
): LocalPlayGroup {
	const group: LocalPlayGroup = {
		uid: generateUniqueUid(doc),
		name: fields.name,
		memberUids: sanitizeMembers(doc, fields.memberUids ?? [])
	};
	doc.playGroups.push(group);
	touch(doc);
	return group;
}

export function updatePlayGroup(
	doc: DatabaseDocument,
	uid: string,
	fields: Partial<Pick<LocalPlayGroup, 'name' | 'memberUids'>>
): void {
	const g = findPlayGroup(doc, uid);
	if (!g) return;
	if (fields.name !== undefined) g.name = fields.name;
	if (fields.memberUids !== undefined) g.memberUids = sanitizeMembers(doc, fields.memberUids);
	touch(doc);
}

export function removePlayGroup(doc: DatabaseDocument, uid: string): void {
	const before = doc.playGroups.length;
	doc.playGroups = doc.playGroups.filter((g) => g.uid !== uid);
	if (doc.playGroups.length === before) return;
	dropSubProfile(doc, uid);
	touch(doc);
}

// ─── Sub-profiles ────────────────────────────────────────────────────────────

/** The uids of everyone whose profile can go along in a player's: the play groups, then the other
 *  players. */
export function subProfileChoices(doc: DatabaseDocument, uid: string): string[] {
	return [
		...doc.playGroups.map((g) => g.uid),
		...allPlayers(doc).flatMap((p) => (p.uid === uid ? [] : [p.uid]))
	];
}

/** The sub-profiles of a player, in the order they were offered; a play group has none. */
export function subProfileUids(doc: DatabaseDocument, uid: string): string[] {
	const picked = findPlayer(doc, uid)?.subProfiles ?? [];
	return subProfileChoices(doc, uid).filter((u) => picked.includes(u));
}

export function setSubProfiles(
	doc: DatabaseDocument,
	uid: string,
	subProfiles: readonly string[]
): void {
	const player = findPlayer(doc, uid);
	if (!player) return;
	const picked = subProfileChoices(doc, uid).filter((u) => subProfiles.includes(u));
	if (picked.length) player.subProfiles = picked;
	else delete player.subProfiles;
	touch(doc);
}

/** Someone removed is nobody's sub-profile any more. */
function dropSubProfile(doc: DatabaseDocument, uid: string): void {
	for (const p of allPlayers(doc)) {
		if (!p.subProfiles?.includes(uid)) continue;
		p.subProfiles = p.subProfiles.filter((u) => u !== uid);
		if (!p.subProfiles.length) delete p.subProfiles;
	}
}

// ─── Records (campaigns and standalones) ─────────────────────────────────────

export function findCampaign(doc: DatabaseDocument, id: string): CampaignRecord | undefined {
	return doc.campaigns.find((c) => c.id === id);
}

function findStandalone(doc: DatabaseDocument, id: string): StandaloneRecord | undefined {
	return doc.standalones.find((s) => s.id === id);
}

/** A campaign or standalone by id, for the editor operations that apply to both. */
export function findRecord(doc: DatabaseDocument, id: string): CampaignRecord | undefined {
	return findCampaign(doc, id) ?? findStandalone(doc, id);
}

export function isStandaloneRecord(record: CampaignRecord): record is StandaloneRecord {
	const r = record as Partial<StandaloneRecord>;
	return typeof r.source === 'string' && typeof r.scenario === 'string';
}

/** Put a whole record into its array, replacing one with the same id. */
export function insertRecord(doc: DatabaseDocument, record: CampaignRecord): void {
	const list: CampaignRecord[] = isStandaloneRecord(record) ? doc.standalones : doc.campaigns;
	const i = list.findIndex((r) => r.id === record.id);
	if (i >= 0) list[i] = record;
	else list.push(record);
	touch(doc, record);
}

/**
 * Apply `edit` to record `id` and stamp it, unless the record is missing or `edit` returns
 * `false` (nothing changed).
 */
function editRecord<T>(
	doc: DatabaseDocument,
	id: string,
	edit: (c: CampaignRecord) => T | false
): T | undefined {
	const c = findRecord(doc, id);
	if (!c) return undefined;
	const result = edit(c);
	if (result === false) return undefined;
	touch(doc, c);
	return result;
}

/** A record played by the owner. Players usually archive at the end, so it finishes today. */
function newRecord(
	doc: DatabaseDocument,
	input: { campaignCode: string; title: string; difficulty?: Difficulty }
): CampaignRecord {
	const ts = now();
	return {
		id: crypto.randomUUID(),
		title: input.title,
		campaignCode: input.campaignCode,
		difficulty: input.difficulty ?? 'standard',
		playerCount: 'auto',
		draft: false,
		displayInProfile: 'visible',
		startDate: null,
		finishDate: ts,
		createdAt: ts,
		updatedAt: ts,
		participants: [snapshot(doc.owner)],
		decks: [],
		logs: [],
		manualAchievements: []
	};
}

export function createCampaign(
	doc: DatabaseDocument,
	input: { campaignCode: string; title: string; difficulty?: Difficulty }
): CampaignRecord {
	const campaign = newRecord(doc, input);
	doc.campaigns.push(campaign);
	doc.updatedAt = campaign.updatedAt;
	return campaign;
}

export function createStandalone(
	doc: DatabaseDocument,
	input: {
		source: 'pack' | 'campaign';
		campaignCode: string;
		scenario: string;
		title: string;
		difficulty?: Difficulty;
	}
): StandaloneRecord {
	const standalone: StandaloneRecord = {
		...newRecord(doc, input),
		source: input.source,
		scenario: input.scenario
	};
	doc.standalones.push(standalone);
	doc.updatedAt = standalone.updatedAt;
	return standalone;
}

/** Remove a campaign or standalone by id. */
export function removeRecord(doc: DatabaseDocument, id: string): void {
	const before = doc.campaigns.length + doc.standalones.length;
	doc.campaigns = doc.campaigns.filter((c) => c.id !== id);
	doc.standalones = doc.standalones.filter((s) => s.id !== id);
	if (doc.campaigns.length + doc.standalones.length !== before) touch(doc);
}

const GENERAL_FIELDS = [
	'title',
	'difficulty',
	'playerCount',
	'multiHanded',
	'draft',
	'displayInProfile',
	'startDate',
	'finishDate'
] as const;

export type RecordGeneralFields = Partial<Pick<CampaignRecord, (typeof GENERAL_FIELDS)[number]>>;

export function updateRecordGeneral(
	doc: DatabaseDocument,
	id: string,
	fields: RecordGeneralFields
): void {
	editRecord(doc, id, (c) => {
		for (const key of GENERAL_FIELDS) {
			if (fields[key] !== undefined) Object.assign(c, { [key]: fields[key] });
		}
	});
}

/**
 * Switch a record to another campaign. Its logs, linked log and manual ticks no longer apply, and
 * a title still at the old campaign's default follows the new campaign.
 */
export function changeCampaignCode(doc: DatabaseDocument, id: string, campaignCode: string): void {
	editRecord(doc, id, (c) => {
		if (!c.title || c.title === defaultCampaignTitle(c.campaignCode)) {
			c.title = defaultCampaignTitle(campaignCode);
		}
		c.campaignCode = campaignCode;
		c.logs = [];
		delete c.linkedLog;
		c.manualAchievements = [];
	});
}

/** `null` clears back to defaults. */
export function setProfileSettings(doc: DatabaseDocument, json: string | null): void {
	if (json === null) delete doc.profileSettings;
	else doc.profileSettings = json;
	touch(doc);
}

function cloneEntries(entries: CampaignLogEntry[]): CampaignLogEntry[] {
	return entries.map((e) => ({
		key: e.key,
		section: e.section,
		args: e.args.map((a) => ({ ...a }))
	}));
}

export function setRecordLogs(
	doc: DatabaseDocument,
	id: string,
	entries: CampaignLogEntry[]
): void {
	editRecord(doc, id, (c) => {
		c.logs = cloneEntries(entries);
	});
}

export function setRecordLinkedLogs(
	doc: DatabaseDocument,
	id: string,
	entries: CampaignLogEntry[]
): void {
	editRecord(doc, id, (c) => {
		c.linkedLog = cloneEntries(entries);
	});
}

export function setManualAchievement(
	doc: DatabaseDocument,
	id: string,
	tick: ManualAchievement,
	earned: boolean
): void {
	editRecord(doc, id, (c) => {
		c.manualAchievements = c.manualAchievements.filter(
			(a) =>
				a.family !== tick.family ||
				a.achievementId !== tick.achievementId ||
				a.itemId !== tick.itemId
		);
		if (earned) {
			c.manualAchievements.push({
				family: tick.family,
				achievementId: tick.achievementId,
				itemId: tick.itemId
			});
		}
	});
}

// ─── Participants ────────────────────────────────────────────────────────────

/**
 * Add a participant by uid: a roster member bakes from the roster, anyone else is a guest with the
 * given name/icon. Returns undefined for an invalid uid; re-adding returns the existing entry.
 */
export function addParticipant(
	doc: DatabaseDocument,
	recordId: string,
	fields: { uid: string; name: string; iconCardCode?: string }
): CampaignParticipant | undefined {
	const uid = normalizeUid(fields.uid);
	if (!uid) return undefined;
	const existing = findRecord(doc, recordId)?.participants.find((p) => p.uid === uid);
	if (existing) return existing;
	return editRecord(doc, recordId, (c) => {
		const entry = snapshot(findPlayer(doc, uid) ?? { ...fields, uid });
		c.participants.push(entry);
		return entry;
	});
}

/** A guest with no uid of their own gets a fresh one, so they never match anyone across files. */
export function addOneOffGuest(
	doc: DatabaseDocument,
	recordId: string,
	fields: { name: string; iconCardCode?: string }
): CampaignParticipant | undefined {
	return editRecord(doc, recordId, (c) => {
		const entry = snapshot({ ...fields, uid: generateUniqueUid(doc) });
		c.participants.push(entry);
		return entry;
	});
}

/** Edit a participant's snapshot (what a guest shows; a roster member displays live anyway). */
export function updateParticipant(
	doc: DatabaseDocument,
	recordId: string,
	uid: string,
	fields: Partial<Pick<CampaignParticipant, 'name' | 'iconCardCode'>>
): void {
	editRecord(doc, recordId, (c) => {
		const p = c.participants.find((x) => x.uid === uid);
		if (!p) return false;
		if (fields.name !== undefined) p.name = fields.name;
		if (fields.iconCardCode !== undefined) p.iconCardCode = fields.iconCardCode;
	});
}

/** Remove a participant from one record; their decks there become unassigned. */
export function removeParticipant(doc: DatabaseDocument, recordId: string, uid: string): void {
	editRecord(doc, recordId, (c) => {
		const before = c.participants.length;
		c.participants = c.participants.filter((p) => p.uid !== uid);
		if (c.participants.length === before) return false;
		for (const d of c.decks) if (d.ownerUid === uid) d.ownerUid = null;
	});
}

/** Owning a deck implies playing: a roster member who is not yet a participant joins. */
function ensureParticipant(doc: DatabaseDocument, c: CampaignRecord, uid: string): void {
	if (c.participants.some((p) => p.uid === uid)) return;
	const member = findPlayer(doc, uid);
	if (member) c.participants.push(snapshot(member));
}

// ─── Decks ───────────────────────────────────────────────────────────────────

function emptyInvestigator(investigatorCode: string): DeckInvestigator {
	return {
		investigatorCode,
		alternateFrontCode: null,
		alternateBackCode: null,
		factionSelected: null,
		faction1: null,
		faction2: null,
		optionSelected: null,
		deckSizeSelected: null
	};
}

/** The caller extracts the investigator from the latest AhdbDeck (keeps kohaku deck parsing out). */
export function addDeck(
	doc: DatabaseDocument,
	recordId: string,
	deck: {
		ownerUid?: string | null;
		investigator: DeckInvestigator | string;
		versions: DeckVersion[];
	}
): DeckRecord | undefined {
	return editRecord(doc, recordId, (c) => {
		const ownerUid = deck.ownerUid ?? null;
		if (ownerUid) ensureParticipant(doc, c, ownerUid);
		const entry: DeckRecord = {
			id: crypto.randomUUID(),
			ownerUid,
			investigator:
				typeof deck.investigator === 'string'
					? emptyInvestigator(deck.investigator)
					: deck.investigator,
			versions: [...deck.versions].sort((a, b) => a.sequenceIndex - b.sequenceIndex)
		};
		c.decks.push(entry);
		return entry;
	});
}

export function removeDeck(doc: DatabaseDocument, recordId: string, deckId: string): void {
	editRecord(doc, recordId, (c) => {
		const before = c.decks.length;
		c.decks = c.decks.filter((d) => d.id !== deckId);
		if (c.decks.length === before) return false;
	});
}

export function assignDeckOwner(
	doc: DatabaseDocument,
	recordId: string,
	deckId: string,
	ownerUid: string | null
): void {
	editRecord(doc, recordId, (c) => {
		const d = c.decks.find((x) => x.id === deckId);
		if (!d) return false;
		if (ownerUid) ensureParticipant(doc, c, ownerUid);
		d.ownerUid = ownerUid;
	});
}

/** `null` clears the hand. */
export function assignDeckHand(
	doc: DatabaseDocument,
	recordId: string,
	deckId: string,
	hand: number | null
): void {
	editRecord(doc, recordId, (c) => {
		const d = c.decks.find((x) => x.id === deckId);
		if (!d) return false;
		if (hand == null) delete d.hand;
		else d.hand = hand;
	});
}

// ─── Free decks ──────────────────────────────────────────────────────────────

export function findFreeDeck(doc: DatabaseDocument, id: string): FreeDeckRecord | undefined {
	return doc.freeDecks.find((d) => d.id === id);
}

/** A roster member's free decks, in the order they were added. */
export function freeDecksOf(doc: DatabaseDocument, ownerUid: string): FreeDeckRecord[] {
	return doc.freeDecks.filter((d) => d.ownerUid === ownerUid);
}

/** Add free decks for a roster member; nothing is added for anyone else. */
export function addFreeDecks(
	doc: DatabaseDocument,
	ownerUid: string,
	decks: {
		investigator: DeckInvestigator | string;
		versions: DeckVersion[];
		date?: number | null;
	}[]
): FreeDeckRecord[] {
	if (!findPlayer(doc, ownerUid) || decks.length === 0) return [];
	const ts = now();
	const added = decks.map((deck): FreeDeckRecord => ({
		id: crypto.randomUUID(),
		ownerUid,
		investigator:
			typeof deck.investigator === 'string'
				? emptyInvestigator(deck.investigator)
				: deck.investigator,
		versions: [...deck.versions].sort((a, b) => a.sequenceIndex - b.sequenceIndex),
		date: deck.date ?? null,
		createdAt: ts
	}));
	doc.freeDecks.push(...added);
	doc.updatedAt = ts;
	return added;
}

/** Move a free deck to another roster member, or change when it was played. */
export function updateFreeDeck(
	doc: DatabaseDocument,
	id: string,
	fields: { ownerUid?: string; date?: number | null }
): void {
	const deck = findFreeDeck(doc, id);
	if (!deck) return;
	if (fields.ownerUid !== undefined) {
		if (!findPlayer(doc, fields.ownerUid)) return;
		deck.ownerUid = fields.ownerUid;
	}
	if (fields.date !== undefined) deck.date = fields.date;
	touch(doc);
}

/** Replace a free deck's decklist versions; its owner and date stay. */
export function setFreeDeckVersions(
	doc: DatabaseDocument,
	id: string,
	versions: DeckVersion[]
): void {
	const deck = findFreeDeck(doc, id);
	if (!deck) return;
	deck.versions = [...versions].sort((a, b) => a.sequenceIndex - b.sequenceIndex);
	touch(doc);
}

export function removeFreeDecks(doc: DatabaseDocument, ids: readonly string[]): void {
	const drop = new Set(ids);
	const before = doc.freeDecks.length;
	doc.freeDecks = doc.freeDecks.filter((d) => !drop.has(d.id));
	if (doc.freeDecks.length !== before) touch(doc);
}

// ─── Bookmarks ───────────────────────────────────────────────────────────────

export function findBookmark(
	doc: DatabaseDocument,
	service: HostedService,
	id: string
): ProfileBookmark | undefined {
	return doc.bookmarks.find((b) => b.service === service && b.id === id);
}

/** Keep a link, unless it is kept already. */
export function addBookmark(doc: DatabaseDocument, bookmark: ProfileBookmark): void {
	if (findBookmark(doc, bookmark.service, bookmark.id)) return;
	doc.bookmarks.push(bookmark);
	touch(doc);
}

export function removeBookmark(doc: DatabaseDocument, service: HostedService, id: string): void {
	const before = doc.bookmarks.length;
	doc.bookmarks = doc.bookmarks.filter((b) => b.service !== service || b.id !== id);
	if (doc.bookmarks.length !== before) touch(doc);
}

/** Whether two subjects label a bookmark the same. */
export function sameBookmarkSubject(a: ProfileSubject, b: ProfileSubject): boolean {
	return JSON.stringify(a) === JSON.stringify(b);
}

/** Label a bookmark with who its profile showed at the latest download. Changes the document only
 *  when that differs, so a visit that finds the same profile leaves nothing to save. */
export function relabelBookmark(
	doc: DatabaseDocument,
	service: HostedService,
	id: string,
	subject: ProfileSubject
): void {
	const bookmark = findBookmark(doc, service, id);
	if (!bookmark || sameBookmarkSubject(bookmark.subject, subject)) return;
	bookmark.subject = subject;
	touch(doc);
}

// ─── Parsing ─────────────────────────────────────────────────────────────────

function isDatabaseDocument(value: unknown): value is DatabaseDocument {
	if (typeof value !== 'object' || value === null) return false;
	const v = value as Record<string, unknown>;
	return (
		typeof v.formatVersion === 'number' &&
		typeof v.owner === 'object' &&
		v.owner !== null &&
		['players', 'playGroups', 'campaigns', 'standalones', 'freeDecks', 'bookmarks'].every((list) =>
			Array.isArray(v[list])
		)
	);
}

/** Validate a stored/opened value as a current-format document. Throws a `DatabaseError` for
 *  anything else. */
export function parseDatabaseDocument(value: unknown): DatabaseDocument {
	if (!isDatabaseDocument(value)) {
		throw new DatabaseError('database-unrecognized');
	}
	if (value.formatVersion !== DATABASE_FORMAT_VERSION) {
		throw new DatabaseError('database-version', {
			found: value.formatVersion,
			expected: DATABASE_FORMAT_VERSION
		});
	}
	normalizeDisplay(value.campaigns);
	normalizeDisplay(value.standalones);
	return value;
}

/** The same normalizing for records arriving from a file. */
export const normalizeRecordDisplay = normalizeDisplay;
