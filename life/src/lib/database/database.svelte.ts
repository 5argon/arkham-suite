/**
 * The reactive database store: the in-memory `DatabaseDocument` plus mutation methods that apply
 * the pure operations in `document.ts` and schedule a debounced write through the adapter.
 * Writing to browser storage is "persisting"; "saving" is the `.ahlifedb` file.
 */
import {
	DEFAULT_PROFILE_SETTINGS,
	layoutsShown,
	resolveProfileSettings,
	type ProfileSettings
} from '$lib/campaign/profile/profile-settings';
import type { DeckTrauma } from '$lib/campaign/decks/deck-trauma';
import type { ProfilePayload, ProfileSubject } from '$lib/profile/profile-types';
import type { HostedSource } from '$lib/viewer/hosted-source';

import type { ImportPlan } from './arkham-build-import';
import { insertSharedRecords } from './campaign-share';
import {
	makeCompiledProfileFile,
	type CompiledPayloads,
	type CompiledProfileFile
} from './compiled-profile';
import { parseSubjectKey, soloSubjectKey, type SoloView } from '$lib/profile/play-mode';
import * as ops from './document';
import type {
	CampaignLogEntry,
	CampaignParticipant,
	CampaignRecord,
	DatabaseDocument,
	DeckInvestigator,
	DeckRecord,
	DeckVersion,
	Difficulty,
	EpicRecord,
	FreeDeckRecord,
	LocalPlayer,
	LocalPlayGroup,
	ManualAchievement,
	AchievementTracker,
	ProfileBookmark,
	RecordGeneralFields,
	StandaloneRecord
} from './document';
import { majorLeagueArkham } from '$lib/features';
import { errorMessage } from './error-message';
import { DatabaseError } from './errors';
import { saveCompiledProfile, saveDatabase, saveUnreadableDatabase } from './export';
import type { PersistenceAdapter } from './persistence';
import { ACCOUNT_SUBJECT, CACHE_VERSION, type SubjectCache } from './profile-cache';
import {
	assemblePayload,
	buildCardsSegmentFor,
	buildLogsSegmentFor,
	buildMetaSegmentFor,
	buildSubjectIdentity,
	buildSubjectPayload,
	segmentSignatures,
	subjectMemberCodes
} from './profile-local';
import { saveStatus, type DatabaseFile } from './save-status.svelte';
import { databaseFile, type WritableFileHandle } from './database-file.svelte';
import {
	base64ToPhoto,
	forgetPhotoUrl,
	forgetPhotoUrls,
	photoToBase64
} from '$lib/photo/photo-store';
import {
	clearSnapshots,
	deleteSnapshotsFor,
	loadSnapshotRecord,
	recordSnapshot
} from './snapshots';

/** `error`: the stored document could not be loaded (`doc` is null). */
export type DatabaseStatus = 'empty' | 'loading' | 'ready' | 'error';

const PERSIST_DEBOUNCE_MS = 600;
const RECOMPUTE_DEBOUNCE_MS = 300;
/** How long storing one photo may take before it is given up on. */
const PHOTO_STORE_TIMEOUT_MS = 20_000;

/** The browser's storage never finished writing a photo. */
export class PhotoStoreStalled extends Error {
	override name = 'PhotoStoreStalled';
}

export class DatabaseStore {
	#adapter: PersistenceAdapter | null = null;
	#persistTimer: ReturnType<typeof setTimeout> | null = null;
	#recomputeTimer: ReturnType<typeof setTimeout> | null = null;
	/** Edits not yet written through the adapter. */
	#dirty = false;
	/** The stored value that failed to load, kept so it can be downloaded before it is replaced. */
	#unreadable: unknown = null;
	/** Whether that value was downloaded, so replacing it loses nothing. */
	#unreadableSaved = $state(false);
	/** Hydrated loaded profiles and sub-profiles by handle; null memoizes one that failed to
	 *  hydrate. */

	doc = $state<DatabaseDocument | null>(null);
	/** Unknown until `init` has read storage, so the UI never flashes the empty state. */
	status = $state<DatabaseStatus>('loading');
	/** The latest load or write failure; cleared by the next successful write. */
	lastError = $state<string | null>(null);
	profileStatus = $state<'idle' | 'updating'>('idle');

	get hasDatabase(): boolean {
		return this.doc !== null;
	}

