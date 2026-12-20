/**
 * The Database document and the pure operations on it. Operations mutate the passed document in
 * place (a `$state` proxy in the app, a plain object in tests) and stamp `updatedAt`.
 */
import * as m from '$lib/paraglide/messages.js';

import { readDeckTrauma, type DeckTrauma } from '$lib/campaign/decks/deck-trauma';
import { standaloneSetup } from '@5argon/arkham-campaign-data';
import { mlaSeason } from '@5argon/arkham-mla';
import { RESERVED } from '$lib/campaign/records/recorded-state';
import { playedWithInstructions } from '$lib/campaign/standalones/standalone-setup';
import type { ProfileSubject } from '$lib/profile/profile-types';
import type { HostedService } from '$lib/viewer/hosted-source';
import { DatabaseError } from './errors';
import type { ProfileCache } from './profile-cache';
import { campaignName } from './record-names';
import { keptRefractions } from '$lib/campaign/records/ultimatums-boons';
import { generateUniquePlayerCode, normalizePlayerCode } from './player-code';

/** Bumped only on a breaking change to this document's shape. */
export const DATABASE_FORMAT_VERSION = 1;

/** Portrait card for a person created without one. */
const DEFAULT_ICON = '01001';

export type Difficulty = 'easy' | 'standard' | 'hard' | 'expert';

/**
 * The head count a campaign is considered to have: `'auto'` = participants clamped to 4, a number
 * overrides it, `'unspecified'` = none. With one participant it is a solo play, always 1; the setting
 * is kept for when another one joins.
 */
export type PlayerCount = 'auto' | 'unspecified' | 1 | 2 | 3 | 4;

