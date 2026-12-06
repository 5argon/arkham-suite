/**
 * The reactive database store: the in-memory `DatabaseDocument` plus mutation methods that apply
 * the pure operations in `document.ts` and schedule a debounced write through the adapter.
 * Writing to browser storage is "persisting"; "saving" is the `.ahlifedb` file.
 */
import {
	DEFAULT_PROFILE_SETTINGS,
	pageLayouts,
	resolveProfileSettings,
	type DifficultyTier
} from '$lib/campaign/profile/profile-settings';
import { parseProfileHandle, profileHandle } from '$lib/profile/profile-handle';
import type { ProfilePayload, ProfileSubject } from '$lib/profile/profile-types';

import type { FreeDeckImportResult, ImportPlan } from './arkham-build-import';
import { importCampaignShare } from './campaign-share';
import { makeCompiledProfileFile, type CompiledProfileFile } from './compiled-profile';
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
	FreeDeckRecord,
	LocalPlayer,
	LocalPlayGroup,
	ManualAchievement,
	RecordGeneralFields,
	StandaloneRecord
} from './document';
import { errorMessage } from './error-message';
import { DatabaseError } from './errors';
import { saveCompiledProfile, saveDatabase, saveUnreadableDatabase } from './export';
import { hydrateCompiledProfile } from './hydrate-compiled-profile';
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
	subjectMemberUids
} from './profile-local';
import { saveStatus, type DatabaseFile } from './save-status.svelte';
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

export class DatabaseStore {
	#adapter: PersistenceAdapter | null = null;
	#persistTimer: ReturnType<typeof setTimeout> | null = null;
	#recomputeTimer: ReturnType<typeof setTimeout> | null = null;
	/** Edits not yet written through the adapter. */
	#dirty = false;
	/** The stored value that failed to load, kept so it can be saved out before starting over. */
	#unreadable: unknown = null;
	/** Hydrated loaded profiles and sub-profiles by handle; null memoizes one that failed to
	 *  hydrate. */
	#hydratedLoaded = new Map<string, ProfilePayload | null>();

	doc = $state<DatabaseDocument | null>(null);
	/** Unknown until `init` has read storage, so the UI never flashes the empty state. */
	status = $state<DatabaseStatus>('loading');
	/** The latest load or write failure; cleared by the next successful write. */
	lastError = $state<string | null>(null);
	profileStatus = $state<'idle' | 'updating'>('idle');

	get hasDatabase(): boolean {
		return this.doc !== null;
	}

	/** Whether the failed load left something to save out. */
	get hasUnreadableCopy(): boolean {
		return this.#unreadable != null;
	}