	/** Whether the failed load left something to download. */
	get hasUnreadableCopy(): boolean {
		return this.#unreadable != null;
	}

	/** Replacing the stored database would lose a copy that was never downloaded. */
	get unreadableAtRisk(): boolean {
		return this.status === 'error' && this.#unreadable != null && !this.#unreadableSaved;
	}

	/** Attach the adapter and load the stored document. Call once, on the client. */
	async init(adapter: PersistenceAdapter): Promise<void> {
		this.#adapter = adapter;
		this.status = 'loading';
		let stored: unknown = null;
		try {
			stored = await adapter.load();
			this.doc = stored == null ? null : ops.parseDatabaseDocument(stored);
			if (this.doc) this.#settle(this.doc);
			this.status = this.doc ? 'ready' : 'empty';
			if (this.doc) this.#scheduleRecompute();
			void this.#dropUnusedPhotos();
		} catch (e) {
			this.#unreadable = stored;
			this.lastError = errorMessage(e);
			this.status = 'error';
		}
	}

	/** Refuses while a stored document that failed to load has not been dealt with. */
	#assertReplaceable(): void {
		if (this.status === 'error') {
			throw new DatabaseError('database-unreadable-pending');
		}
	}

	/** A new database with nobody in it, starting from `settings` (the questions asked before it is
	 *  created); the players are added on the Players page. */
	async createNew(settings?: Partial<ProfileSettings>): Promise<void> {
		this.#assertReplaceable();
		const doc = ops.createEmptyDatabase();
		if (settings)
			ops.setProfileSettings(doc, JSON.stringify({ ...DEFAULT_PROFILE_SETTINGS, ...settings }));
		this.#replace(doc);
		saveStatus.clear();
		await databaseFile.clear();
		await this.#dropSnapshots();
		await this.#replacePhotos({});
		await this.persistNow();
	}

	/** Adopt an opened `.ahlifedb`. The opened file is the latest save, and with a `handle` (the
	 *  browser's Open dialog) the file Save writes back into. */
	async importDocument(
		value: unknown,
		file?: DatabaseFile,
		handle?: WritableFileHandle
	): Promise<void> {
		this.#assertReplaceable();
		const { doc: parsed, attachments } = ops.readDatabaseFile(value);
		this.#replace(parsed);
		saveStatus.recordSave(parsed, file);
		await databaseFile.set(handle ?? null);
		await this.#dropSnapshots();
		await this.#replacePhotos(attachments);
		await this.persistNow();
	}

	// ─── Photos ──────────────────────────────────────────────────────────────

	/** The stored photos give way to `attachments` (id → AVIF as base64), the opened file's. */
	async #replacePhotos(attachments: Record<string, string>): Promise<void> {
		if (!this.#adapter) return;
		forgetPhotoUrls();
		await this.#adapter.clearAttachments();
		for (const [id, base64] of Object.entries(attachments))
			await this.#putPhoto(id, base64ToPhoto(base64));
	}

	/** Store one photo, giving up after a while: a browser's storage can stall on a write (Safari's
	 *  stays stalled until it is quit), and nothing should wait on it forever. */
	async #putPhoto(id: string, photo: Blob): Promise<void> {
		let timer: ReturnType<typeof setTimeout> | undefined;
		const stalled = new Promise<never>((_, reject) => {
			timer = setTimeout(() => reject(new PhotoStoreStalled()), PHOTO_STORE_TIMEOUT_MS);
		});
		try {
			await Promise.race([this.#adapter!.putAttachment(id, photo), stalled]);
		} finally {
			clearTimeout(timer);
		}
	}

	/** Photos no record has any more, left by an attach or removal cut short. */
	async #dropUnusedPhotos(): Promise<void> {
		if (!this.#adapter || !this.doc) return;
		try {
			const used = new Set(ops.allRecords(this.doc).flatMap((r) => (r.photo ? [r.photo] : [])));
			for (const id of await this.#adapter.attachmentIds())
				if (!used.has(id)) await this.#adapter.deleteAttachment(id);
		} catch (e) {
			console.error('Unused photos could not be removed', e);
		}
	}

	async #deletePhoto(id: string | undefined): Promise<void> {
		if (!id || !this.#adapter) return;
		forgetPhotoUrl(id);
		try {
			await this.#adapter.deleteAttachment(id);
		} catch (e) {
			console.error('A photo could not be removed', e);
		}
	}

	/** A record's photo as stored; null when it has none or it can't be read. */
	async photo(id: string): Promise<Blob | null> {
		return this.#adapter ? this.#adapter.getAttachment(id) : null;
	}

	/** Attach an encoded photo to a record, replacing the one it had. */
	async attachPhoto(recordId: string, photo: Blob): Promise<void> {
		if (!this.#adapter || !this.doc || !ops.findRecord(this.doc, recordId)) return;
		const id = crypto.randomUUID();
		await this.#putPhoto(id, photo);
		const previous = this.#mutate((d) => ops.setRecordPhoto(d, recordId, id));
		await this.persistNow();
		await this.#deletePhoto(previous);
	}

	/** Take a record's photo off and forget it. */
	async removePhoto(recordId: string): Promise<void> {
		await this.removePhotos([recordId]);
	}

	/** Take several records' photos off in one save, then forget them. */
	async removePhotos(recordIds: readonly string[]): Promise<void> {
		const previous = this.#mutate((d) => recordIds.map((id) => ops.setRecordPhoto(d, id, null)));
		await this.persistNow();
		for (const id of previous ?? []) await this.#deletePhoto(id);
	}

	/** Every record's photo as base64 by attachment id, for the `.ahlifedb`. */
	async #photosForSave(): Promise<Record<string, string>> {
		const out: Record<string, string> = {};
		if (!this.doc || !this.#adapter) return out;
		for (const r of ops.allRecords(this.doc)) {
			if (!r.photo) continue;
			const blob = await this.#adapter.getAttachment(r.photo);
			if (blob) out[r.photo] = await photoToBase64(blob);
		}
		return out;
	}

	/** The autosave history belongs to the database being replaced or deleted. One left behind is
	 *  only wasted space, so a failure here does not stop the replacement. */
	async #dropSnapshots(): Promise<void> {
		try {
			await clearSnapshots();
		} catch (e) {
			console.error('Autosave history could not be cleared', e);
		}
	}

	#replace(doc: DatabaseDocument | null): void {
		this.#dirty = false;
		if (doc) this.#settle(doc);
		this.doc = doc;
		this.status = doc ? 'ready' : 'empty';
	}

	/** Download the stored value that failed to load, verbatim: this version can't open it, but a
	 *  script or a later version may. */
	async saveUnreadableCopy(): Promise<boolean> {
		const saved = this.#unreadable != null && (await saveUnreadableDatabase(this.#unreadable));
		if (saved) this.#unreadableSaved = true;
		return saved;
	}

	/** Drop the unreadable stored database so a new one can be created or loaded. The browser's
	 *  storage is deleted outright: it may be what could not be opened. */
	async discardUnreadable(): Promise<void> {
		this.#clearTimers();
		await this.#adapter?.destroy();
		this.#unreadable = null;
		this.#unreadableSaved = false;
		this.lastError = null;
		this.#replace(null);
		saveStatus.clear();
		await databaseFile.clear();
	}

	/** Append shared records as new copies with their Epic Campaigns, replacing the free decks they
	 *  supersede. */
	importSharedRecords(
		records: readonly CampaignRecord[],
		replaceFreeDeckIds: readonly string[] = [],
		epics: readonly EpicRecord[] = []
	): { campaigns: number; standalones: number } | undefined {
		return this.#mutate((d) => {
			const counts = insertSharedRecords(d, records, epics);
			ops.removeFreeDecks(d, replaceFreeDeckIds);
			return counts;
		});
	}

	// ─── Record snapshots ────────────────────────────────────────────────────

	async snapshotRecord(recordId: string): Promise<void> {
		const c = this.doc && ops.findRecord(this.doc, recordId);
		if (c) await recordSnapshot(c);
	}

	/** Replace a record with one of its snapshots; false when the snapshot is gone. */
	async restoreRecordSnapshot(snapshotId: string): Promise<boolean> {
		if (!this.doc) return false;
		const restored = await loadSnapshotRecord(snapshotId);
		if (!restored) return false;
		// The photo isn't part of the history: the record keeps the one it has now.
		const current = ops.findRecord(this.doc, restored.id);
		delete restored.photo;
		if (current?.photo) restored.photo = current.photo;
		this.#mutate((d) => ops.insertRecord(d, restored));
		await this.persistNow();
		return true;
	}

	// ─── Files ───────────────────────────────────────────────────────────────

	/** Save the whole database into the `.ahlifedb` it came from, or where the user picks when there
	 *  is none to write to; false when the user cancelled the dialog. */
	async saveToFile(): Promise<boolean> {
		return this.doc !== null && saveDatabase(this.doc, await this.#photosForSave(), 'save');
	}

	/** Save the whole database where the user picks, starting from the file it came from. */
	async saveToFileAs(): Promise<boolean> {
		return this.doc !== null && saveDatabase(this.doc, await this.#photosForSave(), 'saveAs');
	}

	/** One person's or group's compiled profile. The account aggregate is never exported. */
	async exportCompiledProfileFor(subjectCode: string): Promise<void> {
		const file = this.compileProfile(subjectCode);
		if (file) await saveCompiledProfile(file);
	}

	/** The compiled profile of one person or group with their sub-profiles; null for the account. */
	compileProfile(subjectCode: string): CompiledProfileFile | null {
		if (subjectCode === ACCOUNT_SUBJECT) return null;
		const compiled = this.#withSolo(subjectCode);
		if (!compiled) return null;
		const subProfiles = this.profileSubjects(subjectCode)
			.slice(1)
			.flatMap((s) => this.#withSolo(s.playerCode) ?? []);
		return makeCompiledProfileFile(compiled, new Date().toISOString(), subProfiles);
	}

	/** A subject's payload, and a player's solo play view (and its true solo plays alone) too when the
	 *  profile keeps them. */
	#withSolo(code: string): CompiledPayloads | null {
		const payload = this.getProfilePayload(code);
		if (!payload) return null;
		const { separateSolo, separateTrueSolo } = payload.settings;
		const player = payload.subject.kind === 'player';
		const solo = player && separateSolo ? this.getProfilePayload(soloSubjectKey(code)) : null;
		const trueSolo =
			solo && separateTrueSolo ? this.getProfilePayload(soloSubjectKey(code, 'trueSolo')) : null;
		return { payload, ...(solo ? { solo } : {}), ...(trueSolo ? { trueSolo } : {}) };
	}

	// ─── Bookmarks ───────────────────────────────────────────────────────────

	bookmarks(): ProfileBookmark[] {
		return this.doc?.bookmarks ?? [];
	}

	isBookmarked(source: HostedSource): boolean {
		return !!this.doc && !!ops.findBookmark(this.doc, source.service, source.id);
	}

	addBookmark(source: HostedSource, subject: ProfileSubject): void {
		this.#mutate((d) => ops.addBookmark(d, { ...source, subject }));
	}

	removeBookmark(source: HostedSource): void {
		this.#mutate((d) => ops.removeBookmark(d, source.service, source.id));
	}

	/** Label a bookmark with who its profile showed at the latest download. Leaves the database
	 *  alone when nothing changed, so a visit never asks for a save by itself. */
	relabelBookmark(source: HostedSource, subject: ProfileSubject): void {
		const bookmark = this.doc && ops.findBookmark(this.doc, source.service, source.id);
		if (!bookmark || ops.sameBookmarkSubject(bookmark.subject, subject)) return;
		this.#mutate((d) => ops.relabelBookmark(d, source.service, source.id, subject));
	}

	/** Erase the database from this browser. Callers confirm first. */
	async deleteDatabase(): Promise<void> {
		this.#clearTimers();
		try {
			await this.#adapter?.clear();
		} catch (e) {
			this.lastError = errorMessage(e);
		}
		await this.#dropSnapshots();
		this.#replace(null);
		saveStatus.clear();
		await databaseFile.clear();
	}

	// ─── Mutations ───────────────────────────────────────────────────────────

	addPlayer(fields: {
		name: string;
		iconCardCode?: string;
		playerCode?: string;
	}): LocalPlayer | undefined {
		return this.#mutate((d) => ops.addPlayer(d, fields));
	}
	/** False, changing nothing, when the code is not valid or someone else here holds it. */
	changePlayerCode(from: string, to: string): boolean {
		return this.#mutate((d) => ops.changePlayerCode(d, from, to)) ?? false;
	}
	updatePlayer(
		playerCode: string,
		fields: Partial<Pick<LocalPlayer, 'name' | 'iconCardCode'>>
	): void {
		this.#mutate((d) => ops.updatePlayer(d, playerCode, fields));
	}
	setPlayerStarred(playerCode: string, starred: boolean): void {
		this.#mutate((d) => ops.setPlayerStarred(d, playerCode, starred));
	}
	setSubProfiles(playerCode: string, subProfiles: readonly string[]): void {
		this.#mutate((d) => ops.setSubProfiles(d, playerCode, subProfiles));
	}
	removePlayer(playerCode: string, keepDetachedDecks = false): void {
		this.#mutate((d) => ops.removePlayer(d, playerCode, keepDetachedDecks));
	}
	promoteGuest(playerCode: string): LocalPlayer | undefined {
		return this.#mutate((d) => ops.promoteGuest(d, playerCode));
	}

	createPlayGroup(fields: { name: string; memberCodes?: string[] }): LocalPlayGroup | undefined {
		return this.#mutate((d) => ops.createPlayGroup(d, fields));
	}
	updatePlayGroup(
		playerCode: string,
		fields: Partial<Pick<LocalPlayGroup, 'name' | 'memberCodes'>>
	): void {
		this.#mutate((d) => ops.updatePlayGroup(d, playerCode, fields));
	}
	removePlayGroup(playerCode: string): void {
		this.#mutate((d) => ops.removePlayGroup(d, playerCode));
	}

	createCampaign(input: {
		campaignCode: string;
		title: string;
		difficulty?: Difficulty;
	}): CampaignRecord | undefined {
		return this.#mutate((d) => ops.createCampaign(d, input));
	}
	createStandalone(input: {
		source: 'pack' | 'campaign';
		campaignCode: string;
		scenario: string;
		title: string;
		difficulty?: Difficulty;
		majorLeagueArkham?: { season: number; match: string };
		chaosBag?: Record<string, number>;
	}): StandaloneRecord | undefined {
		return this.#mutate((d) => ops.createStandalone(d, input));
	}
	updateStandaloneMla(id: string, change: { metric: string; points: number }): void {
		this.#mutate((d) => ops.updateStandaloneMla(d, id, change));
	}
	/** Remove a campaign or standalone together with its photo and autosave history. */
	/** Start an Epic Campaign with its first campaign. */
	createEpic(input: { campaignCode: string; title: string }): CampaignRecord | undefined {
		return this.#mutate((d) => ops.createEpic(d, input));
	}
	/** The next campaign of an Epic Campaign, after its last. */
	addEpicCampaign(epicId: string, campaignCode: string): CampaignRecord | undefined {
		return this.#mutate((d) => ops.addEpicCampaign(d, epicId, campaignCode));
	}
	renameEpic(epicId: string, title: string): void {
		this.#mutate((d) => ops.renameEpic(d, epicId, title));
	}
	setEpicUltimatumsBoons(epicId: string, picked: { ultimatums: string[]; boons: string[] }): void {
		this.#mutate((d) => ops.setEpicUltimatumsBoons(d, epicId, picked));
	}
	setDeckEpicFresh(recordId: string, deckId: string, fresh: boolean): void {
		this.#mutate((d) => ops.setDeckEpicFresh(d, recordId, deckId, fresh));
	}
	/** Delete an Epic Campaign with every campaign of it. */
	removeEpic(epicId: string): void {
		const epic = this.doc?.epics?.find((e) => e.id === epicId);
		if (!epic) return;
		for (const id of [...epic.campaignIds]) this.removeRecord(id);
	}
	removeRecord(id: string): void {
		const photo = this.doc ? ops.findRecord(this.doc, id)?.photo : undefined;
		this.#mutate((d) => ops.removeRecord(d, id));
		void this.persistNow().then(() => this.#deletePhoto(photo));
		void deleteSnapshotsFor(id).catch((e) =>
			console.error('Autosave history could not be removed', e)
		);
	}
	updateRecordGeneral(id: string, fields: RecordGeneralFields): void {
		this.#mutate((d) => ops.updateRecordGeneral(d, id, fields));
	}
	/** The Ultimatums and Boons a record was played with. */
	setRecordUltimatumsBoons(id: string, picked: { ultimatums: string[]; boons: string[] }): void {
		this.#mutate((d) => ops.setRecordUltimatumsBoons(d, id, picked));
	}

	changeCampaignCode(id: string, campaignCode: string): void {
		this.#mutate((d) => ops.changeCampaignCode(d, id, campaignCode));
	}
	setRecordLogs(id: string, entries: CampaignLogEntry[]): void {
		this.#mutate((d) => ops.setRecordLogs(d, id, entries));
	}
	setRecordEndingOnly(id: string, on: boolean, ending: CampaignLogEntry[] = []): void {
		this.#mutate((d) => ops.setRecordEndingOnly(d, id, on, ending));
	}
	setRecordLinkedLogs(id: string, entries: CampaignLogEntry[]): void {
		this.#mutate((d) => ops.setRecordLinkedLogs(d, id, entries));
	}
	setManualAchievement(id: string, tick: ManualAchievement, earned: boolean): void {
		this.#mutate((d) => ops.setManualAchievement(d, id, tick, earned));
	}
	setAchievementTracker(id: string, achievementId: string, value: AchievementTracker | null): void {
		this.#mutate((d) => ops.setAchievementTracker(d, id, achievementId, value));
	}
	/** `ProfileSettings` JSON, or null for defaults. */
	setProfileSettings(json: string | null): void {
		this.#mutate((d) => ops.setProfileSettings(d, json));
	}

	addParticipant(
		recordId: string,
		fields: { playerCode: string; name: string; iconCardCode?: string }
	): CampaignParticipant | undefined {
		return this.#mutate((d) => ops.addParticipant(d, recordId, fields));
	}
	addOneOffGuest(
		recordId: string,
		fields: { name: string; iconCardCode?: string }
	): CampaignParticipant | undefined {
		return this.#mutate((d) => ops.addOneOffGuest(d, recordId, fields));
	}
	updateParticipant(
		recordId: string,
		playerCode: string,
		fields: Partial<Pick<CampaignParticipant, 'name' | 'iconCardCode'>>
	): void {
		this.#mutate((d) => ops.updateParticipant(d, recordId, playerCode, fields));
	}
	removeParticipant(recordId: string, playerCode: string): void {
		this.#mutate((d) => ops.removeParticipant(d, recordId, playerCode));
	}

	addDeck(
		recordId: string,
		deck: {
			ownerCode?: string | null;
			investigator: DeckInvestigator | string;
			versions: DeckVersion[];
		}
	): DeckRecord | undefined {
		return this.#mutate((d) => ops.addDeck(d, recordId, deck));
	}
	removeDeck(recordId: string, deckId: string): void {
		this.#mutate((d) => ops.removeDeck(d, recordId, deckId));
	}
	/** Take a deck out of a record and keep it as a detached deck of no player. */
	detachDeck(recordId: string, deckId: string): void {
		this.#mutate((d) => ops.detachDeck(d, recordId, deckId));
	}
	/** Move detached decks into a record, as one change. */
	attachFreeDecks(
		recordId: string,
		ids: readonly string[],
		singleDeck: boolean
	): { attached: number; trimmed: number } {
		return (
			this.#mutate((d) => ops.attachFreeDecks(d, recordId, ids, singleDeck)) ?? {
				attached: 0,
				trimmed: 0
			}
		);
	}
	assignDeckOwner(recordId: string, deckId: string, ownerCode: string | null): void {
		this.#mutate((d) => ops.assignDeckOwner(d, recordId, deckId, ownerCode));
	}
	assignDeckHand(recordId: string, deckId: string, hand: number | null): void {
		this.#mutate((d) => ops.assignDeckHand(d, recordId, deckId, hand));
	}

	setDeckTrauma(recordId: string, deckId: string, trauma: DeckTrauma | null): void {
		this.#mutate((d) => ops.setDeckTrauma(d, recordId, deckId, trauma));
	}

	setDeckExperienceEarned(recordId: string, deckId: string, experience: number | null): void {
		this.#mutate((d) => ops.setDeckExperienceEarned(d, recordId, deckId, experience));
	}

	addFreeDecks(
		ownerCode: string | null,
		decks: {
			investigator: DeckInvestigator | string;
			versions: DeckVersion[];
			date?: number | null;
		}[]
	): FreeDeckRecord[] {
		return this.#mutate((d) => ops.addFreeDecks(d, ownerCode, decks)) ?? [];
	}
	updateFreeDeck(id: string, fields: { ownerCode?: string | null; date?: number | null }): void {
		this.#mutate((d) => ops.updateFreeDeck(d, id, fields));
	}
	/** Give detached decks to another player, or with null to no player, as one change. */
	moveFreeDecks(ids: readonly string[], ownerCode: string | null): void {
		if (ids.length)
			this.#mutate((d) => {
				for (const id of ids) ops.updateFreeDeck(d, id, { ownerCode });
			});
	}
	removeFreeDecks(ids: readonly string[]): void {
		if (ids.length) this.#mutate((d) => ops.removeFreeDecks(d, ids));
	}
	/** Apply an arkham.build import as one change. Returns how many detached decks it updated. */
	importFreeDecks(plan: ImportPlan): number | undefined {
		return this.#mutate((d) => {
			const owners = [...new Set(plan.add.map((a) => a.ownerCode))];
			for (const playerCode of owners)
				ops.addFreeDecks(
					d,
					playerCode,
					plan.add.filter((a) => a.ownerCode === playerCode)
				);
			let updated = 0;
			for (const u of plan.update) {
				if (!ops.findFreeDeck(d, u.id)) continue;
				ops.setFreeDeckVersions(d, u.id, u.versions);
				updated++;
			}
			return updated;
		});
	}

	// ─── Persistence ─────────────────────────────────────────────────────────

	#mutate<T>(op: (doc: DatabaseDocument) => T): T | undefined {
		if (!this.doc) return undefined;
		const result = op(this.doc);
		this.#settle(this.doc);
		this.#dirty = true;
		this.#schedulePersist();
		return result;
	}

	/** What follows from the rest of a record, kept in step after every load and edit: a standalone's
	 *  only difficulty, Epic Campaigns naming only campaigns still there, and (in a build with Major
	 *  League Arkham) an MLA run's difficulty and player count. */
	#settle(doc: DatabaseDocument): void {
		ops.settleStandaloneDifficulties(doc);
		ops.settleEpics(doc);
		if (majorLeagueArkham) ops.settleMlaRuns(doc);
	}

	#schedulePersist(): void {
		if (this.#persistTimer) clearTimeout(this.#persistTimer);
		this.#persistTimer = setTimeout(() => {
			this.#persistTimer = null;
			void this.persistNow();
		}, PERSIST_DEBOUNCE_MS);
	}

	#clearTimers(): void {
		if (this.#persistTimer) clearTimeout(this.#persistTimer);
		if (this.#recomputeTimer) clearTimeout(this.#recomputeTimer);
		this.#persistTimer = this.#recomputeTimer = null;
	}

	/** Write pending changes to browser storage now. */
	async persistNow(): Promise<void> {
		if (this.#persistTimer) clearTimeout(this.#persistTimer);
		this.#persistTimer = null;
		if (!this.#adapter || !this.doc) return;
		const counted = this.#dirty;
		this.#dirty = false;
		try {
			await this.#adapter.save(this.doc);
			this.lastError = null;
			if (counted) saveStatus.noteFlush();
			this.#scheduleRecompute();
		} catch (e) {
			this.#dirty ||= counted;
			this.lastError = errorMessage(e);
		}
	}

	// ─── Profile precompute cache ────────────────────────────────────────────

	#subjectKeys(doc: DatabaseDocument): string[] {
		const settings = resolveProfileSettings(doc.profileSettings);
		const views: SoloView[] = settings.separateSolo
			? settings.separateTrueSolo
				? ['solo', 'trueSolo']
				: ['solo']
			: [];
		return [
			ACCOUNT_SUBJECT,
			...doc.players.map((p) => p.playerCode),
			...doc.playGroups.map((g) => g.playerCode),
			...views.flatMap((v) => doc.players.map((p) => soloSubjectKey(p.playerCode, v)))
		];
	}

	#scheduleRecompute(): void {
		if (this.#recomputeTimer) clearTimeout(this.#recomputeTimer);
		this.#recomputeTimer = setTimeout(() => {
			this.#recomputeTimer = null;
			void this.#recompute();
		}, RECOMPUTE_DEBOUNCE_MS);
	}

	/**
	 * Rebuild the segments whose signature changed and drop removed subjects. The cache lives in
	 * memory only (the adapter strips it), so this never triggers another write.
	 */
	async #recompute(): Promise<void> {
		const doc = this.doc;
		if (!doc) return;
		this.profileStatus = 'updating';
		try {
			const fullRebuild = doc.profileCache?.version !== CACHE_VERSION;
			const prev = fullRebuild ? {} : doc.profileCache!.subjects;
			const next: Record<string, SubjectCache> = {};
			let changed = fullRebuild;
			const keys = this.#subjectKeys(doc);
			for (const key of keys) {
				// A task boundary, so the 'updating' indicator paints and input stays responsive.
				await new Promise((resume) => setTimeout(resume));
				if (this.doc !== doc) return;
				const old = prev[key];
				next[key] = freshSegments(doc, key, old);
				if (next[key] !== old) changed = true;
			}
			const prevKeys = Object.keys(prev);
			if (prevKeys.length !== keys.length || prevKeys.some((k) => !next[k])) changed = true;
			if (changed) doc.profileCache = { version: CACHE_VERSION, subjects: next };
		} finally {
			this.profileStatus = 'idle';
		}
	}

	/** Who a profile of this database is about, then its sub-profiles; empty for a player code that is no
	 *  one's. */
	profileSubjects(playerCode: string): ProfileSubject[] {
		const doc = this.doc;
		if (!doc) return [];
		return [playerCode, ...ops.subProfileCodes(doc, playerCode)]
			.map((u) => buildSubjectIdentity(doc, u))
			.filter((s) => s.kind !== 'unknown');
	}

	/**
	 * Compile one profile now, into the cache its pages read: only the segments whose signature
	 * changed are built. The background rebuild of every profile goes on as it would.
	 */
	compileProfileNow(key: string): void {
		const doc = this.doc;
		if (!doc) return;
		const subjects = doc.profileCache?.version === CACHE_VERSION ? doc.profileCache.subjects : {};
		const fresh = freshSegments(doc, key, subjects[key]);
		if (fresh !== subjects[key])
			doc.profileCache = { version: CACHE_VERSION, subjects: { ...subjects, [key]: fresh } };
	}

	/**
	 * The payload for `'__account__'`, a roster player code, a play group code or a player's solo play view
	 * (`soloSubjectKey`): the cached segments when current, else built fresh. Never writes, so it is
	 * safe from a `$derived`.
	 */
	getProfilePayload(key: string = ACCOUNT_SUBJECT): ProfilePayload | null {
		const doc = this.doc;
		if (!doc) return null;
		const sub =
			doc.profileCache?.version === CACHE_VERSION ? doc.profileCache.subjects[key] : undefined;
		if (sub) {
			const sigs = segmentSignatures(doc, key);
			if (
				sub.meta.sig === sigs.meta &&
				sub.logs.sig === sigs.logs &&
				sub.cards.sig === sigs.cards
			) {
				return assemblePayload(
					{ meta: sub.meta.data, logs: sub.logs.data, cards: sub.cards.data },
					layoutsShown(resolveProfileSettings(doc.profileSettings)),
					buildSubjectIdentity(doc, key),
					subjectMemberCodes(doc, key),
					parseSubjectKey(key).view !== null
				);
			}
		}
		return buildSubjectPayload(doc, key);
	}
}

/** A subject's segments, `old` itself when every one is current, else with those whose signature
 *  changed built again. */
function freshSegments(
	doc: DatabaseDocument,
	key: string,
	old: SubjectCache | undefined
): SubjectCache {
	const sigs = segmentSignatures(doc, key);
	const meta =
		old?.meta.sig === sigs.meta
			? old.meta
			: { sig: sigs.meta, data: buildMetaSegmentFor(doc, key) };
	const logs =
		old?.logs.sig === sigs.logs
			? old.logs
			: { sig: sigs.logs, data: buildLogsSegmentFor(doc, key) };
	const cards =
		old?.cards.sig === sigs.cards
			? old.cards
			: { sig: sigs.cards, data: buildCardsSegmentFor(doc, key) };
	return old && meta === old.meta && logs === old.logs && cards === old.cards
		? old
		: { meta, logs, cards };
}

/** App-wide singleton; `bootstrap.ts` initializes it on the client. */
export const databaseStore = new DatabaseStore();