/** The concrete head count, or `null` when there is none to show. */
export function resolvePlayerCount(setting: PlayerCount, participantCount: number): number | null {
	if (participantCount === 1) return 1;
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

/** The X in "X-Handed Solo": distinct assigned deck hands. */
export function distinctHands(decks: DeckRecord[]): number {
	return new Set(decks.flatMap((d) => (d.hand != null ? [d.hand] : []))).size;
}

/** How many players a play counts as: a multi-handed solo with numbered hands counts as one player
 *  per hand, as the game sets it up. */
export const playersInPlay = (
	players: number | null | undefined,
	hands: number | undefined
): number | null => hands ?? players ?? null;

/** A multi-handed solo's hands once two or more are numbered on its decks; undefined otherwise. */
export function numberedHands(
	multiHanded: boolean | undefined,
	decks: DeckRecord[]
): number | undefined {
	if (!multiHanded) return undefined;
	const hands = distinctHands(decks);
	return hands >= 2 ? hands : undefined;
}

// ─── Entities ────────────────────────────────────────────────────────────────

/** A player of the database. `playerCode` (`XXX-XXX-XXX`) is the cross-file join key. */
export interface LocalPlayer {
	playerCode: string;
	name: string;
	/** Card code used as the portrait. */
	iconCardCode: string;
	/** Marked as frequent: listed before the others everywhere, and the only ones shown in the
	 *  players list until the rest are asked for. */
	starred?: true;
	/** The players and play groups whose profiles go along in this one's; read it through
	 *  `subProfileCodes`. */
	subProfiles?: string[];
}

/** A named group of roster members with its own combined profile; never recorded onto a campaign. */
export interface LocalPlayGroup {
	playerCode: string;
	name: string;
	memberCodes: string[];
	/** The players and other play groups whose profiles go along in this one's; read it through
	 *  `subProfileCodes`. */
	subProfiles?: string[];
}

/** A baked snapshot of who played. A player code outside the file's roster is a frozen guest. */
export interface CampaignParticipant {
	playerCode: string;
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
	/** Participant player code, or null when unassigned. */
	ownerCode: string | null;
	investigator: DeckInvestigator;
	/** Ascending `sequenceIndex`. */
	versions: DeckVersion[];
	/** Hand number (1–4) in a multi-handed solo play. */
	hand?: number;
	/** What the campaign did to the investigator, when recorded: trauma and how it took them out. */
	trauma?: DeckTrauma;
	/** Epic Campaign Mode: the same investigator as in the campaign before is a new one, not the one
	 *  carried on. Absent, a deck of the investigator the campaign before had, who survived it, is them
	 *  carried on. */
	epicFresh?: true;
	/** The experience the investigator earned in this campaign, when the deck's versions don't tell
	 *  all of it (the last scenario's often has no version). Epic Campaign Mode adds it to the total. */
	experienceEarned?: number;
}

/**
 * A deck chain recorded without a campaign: decks imported on their own, or one play of an
 * investigator remembered without its deck (no versions). It counts toward its owner's deck
 * statistics only, never toward anything a campaign log decides.
 */
export interface FreeDeckRecord {
	id: string;
	/** A roster member, or null for a deck no player has: kept, counted toward no profile. */
	ownerCode: string | null;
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

/** A note kept for an achievement: a tally's count, or how a campaign-wide rule is going. */
export type AchievementTracker = number | 'attempting' | 'failed';

/** Whether the record is listed on the profile (calendar, campaigns played). Hidden, its decks name
 *  it without its title, as a stripped name does; its stats aggregate either way. */
export type DisplayInProfile = 'visible' | 'hidden';

export interface CampaignRecord {
	id: string;
	title: string;
	/** kohaku `Campaign` value, e.g. "notz"; empty for an unspecified campaign. */
	campaignCode: string;
	difficulty: Difficulty;
	playerCount: PlayerCount;
	/** One person piloted several decks; only meaningful when the resolved count is 1. */
	multiHanded?: boolean;
	/** Remembered only by how it ended: the editor offers its ending in place of the log and the
	 *  Extra tab, and `logs` holds only the chaos bag and the ending. Campaigns only. */
	endingOnly?: true;
	/** While Ending only is on: the log (without the chaos bag) and the linked log as they were, kept
	 *  unread until it is turned off. Absent when there was nothing to keep. */
	fullLog?: { logs: CampaignLogEntry[]; linkedLog?: CampaignLogEntry[] };
	draft: boolean;
	displayInProfile: DisplayInProfile;
	/** ms since epoch. */
	startDate: number | null;
	/** ms since epoch. */
	finishDate: number | null;
	createdAt: number;
	updatedAt: number;
	participants: CampaignParticipant[];
	decks: DeckRecord[];
	logs: CampaignLogEntry[];
	/** The Dream-Eaters Linked Campaign Log: entries transcribed from the sibling campaign. */
	linkedLog?: CampaignLogEntry[];
	manualAchievements: ManualAchievement[];
	/** Notes for achievements, by achievement id. A tally that reaches its goal earns its achievement,
	 *  and the profile shows the highest count. Nothing reads a rule's note. */
	achievementTrackers?: Record<string, AchievementTracker>;
	/** The one photo attached: its id in the browser's attachment store, where the AVIF is kept apart
	 *  from the document. */
	photo?: string;
	/** The Ultimatums picked: kohaku `Ultimatum` ids and the campaign's own ultimatum-type
	 *  `Refraction` ids. Absent for none. Compile Settings can count Orthodoxy on top. */
	ultimatums?: string[];
	/** The Boons picked: kohaku `Boon` ids and the campaign's own boon-type `Refraction` ids. Absent
	 *  for none. */
	boons?: string[];
}

/**
 * One scenario played standalone. `campaignCode` names the campaign-data catalogue to load:
 * `'side'` for a Scenario Pack, else the host campaign.
 */
export interface StandaloneRecord extends CampaignRecord {
	source: 'pack' | 'campaign';
	/** campaign-data scenario id within that catalogue. */
	scenario: string;
	/** Played as a Major League Arkham round. */
	majorLeagueArkham?: StandaloneMla;
}

/**
 * An MLA run: a Major League Arkham round played at home, which one and the points each of its
 * scoring metrics gave. Its final score is the sum of the points.
 */
export interface StandaloneMla {
	season: number;
	/** `@5argon/arkham-mla` match id (`rr1`, `finals-2`). */
	match: string;
	/** Points by metric id. A metric left out gave none. */
	points: Record<string, number>;
}

export interface DatabaseDocument {
	formatVersion: number;
	createdAt: number;
	updatedAt: number;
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
	/** Epic Campaigns, each grouping campaigns of `campaigns`; absent while there is none. */
	epics?: EpicRecord[];
}

/**
 * An Epic Campaign (Epic Campaign Mode): campaigns played one after another as one, the investigators
 * who survive one carried into the next. Its campaigns stay in `campaigns` like any other; this names
 * them in order with what they share. It starts with its first campaign and grows one campaign at a
 * time after its last, so archived campaigns can't be joined into one afterwards.
 */
export interface EpicRecord {
	id: string;
	/** The name every campaign of it shows; written to each campaign's `title` too. */
	title: string;
	/** Its campaigns, the first first. A campaign is in one epic at most. */
	campaignIds: string[];
	/** The Ultimatums and Boons the whole epic is played with, as a campaign's. Its campaigns keep
	 *  none of their own. */
	ultimatums?: string[];
	boons?: string[];
	createdAt: number;
	updatedAt: number;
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
	playerCode: string;
	name: string;
	iconCardCode?: string;
}): CampaignParticipant {
	return {
		playerCode: person.playerCode,
		name: person.name,
		iconCardCode: person.iconCardCode || DEFAULT_ICON
	};
}

/** A JSON-pure copy (a `$state` proxy cannot be structured-cloned) without the derived cache, which
 *  is left out before copying: it is the largest part, and reading it through the proxy is slow. */
export function toPlainDocument(doc: DatabaseDocument): DatabaseDocument {
	// eslint-disable-next-line @typescript-eslint/no-unused-vars
	const { profileCache, ...rest } = doc;
	return JSON.parse(JSON.stringify(rest)) as DatabaseDocument;
}

/** The title a new record gets for a campaign code. */
export function defaultCampaignTitle(campaignCode: string): string {
	return campaignCode ? campaignName(campaignCode) : m.archive_campaign_unspecified_title();
}

/** A new database, with nobody in it yet. */
export function createEmptyDatabase(): DatabaseDocument {
	const ts = now();
	return {
		formatVersion: DATABASE_FORMAT_VERSION,
		createdAt: ts,
		updatedAt: ts,
		players: [],
		playGroups: [],
		campaigns: [],
		standalones: [],
		freeDecks: [],
		bookmarks: []
	};
}

// ─── Roster ──────────────────────────────────────────────────────────────────

/** The players, starred first, each part in roster order. Every list of players follows this
 *  order. */
export function allPlayers(doc: DatabaseDocument): LocalPlayer[] {
	return [...doc.players.filter((p) => p.starred), ...doc.players.filter((p) => !p.starred)];
}

/** 1 a starred player, 2 another player, 3 anyone off the roster. */
export function rosterTier(doc: DatabaseDocument, playerCode: string): number {
	const player = doc.players.find((p) => p.playerCode === playerCode);
	if (!player) return 3;
	return player.starred ? 1 : 2;
}

export function rosterCodes(doc: DatabaseDocument): Set<string> {
	return new Set(allPlayers(doc).map((p) => p.playerCode));
}

export function rosterByCode(doc: DatabaseDocument): Map<string, LocalPlayer> {
	return new Map(allPlayers(doc).map((p) => [p.playerCode, p]));
}

/** Campaigns and standalone plays. */
export function allRecords(doc: DatabaseDocument): CampaignRecord[] {
	return [...doc.campaigns, ...doc.standalones];
}

export function findPlayer(doc: DatabaseDocument, playerCode: string): LocalPlayer | undefined {
	return allPlayers(doc).find((p) => p.playerCode === playerCode);
}

/** A roster member resolves live; anyone else shows their frozen snapshot as a guest. */
export function resolveParticipant(
	doc: DatabaseDocument,
	p: CampaignParticipant
): CampaignParticipant & { isGuest: boolean } {
	const member = findPlayer(doc, p.playerCode);
	const shown = member ?? p;
	return {
		playerCode: shown.playerCode,
		name: shown.name,
		iconCardCode: shown.iconCardCode,
		isGuest: !member
	};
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
			const member = roster.get(p.playerCode);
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
	bakeFromRoster(allRecords(doc), rosterByCode(doc));
}

/** Roster members in {@link allPlayers} order, then guests (stable). */
export function sortParticipants(
	doc: DatabaseDocument,
	participants: CampaignParticipant[]
): CampaignParticipant[] {
	const order = new Map(allPlayers(doc).map((p, i) => [p.playerCode, i]));
	const rank = (playerCode: string) => order.get(playerCode) ?? Number.MAX_SAFE_INTEGER;
	return participants
		.map((p, i) => ({ p, i }))
		.sort((a, b) => rank(a.p.playerCode) - rank(b.p.playerCode) || a.i - b.i)
		.map((x) => x.p);
}

/** Decks grouped by owner in the (already sorted) participant order; unassigned last. */
export function sortDecksByParticipants(
	sortedParticipants: CampaignParticipant[],
	decks: DeckRecord[]
): DeckRecord[] {
	const pos = new Map(sortedParticipants.map((p, i) => [p.playerCode, i]));
	const rank = (playerCode: string | null) =>
		(playerCode != null ? pos.get(playerCode) : undefined) ?? Number.MAX_SAFE_INTEGER;
	return decks
		.map((d, i) => ({ d, i }))
		.sort((a, b) => rank(a.d.ownerCode) - rank(b.d.ownerCode) || a.i - b.i)
		.map((x) => x.d);
}

/** Add a player with a new player code, or with `playerCode` when they have one. Throws when that
 *  code is not valid or someone here holds it: check it first with {@link checkPlayerCode}. */
export function addPlayer(
	doc: DatabaseDocument,
	fields: { name: string; iconCardCode?: string; playerCode?: string }
): LocalPlayer {
	let playerCode = generateUniquePlayerCode(doc);
	if (fields.playerCode) {
		const check = checkPlayerCode(doc, fields.playerCode);
		if (!check.ok) throw new Error(`Player code ${fields.playerCode} is ${check.reason}`);
		playerCode = check.playerCode;
	}
	const player = snapshot({ ...fields, playerCode });
	doc.players.push(player);
	touch(doc);
	return player;
}

/** Edit a player and write through to their snapshots. */
export function updatePlayer(
	doc: DatabaseDocument,
	playerCode: string,
	fields: Partial<Pick<LocalPlayer, 'name' | 'iconCardCode'>>
): void {
	const player = findPlayer(doc, playerCode);
	if (!player) return;
	if (fields.name !== undefined) player.name = fields.name;
	if (fields.iconCardCode !== undefined) player.iconCardCode = fields.iconCardCode;
	const ts = now();
	for (const c of bakeFromRoster(allRecords(doc), new Map([[playerCode, player]])))
		c.updatedAt = ts;
	doc.updatedAt = ts;
}

/** Star or unstar a player as frequent. */
export function setPlayerStarred(
	doc: DatabaseDocument,
	playerCode: string,
	starred: boolean
): void {
	const player = doc.players.find((p) => p.playerCode === playerCode);
	if (!player || !!player.starred === starred) return;
	if (starred) player.starred = true;
	else delete player.starred;
	touch(doc);
}

/**
 * Remove a player. Their snapshots are refreshed first so they freeze as a guest with current values;
 * their campaign decks keep the player code. Their free decks go with them, or to No Player.
 */
export function removePlayer(
	doc: DatabaseDocument,
	playerCode: string,
	/** Their detached decks go to No Player instead of out of the database. */
	keepDetachedDecks = false
): void {
	const member = findPlayer(doc, playerCode);
	if (!member) return;
	const ts = now();
	for (const c of bakeFromRoster(allRecords(doc), new Map([[playerCode, member]])))
		c.updatedAt = ts;
	doc.players = doc.players.filter((p) => p.playerCode !== playerCode);
	for (const g of doc.playGroups) g.memberCodes = g.memberCodes.filter((m) => m !== playerCode);
	dropSubProfile(doc, playerCode);
	if (keepDetachedDecks) {
		for (const d of doc.freeDecks) if (d.ownerCode === playerCode) d.ownerCode = null;
	} else doc.freeDecks = doc.freeDecks.filter((d) => d.ownerCode !== playerCode);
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
 * Every guest of the database's records, once per player code: anyone recorded as a participant who is not a
 * player here. Each shows as in their latest record. Most recently played first.
 */
export function pastGuests(doc: DatabaseDocument): PastGuest[] {
	const roster = rosterCodes(doc);
	const groups = new Set(doc.playGroups.map((g) => g.playerCode));
	const byPlayerCode = new Map<string, PastGuest & { at: number }>();
	for (const r of allRecords(doc)) {
		const at = r.finishDate ?? r.startDate ?? r.createdAt;
		for (const p of r.participants) {
			if (roster.has(p.playerCode) || groups.has(p.playerCode)) continue;
			const seen = byPlayerCode.get(p.playerCode);
			const dated = r.finishDate ?? r.startDate;
			if (!seen) {
				byPlayerCode.set(p.playerCode, { ...snapshot(p), plays: 1, lastPlayed: dated, at });
				continue;
			}
			seen.plays++;
			if (dated != null && (seen.lastPlayed == null || dated > seen.lastPlayed))
				seen.lastPlayed = dated;
			if (at > seen.at) Object.assign(seen, snapshot(p), { at });
		}
	}
	return [...byPlayerCode.values()]
		.sort(
			(a, b) =>
				(b.lastPlayed ?? -Infinity) - (a.lastPlayed ?? -Infinity) || a.name.localeCompare(b.name)
		)
		.map(({ at: _at, ...g }) => g);
}

/**
 * Make a guest a player of this database, keeping their player code, so every record they played in is
 * theirs. They take the name and icon of their latest record, which is written through to the rest.
 */
export function promoteGuest(doc: DatabaseDocument, playerCode: string): LocalPlayer | undefined {
	const guest = pastGuests(doc).find((g) => g.playerCode === playerCode);
	if (!guest) return undefined;
	const player: LocalPlayer = { playerCode, name: guest.name, iconCardCode: guest.iconCardCode };
	doc.players.push(player);
	const ts = now();
	for (const c of bakeFromRoster(allRecords(doc), new Map([[playerCode, player]])))
		c.updatedAt = ts;
	doc.updatedAt = ts;
	return player;
}

// ─── Player codes ────────────────────────────────────────────────────────────

/** Who holds a player code in this database. */
export interface PlayerCodeHolder {
	kind: 'player' | 'group' | 'guest';
	name: string;
}

export function playerCodeHolder(
	doc: DatabaseDocument,
	playerCode: string
): PlayerCodeHolder | null {
	const player = findPlayer(doc, playerCode);
	if (player) return { kind: 'player', name: player.name };
	const group = findPlayGroup(doc, playerCode);
	if (group) return { kind: 'group', name: group.name };
	const guest = pastGuests(doc).find((g) => g.playerCode === playerCode);
	if (guest) return { kind: 'guest', name: guest.name };
	return null;
}

export type PlayerCodeCheck =
	| { ok: true; playerCode: string }
	| { ok: false; reason: 'invalid' }
	| { ok: false; reason: 'taken'; holder: PlayerCodeHolder };

/** Typed input as a code `self` can take: valid, and held by no one else in `doc`. Without a
 *  database only the shape is checked. */
export function checkPlayerCode(
	doc: DatabaseDocument | null,
	raw: string,
	self?: string
): PlayerCodeCheck {
	const playerCode = normalizePlayerCode(raw);
	if (!playerCode) return { ok: false, reason: 'invalid' };
	const holder = doc && playerCode !== self ? playerCodeHolder(doc, playerCode) : null;
	return holder ? { ok: false, reason: 'taken', holder } : { ok: true, playerCode };
}

/**
 * Give a player or a guest another player code. Every record, deck, play group
 * and sub-profile follows. Changes nothing and returns false when the code is not valid, someone
 * else here holds it, or `from` is no player or guest.
 */
export function changePlayerCode(doc: DatabaseDocument, from: string, raw: string): boolean {
	const kind = playerCodeHolder(doc, from)?.kind;
	if (kind !== 'player' && kind !== 'guest') return false;
	const check = checkPlayerCode(doc, raw, from);
	if (!check.ok) return false;
	const to = check.playerCode;
	if (to === from) return true;
	const swap = (code: string) => (code === from ? to : code);
	const ts = now();
	const player = findPlayer(doc, from);
	if (player) player.playerCode = to;
	for (const h of subProfileHosts(doc)) if (h.subProfiles) h.subProfiles = h.subProfiles.map(swap);
	for (const g of doc.playGroups) g.memberCodes = g.memberCodes.map(swap);
	for (const r of allRecords(doc)) {
		let hit = false;
		for (const p of r.participants) {
			if (p.playerCode !== from) continue;
			p.playerCode = to;
			hit = true;
		}
		for (const d of r.decks) {
			if (d.ownerCode !== from) continue;
			d.ownerCode = to;
			hit = true;
		}
		if (hit) r.updatedAt = ts;
	}
	for (const d of doc.freeDecks) if (d.ownerCode) d.ownerCode = swap(d.ownerCode);
	doc.updatedAt = ts;
	return true;
}

// ─── Play groups ─────────────────────────────────────────────────────────────

export function findPlayGroup(
	doc: DatabaseDocument,
	playerCode: string
): LocalPlayGroup | undefined {
	return doc.playGroups.find((g) => g.playerCode === playerCode);
}

/** Roster player codes only, de-duplicated, order kept. */
function sanitizeMembers(doc: DatabaseDocument, memberCodes: string[]): string[] {
	const roster = rosterCodes(doc);
	return [...new Set(memberCodes)].filter((playerCode) => roster.has(playerCode));
}

export function createPlayGroup(
	doc: DatabaseDocument,
	fields: { name: string; memberCodes?: string[] }
): LocalPlayGroup {
	const group: LocalPlayGroup = {
		playerCode: generateUniquePlayerCode(doc),
		name: fields.name,
		memberCodes: sanitizeMembers(doc, fields.memberCodes ?? [])
	};
	doc.playGroups.push(group);
	touch(doc);
	return group;
}

export function updatePlayGroup(
	doc: DatabaseDocument,
	playerCode: string,
	fields: Partial<Pick<LocalPlayGroup, 'name' | 'memberCodes'>>
): void {
	const g = findPlayGroup(doc, playerCode);
	if (!g) return;
	if (fields.name !== undefined) g.name = fields.name;
	if (fields.memberCodes !== undefined) g.memberCodes = sanitizeMembers(doc, fields.memberCodes);
	touch(doc);
}

export function removePlayGroup(doc: DatabaseDocument, playerCode: string): void {
	const before = doc.playGroups.length;
	doc.playGroups = doc.playGroups.filter((g) => g.playerCode !== playerCode);
	if (doc.playGroups.length === before) return;
	dropSubProfile(doc, playerCode);
	touch(doc);
}

// ─── Sub-profiles ────────────────────────────────────────────────────────────

/** The player codes of everyone whose profile can go along in a player's or a play group's: the play
 *  groups, then the players, itself left out. */
export function subProfileChoices(doc: DatabaseDocument, playerCode: string): string[] {
	return [...doc.playGroups, ...allPlayers(doc)].flatMap((s) =>
		s.playerCode === playerCode ? [] : [s.playerCode]
	);
}

/** The players and play groups, every one of which can host sub-profiles. */
function subProfileHosts(doc: DatabaseDocument): (LocalPlayer | LocalPlayGroup)[] {
	return [...allPlayers(doc), ...doc.playGroups];
}

const subProfileHost = (doc: DatabaseDocument, playerCode: string) =>
	findPlayer(doc, playerCode) ?? findPlayGroup(doc, playerCode);

/** The sub-profiles of a player or a play group, in the order they were offered. */
export function subProfileCodes(doc: DatabaseDocument, playerCode: string): string[] {
	const picked = subProfileHost(doc, playerCode)?.subProfiles ?? [];
	return subProfileChoices(doc, playerCode).filter((u) => picked.includes(u));
}

export function setSubProfiles(
	doc: DatabaseDocument,
	playerCode: string,
	subProfiles: readonly string[]
): void {
	const host = subProfileHost(doc, playerCode);
	if (!host) return;
	const picked = subProfileChoices(doc, playerCode).filter((u) => subProfiles.includes(u));
	if (picked.length) host.subProfiles = picked;
	else delete host.subProfiles;
	touch(doc);
}

/** Someone removed is nobody's sub-profile any more. */
function dropSubProfile(doc: DatabaseDocument, playerCode: string): void {
	for (const h of subProfileHosts(doc)) {
		if (!h.subProfiles?.includes(playerCode)) continue;
		h.subProfiles = h.subProfiles.filter((u) => u !== playerCode);
		if (!h.subProfiles.length) delete h.subProfiles;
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

/** A record nobody is in yet. Players usually archive at the end, so it finishes today. */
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
		participants: [],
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
		majorLeagueArkham?: { season: number; match: string };
		/** The chaos bag it is played with (token code → count), recorded as its final bag. */
		chaosBag?: Record<string, number>;
	}
): StandaloneRecord {
	const standalone: StandaloneRecord = {
		...newRecord(doc, input),
		source: input.source,
		scenario: input.scenario,
		...(input.majorLeagueArkham
			? { majorLeagueArkham: { ...input.majorLeagueArkham, points: {} } }
			: {})
	};
	if (input.chaosBag)
		standalone.logs = Object.entries(input.chaosBag).map(([key, n]) => ({
			key,
			section: RESERVED.chaosBag,
			args: [{ type: 'number' as const, value: String(n) }]
		}));
	doc.standalones.push(standalone);
	doc.updatedAt = standalone.updatedAt;
	return standalone;
}

/** An MLA run's final score: the sum of its metrics' points. */
export function mlaRunScore(mla: Pick<StandaloneMla, 'points'>): number {
	return Object.values(mla.points).reduce((a, b) => a + b, 0);
}

/** Set the points one metric of an MLA run gave; 0 clears it. */
export function updateStandaloneMla(
	doc: DatabaseDocument,
	id: string,
	change: { metric: string; points: number }
): void {
	editRecord(doc, id, (c) => {
		const mla = isStandaloneRecord(c) ? c.majorLeagueArkham : undefined;
		if (!mla) return false;
		const points = change.points || undefined;
		if (mla.points[change.metric] === points) return false;
		if (points === undefined) delete mla.points[change.metric];
		else mla.points[change.metric] = points;
	});
}

/**
 * A standalone played with its scenario's Standalone Mode Instructions, when they offer one
 * difficulty, is played at it, even one saved before they were known. Played without them, any
 * difficulty goes. Changes only what differs; true when anything did.
 */
export function settleStandaloneDifficulties(doc: DatabaseDocument): boolean {
	let changed = false;
	for (const s of doc.standalones) {
		if (!playedWithInstructions(s.logs)) continue;
		const offered = standaloneSetup(s.campaignCode, s.scenario)?.difficulties ?? [];
		const only = offered.length === 1 ? (offered[0] as Difficulty) : null;
		if (only && s.difficulty !== only) {
			s.difficulty = only;
			changed = true;
		}
	}
	return changed;
}

/**
 * An MLA run is played by 2 investigators, so its player count follows who owns its 2 decks: two
 * owners are 2 players, one owner is a two-handed solo. Until it has exactly 2 owned decks among at
 * most 2 players, its count is the plain one. Changes only what differs; true when anything did.
 */
export function settleMlaRuns(doc: DatabaseDocument): boolean {
	let changed = false;
	for (const s of doc.standalones) {
		if (!s.majorLeagueArkham) continue;
		// It is played at its season's difficulty.
		const difficulty = mlaSeason(s.majorLeagueArkham.season)?.db.difficulty;
		if (difficulty && s.difficulty !== difficulty) {
			s.difficulty = difficulty;
			changed = true;
		}
		const owners = s.decks.map((d) => d.ownerCode);
		const settled =
			s.participants.length <= 2 && owners.length === 2 && owners.every((o) => o !== null);
		const solo = settled && owners[0] === owners[1];
		const playerCount: PlayerCount = !settled ? 'auto' : solo ? 1 : 2;
		if (s.playerCount !== playerCount) {
			s.playerCount = playerCount;
			changed = true;
		}
		if ((s.multiHanded === true) !== solo) {
			if (solo) s.multiHanded = true;
			else delete s.multiHanded;
			changed = true;
		}
	}
	return changed;
}

/** Remove a campaign or standalone by id; an Epic Campaign left without campaigns goes too. */
export function removeRecord(doc: DatabaseDocument, id: string): void {
	const before = doc.campaigns.length + doc.standalones.length;
	doc.campaigns = doc.campaigns.filter((c) => c.id !== id);
	doc.standalones = doc.standalones.filter((s) => s.id !== id);
	if (doc.campaigns.length + doc.standalones.length !== before) {
		settleEpics(doc);
		touch(doc);
	}
}

// ─── Epic Campaigns ──────────────────────────────────────────────────────────

/** The Epic Campaign a campaign is in. */
export function epicOf(doc: DatabaseDocument, campaignId: string): EpicRecord | undefined {
	return doc.epics?.find((e) => e.campaignIds.includes(campaignId));
}

/** An Epic Campaign's campaigns that are still there, in order. */
export function epicCampaigns(doc: DatabaseDocument, epic: EpicRecord): CampaignRecord[] {
	return epic.campaignIds.flatMap((id) => doc.campaigns.find((c) => c.id === id) ?? []);
}

/** Keep the Epic Campaigns in step with the campaigns: each names only campaigns still there, a
 *  campaign in one at most, and one with no campaign left goes. Its Refractions are only those its
 *  campaigns offer, in their order. Returns whether any changed. */
export function settleEpics(doc: DatabaseDocument): boolean {
	if (!doc.epics) return false;
	let changed = false;
	const ids = new Set(doc.campaigns.map((c) => c.id));
	const taken = new Set<string>();
	for (const epic of doc.epics) {
		const kept = epic.campaignIds.filter((id) => ids.has(id) && !taken.has(id));
		kept.forEach((id) => taken.add(id));
		if (kept.length !== epic.campaignIds.length) {
			epic.campaignIds = kept;
			changed = true;
		}
	}
	const left = doc.epics.filter((e) => e.campaignIds.length > 0);
	if (left.length !== doc.epics.length) changed = true;
	for (const epic of left) {
		const kept = keptRefractions(
			epic,
			epicCampaigns(doc, epic).map((c) => c.campaignCode)
		);
		if (
			JSON.stringify(kept.ultimatums ?? []) !== JSON.stringify(epic.ultimatums ?? []) ||
			JSON.stringify(kept.boons ?? []) !== JSON.stringify(epic.boons ?? [])
		) {
			writeUltimatumsBoons(epic, { ultimatums: kept.ultimatums ?? [], boons: kept.boons ?? [] });
			changed = true;
		}
	}
	if (left.length) doc.epics = left;
	else delete doc.epics;
	return changed;
}

/** Start an Epic Campaign with its first campaign. */
export function createEpic(
	doc: DatabaseDocument,
	input: { campaignCode: string; title: string }
): CampaignRecord {
	const campaign = createCampaign(doc, input);
	const ts = campaign.createdAt;
	// Push through `doc.epics` read back, not `??=`'s value: in the browser the document is a
	// reactive proxy, and `??=` would hand back the plain array, not the one stored.
	if (!doc.epics) doc.epics = [];
	doc.epics.push({
		id: crypto.randomUUID(),
		title: input.title,
		campaignIds: [campaign.id],
		createdAt: ts,
		updatedAt: ts
	});
	return campaign;
}

/** The next campaign of an Epic Campaign, after its last: the same name, players, player count and
 *  difficulty to start. */
export function addEpicCampaign(
	doc: DatabaseDocument,
	epicId: string,
	campaignCode: string
): CampaignRecord | undefined {
	const epic = doc.epics?.find((e) => e.id === epicId);
	const last = epic && epicCampaigns(doc, epic).at(-1);
	if (!epic || !last) return undefined;
	const campaign = createCampaign(doc, {
		campaignCode,
		title: epic.title,
		difficulty: last.difficulty
	});
	campaign.participants = last.participants.map((p) => ({ ...p }));
	campaign.playerCount = last.playerCount;
	if (last.multiHanded) campaign.multiHanded = true;
	epic.campaignIds.push(campaign.id);
	epic.updatedAt = campaign.createdAt;
	return campaign;
}

/** Rename an Epic Campaign, and each of its campaigns with it. */
export function renameEpic(doc: DatabaseDocument, epicId: string, title: string): void {
	const epic = doc.epics?.find((e) => e.id === epicId);
	if (!epic) return;
	epic.title = title;
	for (const c of epicCampaigns(doc, epic)) {
		c.title = title;
		c.updatedAt = now();
	}
	epic.updatedAt = now();
	touch(doc);
}

/** The Ultimatums and Boons a whole Epic Campaign is played with. */
export function setEpicUltimatumsBoons(
	doc: DatabaseDocument,
	epicId: string,
	picked: { ultimatums: string[]; boons: string[] }
): void {
	const epic = doc.epics?.find((e) => e.id === epicId);
	if (!epic) return;
	writeUltimatumsBoons(epic, picked);
	epic.updatedAt = now();
	touch(doc);
}

/** A deck of an Epic Campaign's campaign that is the same investigator as the campaign before, as a
 *  new one (`fresh`) or as the one carried on. */
export function setDeckEpicFresh(
	doc: DatabaseDocument,
	recordId: string,
	deckId: string,
	fresh: boolean
): void {
	editRecord(doc, recordId, (c) => {
		const d = c.decks.find((x) => x.id === deckId);
		if (!d) return false;
		if (fresh) d.epicFresh = true;
		else delete d.epicFresh;
	});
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
 * Switch a record to another campaign. Its logs, linked log, manual ticks and the old campaign's own
 * Ultimatums and Boons no longer apply, and a title still at the old campaign's default follows the
 * new campaign.
 */
export function changeCampaignCode(doc: DatabaseDocument, id: string, campaignCode: string): void {
	editRecord(doc, id, (c) => {
		if (!c.title || c.title === defaultCampaignTitle(c.campaignCode)) {
			c.title = defaultCampaignTitle(campaignCode);
		}
		c.campaignCode = campaignCode;
		c.logs = [];
		delete c.linkedLog;
		delete c.fullLog;
		c.manualAchievements = [];
		delete c.achievementTrackers;
		// Another campaign's own Ultimatums and Boons don't apply to this one.
		const kept = keptRefractions(c, [campaignCode]);
		writeUltimatumsBoons(c, { ultimatums: kept.ultimatums ?? [], boons: kept.boons ?? [] });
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

/**
 * Turn Ending only on or off. On, the log and the linked log are kept aside in `fullLog` and the log
 * holds the chaos bag and `ending`. Off, they come back beside the chaos bag. With nothing kept, the
 * picked ending stays as the log, so the rest can be filled in from there.
 */
export function setRecordEndingOnly(
	doc: DatabaseDocument,
	id: string,
	on: boolean,
	ending: CampaignLogEntry[] = []
): void {
	editRecord(doc, id, (c) => {
		if (on === (c.endingOnly === true)) return false;
		const bag = c.logs.filter((e) => e.section === RESERVED.chaosBag);
		const rest = c.logs.filter((e) => e.section !== RESERVED.chaosBag);
		if (on) {
			const linkedLog = c.linkedLog?.length ? c.linkedLog : undefined;
			if (rest.length || linkedLog) c.fullLog = { logs: rest, ...(linkedLog && { linkedLog }) };
			c.logs = [...bag, ...cloneEntries(ending)];
			delete c.linkedLog;
			c.endingOnly = true;
		} else {
			const full = c.fullLog;
			c.logs = [...bag, ...(full ? full.logs : rest)];
			if (full?.linkedLog) c.linkedLog = full.linkedLog;
			delete c.fullLog;
			delete c.endingOnly;
		}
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

/** `null` (or a tally of 0) clears the achievement's tracker. */
export function setAchievementTracker(
	doc: DatabaseDocument,
	id: string,
	achievementId: string,
	value: AchievementTracker | null
): void {
	editRecord(doc, id, (c) => {
		const next = { ...c.achievementTrackers };
		if (value === null || value === 0) delete next[achievementId];
		else next[achievementId] = value;
		if (Object.keys(next).length) c.achievementTrackers = next;
		else delete c.achievementTrackers;
	});
}

// ─── Participants ────────────────────────────────────────────────────────────

/**
 * Add a participant by player code: a roster member bakes from the roster, anyone else is a guest with the
 * given name/icon. Returns undefined for an invalid player code; re-adding returns the existing entry.
 */
export function addParticipant(
	doc: DatabaseDocument,
	recordId: string,
	fields: { playerCode: string; name: string; iconCardCode?: string }
): CampaignParticipant | undefined {
	const playerCode = normalizePlayerCode(fields.playerCode);
	if (!playerCode) return undefined;
	const existing = findRecord(doc, recordId)?.participants.find((p) => p.playerCode === playerCode);
	if (existing) return existing;
	return editRecord(doc, recordId, (c) => {
		const entry = snapshot(findPlayer(doc, playerCode) ?? { ...fields, playerCode });
		c.participants.push(entry);
		return entry;
	});
}

/** A guest with no player code of their own gets a fresh one, so they never match anyone across files. */
export function addOneOffGuest(
	doc: DatabaseDocument,
	recordId: string,
	fields: { name: string; iconCardCode?: string }
): CampaignParticipant | undefined {
	return editRecord(doc, recordId, (c) => {
		const entry = snapshot({ ...fields, playerCode: generateUniquePlayerCode(doc) });
		c.participants.push(entry);
		return entry;
	});
}

/** Edit a participant's snapshot (what a guest shows; a roster member displays live anyway). */
export function updateParticipant(
	doc: DatabaseDocument,
	recordId: string,
	playerCode: string,
	fields: Partial<Pick<CampaignParticipant, 'name' | 'iconCardCode'>>
): void {
	editRecord(doc, recordId, (c) => {
		const p = c.participants.find((x) => x.playerCode === playerCode);
		if (!p) return false;
		if (fields.name !== undefined) p.name = fields.name;
		if (fields.iconCardCode !== undefined) p.iconCardCode = fields.iconCardCode;
	});
}

/** Remove a participant from one record; their decks there become unassigned. */
export function removeParticipant(
	doc: DatabaseDocument,
	recordId: string,
	playerCode: string
): void {
	editRecord(doc, recordId, (c) => {
		const before = c.participants.length;
		c.participants = c.participants.filter((p) => p.playerCode !== playerCode);
		if (c.participants.length === before) return false;
		for (const d of c.decks) if (d.ownerCode === playerCode) d.ownerCode = null;
	});
}

/** Owning a deck implies playing: a roster member who is not yet a participant joins. */
function ensureParticipant(doc: DatabaseDocument, c: CampaignRecord, playerCode: string): void {
	if (c.participants.some((p) => p.playerCode === playerCode)) return;
	const member = findPlayer(doc, playerCode);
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
		ownerCode?: string | null;
		investigator: DeckInvestigator | string;
		versions: DeckVersion[];
	}
): DeckRecord | undefined {
	return editRecord(doc, recordId, (c) => {
		const ownerCode = deck.ownerCode ?? null;
		if (ownerCode) ensureParticipant(doc, c, ownerCode);
		const entry: DeckRecord = {
			id: crypto.randomUUID(),
			ownerCode,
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
	ownerCode: string | null
): void {
	editRecord(doc, recordId, (c) => {
		const d = c.decks.find((x) => x.id === deckId);
		if (!d) return false;
		if (ownerCode) ensureParticipant(doc, c, ownerCode);
		d.ownerCode = ownerCode;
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

/** Records a deck's trauma and end; trauma that holds nothing clears it. */
/** The experience a deck's investigator earned in its campaign, or with null, what its versions tell. */
export function setDeckExperienceEarned(
	doc: DatabaseDocument,
	recordId: string,
	deckId: string,
	experience: number | null
): void {
	editRecord(doc, recordId, (c) => {
		const d = c.decks.find((x) => x.id === deckId);
		if (!d) return false;
		if (experience !== null && Number.isFinite(experience) && experience >= 0)
			d.experienceEarned = Math.floor(experience);
		else delete d.experienceEarned;
	});
}

export function setDeckTrauma(
	doc: DatabaseDocument,
	recordId: string,
	deckId: string,
	trauma: DeckTrauma | null
): void {
	editRecord(doc, recordId, (c) => {
		const d = c.decks.find((x) => x.id === deckId);
		if (!d) return false;
		const read = readDeckTrauma(trauma);
		if (read) d.trauma = read;
		else delete d.trauma;
	});
}

// ─── Free decks ──────────────────────────────────────────────────────────────

export function findFreeDeck(doc: DatabaseDocument, id: string): FreeDeckRecord | undefined {
	return doc.freeDecks.find((d) => d.id === id);
}

/** A roster member's free decks, or with null the ones no player has, in the order they were added. */
export function freeDecksOf(doc: DatabaseDocument, ownerCode: string | null): FreeDeckRecord[] {
	return doc.freeDecks.filter((d) => d.ownerCode === ownerCode);
}

/** Add free decks for a roster member, or with null for no player; nothing is added for anyone else. */
export function addFreeDecks(
	doc: DatabaseDocument,
	ownerCode: string | null,
	decks: {
		investigator: DeckInvestigator | string;
		versions: DeckVersion[];
		date?: number | null;
	}[]
): FreeDeckRecord[] {
	if ((ownerCode !== null && !findPlayer(doc, ownerCode)) || decks.length === 0) return [];
	const ts = now();
	const added = decks.map((deck): FreeDeckRecord => ({
		id: crypto.randomUUID(),
		ownerCode,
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

/** Move a free deck to another roster member or to no player, or change when it was played. */
export function updateFreeDeck(
	doc: DatabaseDocument,
	id: string,
	fields: { ownerCode?: string | null; date?: number | null }
): void {
	const deck = findFreeDeck(doc, id);
	if (!deck) return;
	if (fields.ownerCode !== undefined) {
		if (fields.ownerCode !== null && !findPlayer(doc, fields.ownerCode)) return;
		deck.ownerCode = fields.ownerCode;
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

/**
 * Move free decks into a record. Each keeps its player when they play in the record, and has none
 * otherwise. A standalone keeps only a deck's latest version. Investigator-only ones stay detached.
 * Returns how many came in, and how many of them lost versions.
 */
export function attachFreeDecks(
	doc: DatabaseDocument,
	recordId: string,
	ids: readonly string[],
	singleDeck: boolean
): { attached: number; trimmed: number } {
	const record = findRecord(doc, recordId);
	if (!record) return { attached: 0, trimmed: 0 };
	const playing = new Set(record.participants.map((p) => p.playerCode));
	let trimmed = 0;
	const taken: string[] = [];
	for (const id of ids) {
		const free = findFreeDeck(doc, id);
		// An investigator-only detached deck is a play of its own, never attached.
		if (!free || free.versions.length === 0) continue;
		const all = [...free.versions].sort((a, b) => a.sequenceIndex - b.sequenceIndex);
		const latest = all.at(-1);
		const versions =
			singleDeck && latest && all.length > 1 ? [{ ...latest, sequenceIndex: 0 }] : all;
		if (versions.length < all.length) trimmed++;
		addDeck(doc, recordId, {
			ownerCode: free.ownerCode && playing.has(free.ownerCode) ? free.ownerCode : null,
			investigator: free.investigator,
			versions
		});
		taken.push(id);
	}
	removeFreeDecks(doc, taken);
	return { attached: taken.length, trimmed };
}

/** Take a deck out of a record and keep it as a detached deck of no player, dated as the record. */
export function detachDeck(
	doc: DatabaseDocument,
	recordId: string,
	deckId: string
): FreeDeckRecord | undefined {
	const record = findRecord(doc, recordId);
	const deck = record?.decks.find((d) => d.id === deckId);
	if (!record || !deck) return undefined;
	removeDeck(doc, recordId, deckId);
	return addFreeDecks(doc, null, [
		{
			investigator: deck.investigator,
			versions: deck.versions,
			date: record.finishDate ?? record.startDate ?? null
		}
	])[0];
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
		['players', 'playGroups', 'campaigns', 'standalones', 'freeDecks', 'bookmarks'].every((list) =>
			Array.isArray(v[list])
		)
	);
}

/** A record's photo: attach one (an attachment id), or with null take it off. Returns the id it
 *  replaced, so its AVIF can go. */
export function setRecordPhoto(
	doc: DatabaseDocument,
	id: string,
	photo: string | null
): string | undefined {
	return (
		editRecord(doc, id, (c) => {
			const previous = c.photo;
			if (photo) c.photo = photo;
			else delete c.photo;
			return previous ?? null;
		}) ?? undefined
	);
}

/** Write the Ultimatums and Boons picked, leaving out a kind with none. */
function writeUltimatumsBoons(
	holder: { ultimatums?: string[]; boons?: string[] },
	picked: { ultimatums: string[]; boons: string[] }
): void {
	if (picked.ultimatums.length) holder.ultimatums = [...picked.ultimatums];
	else delete holder.ultimatums;
	if (picked.boons.length) holder.boons = [...picked.boons];
	else delete holder.boons;
}

/** The Ultimatums and Boons a record was played with. */
export function setRecordUltimatumsBoons(
	doc: DatabaseDocument,
	id: string,
	picked: { ultimatums: string[]; boons: string[] }
): void {
	editRecord(doc, id, (c) => writeUltimatumsBoons(c, picked));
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
	return value;
}

/** A saved `.ahlifedb`: the document and its photos, each attachment id → the AVIF as base64. In the
 *  browser the photos are kept apart from the document, so an edit never rewrites them. */
export interface DatabaseFileContent {
	doc: DatabaseDocument;
	attachments: Record<string, string>;
}

/** Read an opened `.ahlifedb` into the document and its photos. A record keeps its photo only when
 *  the file has it, and only the photos a record has are kept. Throws a `DatabaseError` for anything
 *  that isn't a current-format file. */
export function readDatabaseFile(value: unknown): DatabaseFileContent {
	parseDatabaseDocument(value);
	const { attachments, ...rest } = value as DatabaseDocument & { attachments?: unknown };
	if (
		!attachments ||
		typeof attachments !== 'object' ||
		Array.isArray(attachments) ||
		Object.values(attachments).some((v) => typeof v !== 'string')
	) {
		throw new DatabaseError('database-unrecognized');
	}
	const stored = attachments as Record<string, string>;
	const doc = rest as DatabaseDocument;
	const kept: Record<string, string> = {};
	for (const r of allRecords(doc)) {
		if (r.photo && stored[r.photo]) kept[r.photo] = stored[r.photo];
		else delete r.photo;
	}
	return { doc, attachments: kept };
}