	/** Attach the adapter and load the stored document. Call once, on the client. */
	async init(adapter: PersistenceAdapter): Promise<void> {
		this.#adapter = adapter;
		this.status = 'loading';
		let stored: unknown = null;
		try {
			stored = await adapter.load();
			this.doc = stored == null ? null : ops.parseDatabaseDocument(stored);
			this.status = this.doc ? 'ready' : 'empty';
			if (this.doc) this.#scheduleRecompute();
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

	async createNew(
		owner: { name: string; iconCardCode?: string },
		init?: { trackedTiers?: DifficultyTier[] }
	): Promise<void> {
		this.#assertReplaceable();
		const doc = ops.createEmptyDatabase(owner);
		if (init?.trackedTiers) {
			ops.setProfileSettings(
				doc,
				JSON.stringify({ ...DEFAULT_PROFILE_SETTINGS, trackedTiers: init.trackedTiers })
			);
		}
		this.#replace(doc);
		saveStatus.clear();
		await this.#dropSnapshots();
		await this.persistNow();
	}

	/** Adopt an opened `.ahlifedb`. The opened file is the latest save. */
	async importDocument(value: unknown, file?: DatabaseFile): Promise<void> {
		this.#assertReplaceable();
		const parsed = ops.parseDatabaseDocument(value);
		this.#replace(parsed);
		saveStatus.recordSave(parsed, file);
		await this.#dropSnapshots();
		await this.persistNow();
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
		this.#hydratedLoaded.clear();
		this.doc = doc;
		this.status = doc ? 'ready' : 'empty';
	}

	/** Save the stored value that failed to load, verbatim. */
	async saveUnreadableCopy(): Promise<boolean> {
		return this.#unreadable != null && saveUnreadableDatabase(this.#unreadable);
	}

	/** Drop the unreadable stored document so a new one can be created or loaded. */
	async discardUnreadable(): Promise<void> {
		await this.deleteDatabase();
		this.#unreadable = null;
		this.lastError = null;
	}

	/** Append a shared record as a new copy, replacing the free decks it supersedes. Throws a
	 *  `DatabaseError` on a malformed file. */
	importSharedCampaign(
		value: unknown,
		replaceFreeDeckIds: readonly string[] = []
	): CampaignRecord | undefined {
		return this.#mutate((d) => {
			const rec = importCampaignShare(d, value);
			ops.removeFreeDecks(d, replaceFreeDeckIds);
			return rec;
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
		this.#mutate((d) => ops.insertRecord(d, restored));
		await this.persistNow();
		return true;
	}

	// ─── Files ───────────────────────────────────────────────────────────────

	/** Save the whole database as an `.ahlifedb` file; false when the user cancelled the dialog. */
	async saveToFile(): Promise<boolean> {
		return this.doc !== null && saveDatabase(this.doc, 'gzip');
	}

	/** Plain JSON for inspection; not a save. */
	async exportJson(): Promise<void> {
		if (this.doc) await saveDatabase(this.doc, 'json');
	}

	/** One person's or group's compiled profile. The account aggregate is never exported. */
	async exportCompiledProfileFor(subjectUid: string, format: 'gzip' | 'json'): Promise<void> {
		const file = this.compileProfile(subjectUid);
		if (file) await saveCompiledProfile(file, format);
	}

	/** The compiled profile of one person or group with their sub-profiles; null for the account. */
	compileProfile(subjectUid: string): CompiledProfileFile | null {
		if (subjectUid === ACCOUNT_SUBJECT) return null;
		const payload = this.getProfilePayload(subjectUid);
		if (!payload) return null;
		const subProfiles = this.profileSubjects(subjectUid)
			.slice(1)
			.flatMap((s) => this.getProfilePayload(s.uid) ?? []);
		return makeCompiledProfileFile(payload.subject, payload, new Date().toISOString(), subProfiles);
	}

	// ─── Loaded compiled profiles ────────────────────────────────────────────

	loadedSubjects(): {
		subject: ProfileSubject;
		subProfiles: ProfileSubject[];
		exportedAt: string;
	}[] {
		return (this.doc?.loadedProfiles ?? []).map((f) => ({
			subject: f.subject,
			subProfiles: (f.subProfiles ?? []).map((sub) => sub.subject),
			exportedAt: f.exportedAt
		}));
	}

	/** Who a loaded profile is about, then its sub-profiles; empty when it is not loaded. */
	loadedProfileSubjects(uid: string): ProfileSubject[] {
		const file = this.doc && ops.findLoadedProfile(this.doc, uid);
		return file ? [file.subject, ...(file.subProfiles ?? []).map((sub) => sub.subject)] : [];
	}

	/** Keep an opened `.ahlifepro`, replacing any earlier file for the same subject. */
	loadCompiledProfile(file: CompiledProfileFile): void {
		this.#forgetHydrated(file.subject.uid);
		this.#mutate((d) => ops.addLoadedProfile(d, file));
	}

	removeLoadedProfile(uid: string): void {
		this.#forgetHydrated(uid);
		this.#mutate((d) => ops.removeLoadedProfile(d, uid));
	}

	/** Drop a loaded profile's hydrated payload and those of its sub-profiles. */
	#forgetHydrated(uid: string): void {
		for (const handle of this.#hydratedLoaded.keys())
			if (parseProfileHandle(handle).main === uid) this.#hydratedLoaded.delete(handle);
	}

	/**
	 * A loaded profile's payload, or one of its sub-profiles', hydrated from the stored file. Null
	 * when it is not loaded or fails to hydrate. Never writes reactive state, so it is safe from a
	 * `$derived`.
	 */
	getLoadedProfilePayload(uid: string, sub: string | null = null): ProfilePayload | null {
		const main = this.doc && ops.findLoadedProfile(this.doc, uid);
		const file =
			sub === null ? main : main?.subProfiles?.find((nested) => nested.subject.uid === sub);
		if (!file) return null;
		const handle = profileHandle(uid, sub);
		if (!this.#hydratedLoaded.has(handle)) {
			let payload: ProfilePayload | null = null;
			try {
				payload = hydrateCompiledProfile(file);
			} catch (e) {
				console.error(`Loaded profile ${handle} could not be hydrated`, e);
			}
			this.#hydratedLoaded.set(handle, payload);
		}
		return this.#hydratedLoaded.get(handle) ?? null;
	}

	/** Save a kept `.ahlifepro` verbatim. */
	async exportLoadedProfile(uid: string, format: 'gzip' | 'json'): Promise<void> {
		const file = this.doc && ops.findLoadedProfile(this.doc, uid);
		if (file) await saveCompiledProfile(file, format);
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
	}

	// ─── Mutations ───────────────────────────────────────────────────────────

	addPlayer(fields: { name: string; iconCardCode?: string }): LocalPlayer | undefined {
		return this.#mutate((d) => ops.addPlayer(d, fields));
	}
	updatePlayer(uid: string, fields: Partial<Pick<LocalPlayer, 'name' | 'iconCardCode'>>): void {
		this.#mutate((d) => ops.updatePlayer(d, uid, fields));
	}
	setPlayerStarred(uid: string, starred: boolean): void {
		this.#mutate((d) => ops.setPlayerStarred(d, uid, starred));
	}
	setSubProfiles(uid: string, subProfiles: readonly string[]): void {
		this.#mutate((d) => ops.setSubProfiles(d, uid, subProfiles));
	}
	removePlayer(uid: string): void {
		this.#mutate((d) => ops.removePlayer(d, uid));
	}

	createPlayGroup(fields: { name: string; memberUids?: string[] }): LocalPlayGroup | undefined {
		return this.#mutate((d) => ops.createPlayGroup(d, fields));
	}
	updatePlayGroup(uid: string, fields: Partial<Pick<LocalPlayGroup, 'name' | 'memberUids'>>): void {
		this.#mutate((d) => ops.updatePlayGroup(d, uid, fields));
	}
	removePlayGroup(uid: string): void {
		this.#mutate((d) => ops.removePlayGroup(d, uid));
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
	}): StandaloneRecord | undefined {
		return this.#mutate((d) => ops.createStandalone(d, input));
	}
	/** Remove a campaign or standalone together with its autosave history. */
	removeRecord(id: string): void {
		this.#mutate((d) => ops.removeRecord(d, id));
		void deleteSnapshotsFor(id).catch((e) =>
			console.error('Autosave history could not be removed', e)
		);
	}
	updateRecordGeneral(id: string, fields: RecordGeneralFields): void {
		this.#mutate((d) => ops.updateRecordGeneral(d, id, fields));
	}
	changeCampaignCode(id: string, campaignCode: string): void {
		this.#mutate((d) => ops.changeCampaignCode(d, id, campaignCode));
	}
	setRecordLogs(id: string, entries: CampaignLogEntry[]): void {
		this.#mutate((d) => ops.setRecordLogs(d, id, entries));
	}
	setRecordLinkedLogs(id: string, entries: CampaignLogEntry[]): void {
		this.#mutate((d) => ops.setRecordLinkedLogs(d, id, entries));
	}
	setManualAchievement(id: string, tick: ManualAchievement, earned: boolean): void {
		this.#mutate((d) => ops.setManualAchievement(d, id, tick, earned));
	}
	/** `ProfileSettings` JSON, or null for defaults. */
	setProfileSettings(json: string | null): void {
		this.#mutate((d) => ops.setProfileSettings(d, json));
	}

	addParticipant(
		recordId: string,
		fields: { uid: string; name: string; iconCardCode?: string }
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
		uid: string,
		fields: Partial<Pick<CampaignParticipant, 'name' | 'iconCardCode'>>
	): void {
		this.#mutate((d) => ops.updateParticipant(d, recordId, uid, fields));
	}
	removeParticipant(recordId: string, uid: string): void {
		this.#mutate((d) => ops.removeParticipant(d, recordId, uid));
	}

	addDeck(
		recordId: string,
		deck: {
			ownerUid?: string | null;
			investigator: DeckInvestigator | string;
			versions: DeckVersion[];
		}
	): DeckRecord | undefined {
		return this.#mutate((d) => ops.addDeck(d, recordId, deck));
	}
	removeDeck(recordId: string, deckId: string): void {
		this.#mutate((d) => ops.removeDeck(d, recordId, deckId));
	}
	assignDeckOwner(recordId: string, deckId: string, ownerUid: string | null): void {
		this.#mutate((d) => ops.assignDeckOwner(d, recordId, deckId, ownerUid));
	}
	assignDeckHand(recordId: string, deckId: string, hand: number | null): void {
		this.#mutate((d) => ops.assignDeckHand(d, recordId, deckId, hand));
	}

	addFreeDecks(
		ownerUid: string,
		decks: {
			investigator: DeckInvestigator | string;
			versions: DeckVersion[];
			date?: number | null;
		}[]
	): FreeDeckRecord[] {
		return this.#mutate((d) => ops.addFreeDecks(d, ownerUid, decks)) ?? [];
	}
	updateFreeDeck(id: string, fields: { ownerUid?: string; date?: number | null }): void {
		this.#mutate((d) => ops.updateFreeDeck(d, id, fields));
	}
	removeFreeDecks(ids: readonly string[]): void {
		if (ids.length) this.#mutate((d) => ops.removeFreeDecks(d, ids));
	}
	/** Apply an arkham.build import as one change. Returns what `undoFreeDeckImport` needs. */
	importFreeDecks(plan: ImportPlan): FreeDeckImportResult | undefined {
		return this.#mutate((d) => {
			const added: FreeDeckRecord[] = [];
			const owners = [...new Set(plan.add.map((a) => a.ownerUid))];
			for (const uid of owners)
				added.push(
					...ops.addFreeDecks(
						d,
						uid,
						plan.add.filter((a) => a.ownerUid === uid)
					)
				);
			const replaced: { id: string; versions: DeckVersion[] }[] = [];
			for (const u of plan.update) {
				const deck = ops.findFreeDeck(d, u.id);
				if (!deck) continue;
				replaced.push({ id: u.id, versions: deck.versions });
				ops.setFreeDeckVersions(d, u.id, u.versions);
			}
			return { addedIds: added.map((a) => a.id), replaced };
		});
	}
	/** Take an import back: remove the decks it added, give updated decks their old versions. */
	undoFreeDeckImport(result: FreeDeckImportResult): void {
		this.#mutate((d) => {
			ops.removeFreeDecks(d, result.addedIds);
			for (const r of result.replaced) ops.setFreeDeckVersions(d, r.id, r.versions);
		});
	}

	// ─── Persistence ─────────────────────────────────────────────────────────

	#mutate<T>(op: (doc: DatabaseDocument) => T): T | undefined {
		if (!this.doc) return undefined;
		const result = op(this.doc);
		this.#dirty = true;
		this.#schedulePersist();
		return result;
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
		return [
			ACCOUNT_SUBJECT,
			doc.owner.uid,
			...doc.players.map((p) => p.uid),
			...doc.playGroups.map((g) => g.uid)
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
				const sigs = segmentSignatures(doc, key);
				const old = prev[key];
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
				if (meta !== old?.meta || logs !== old?.logs || cards !== old?.cards) changed = true;
				next[key] = { meta, logs, cards };
			}
			const prevKeys = Object.keys(prev);
			if (prevKeys.length !== keys.length || prevKeys.some((k) => !next[k])) changed = true;
			if (changed) doc.profileCache = { version: CACHE_VERSION, subjects: next };
		} finally {
			this.profileStatus = 'idle';
		}
	}

	/** Who a profile of this database is about, then its sub-profiles; empty for a uid that is no
	 *  one's. */
	profileSubjects(uid: string): ProfileSubject[] {
		const doc = this.doc;
		if (!doc) return [];
		return [uid, ...ops.subProfileUids(doc, uid)]
			.map((u) => buildSubjectIdentity(doc, u))
			.filter((s) => s.kind !== 'unknown');
	}

	/**
	 * The payload for `'__account__'`, a roster uid or a play-group uid: the cached segments when
	 * current, else built fresh. Never writes, so it is safe from a `$derived`.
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
					pageLayouts(resolveProfileSettings(doc.profileSettings)),
					buildSubjectIdentity(doc, key),
					subjectMemberUids(doc, key)
				);
			}
		}
		return buildSubjectPayload(doc, key);
	}
}

/** App-wide singleton; `bootstrap.ts` initializes it on the client. */
export const databaseStore = new DatabaseStore();
