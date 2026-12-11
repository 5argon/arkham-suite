import { describe, expect, it, vi } from 'vitest';

import { parseCompiledProfileFile } from './compiled-profile';
import { DatabaseStore, PhotoStoreStalled } from './database.svelte';
import { createCampaign, DATABASE_FORMAT_VERSION, type DatabaseDocument } from './document';
import type { PersistenceAdapter } from './persistence';
import { saveStatus } from './save-status.svelte';
import { viewer } from '$lib/viewer/viewer.svelte';
import { databaseWithPlayer } from './test-database';

/** Hands back `stored` and records the last written document; photos live in `photos`. */
function fakeAdapter(
	stored: unknown
): PersistenceAdapter & { saved: DatabaseDocument | null; photos: Map<string, Blob> } {
	return {
		saved: null,
		photos: new Map(),
		async load() {
			return stored;
		},
		async save(doc) {
			this.saved = JSON.parse(JSON.stringify(doc)) as DatabaseDocument;
		},
		async clear() {
			this.saved = null;
		},
		async getAttachment(id) {
			return this.photos.get(id) ?? null;
		},
		async putAttachment(id, photo) {
			this.photos.set(id, photo);
		},
		async deleteAttachment(id) {
			this.photos.delete(id);
		},
		async attachmentIds() {
			return [...this.photos.keys()];
		},
		async clearAttachments() {
			this.photos.clear();
		},
		async destroy() {
			this.saved = null;
			this.photos.clear();
		}
	};
}

/** Waits for the debounced cache rebuild, which yields a task per subject. */
async function cacheBuilt(store: DatabaseStore): Promise<void> {
	for (let waited = 0; !store.doc?.profileCache && waited < 5000; waited += 50) {
		await new Promise((r) => setTimeout(r, 50));
	}
}

describe('DatabaseStore.init', () => {
	it('loads and validates a current-format database, warming its cache', async () => {
		const doc = databaseWithPlayer({ name: 'Owner', iconCardCode: '01001' });
		const store = new DatabaseStore();
		await store.init(fakeAdapter(JSON.parse(JSON.stringify(doc))));

		expect(store.status).toBe('ready');
		expect(store.doc?.formatVersion).toBe(DATABASE_FORMAT_VERSION);
		expect(store.doc?.playGroups).toEqual([]);

		await cacheBuilt(store);
		expect(store.doc?.profileCache).toBeTruthy();
	});

	it('reports empty when nothing is stored', async () => {
		const store = new DatabaseStore();
		await store.init(fakeAdapter(null));
		expect(store.status).toBe('empty');
		expect(store.doc).toBeNull();
	});

	it('keeps an unreadable stored document and refuses to replace it until it is dealt with', async () => {
		const stale = {
			...databaseWithPlayer({ name: 'Owner' }),
			formatVersion: DATABASE_FORMAT_VERSION - 1
		};
		const adapter = fakeAdapter(JSON.parse(JSON.stringify(stale)));
		const store = new DatabaseStore();
		await store.init(adapter);

		expect(store.status).toBe('error');
		expect(store.doc).toBeNull();
		expect(store.lastError).toMatch(/unsupported format/);
		expect(store.hasUnreadableCopy).toBe(true);
		await expect(store.createNew()).rejects.toThrow();
		expect(adapter.saved).toBeNull();

		await store.discardUnreadable();
		expect(store.status).toBe('empty');
		await store.createNew();
		expect(adapter.saved?.players).toEqual([]);
	});
});

describe('change counting', () => {
	it('counts one change per flushed write, not per mutation', async () => {
		saveStatus.clear();
		const store = new DatabaseStore();
		await store.init(fakeAdapter(null));
		await store.createNew();
		expect(saveStatus.changes).toBe(0);

		const c = store.createCampaign({ campaignCode: 'x', title: 'T' })!;
		for (const title of ['T', 'Ti', 'Tit', 'Titl', 'Title'])
			store.updateRecordGeneral(c.id, { title });
		await store.persistNow();
		expect(saveStatus.changes).toBe(1);

		await store.persistNow();
		expect(saveStatus.changes).toBe(1);
	});
});

describe('sub-profiles', () => {
	it('go along in a compiled profile and are read back beside it', async () => {
		const store = new DatabaseStore();
		await store.init(fakeAdapter(null));
		await store.createNew();
		const owner = store.addPlayer({ name: 'Owner' })!.playerCode;
		const bob = store.addPlayer({ name: 'Bob' })!;
		const crew = store.createPlayGroup({ name: 'Crew', memberCodes: [owner, bob.playerCode] })!;
		store.setSubProfiles(owner, [crew.playerCode]);
		expect(store.profileSubjects(owner).map((s) => s.name)).toEqual(['Owner', 'Crew']);
		expect(store.profileSubjects(crew.playerCode).map((s) => s.name)).toEqual(['Crew']);
		expect(store.profileSubjects('nobody')).toEqual([]);

		const file = parseCompiledProfileFile(JSON.parse(JSON.stringify(store.compileProfile(owner))));
		expect(viewer.subjects(file).map((s) => s.name)).toEqual(['Owner', 'Crew']);
		expect(viewer.payload(file, null)?.subject.name).toBe('Owner');
		expect(viewer.payload(file, crew.playerCode)?.subject.members).toHaveLength(2);
		expect(viewer.payload(file, bob.playerCode)).toBeNull();

		// A newer file without it has no such sub-profile.
		store.setSubProfiles(owner, []);
		const newer = parseCompiledProfileFile(store.compileProfile(owner));
		expect(viewer.payload(newer, crew.playerCode)).toBeNull();
	});
});

describe('bookmarks', () => {
	it('a visit that finds the same profile leaves nothing to save', async () => {
		saveStatus.clear();
		const store = new DatabaseStore();
		await store.init(fakeAdapter(null));
		await store.createNew();
		const subject = store.profileSubjects(store.addPlayer({ name: 'Owner' })!.playerCode)[0];
		const source = { service: 'dr', id: 'a.b' } as const;
		store.addBookmark(source, subject);
		await store.persistNow();
		const changes = saveStatus.changes;

		store.relabelBookmark(source, JSON.parse(JSON.stringify(subject)));
		await store.persistNow();
		expect(saveStatus.changes).toBe(changes);

		store.relabelBookmark(source, { ...subject, name: 'Renamed' });
		await store.persistNow();
		expect(saveStatus.changes).toBe(changes + 1);
		expect(store.bookmarks()[0].subject.name).toBe('Renamed');
	});
});

describe('photos', () => {
	it('takes several photos off in one go and forgets each', async () => {
		const adapter = fakeAdapter(null);
		const store = new DatabaseStore();
		await store.init(adapter);
		await store.createNew();
		const a = createCampaign(store.doc!, { campaignCode: 'x', title: 'A' });
		const b = createCampaign(store.doc!, { campaignCode: 'x', title: 'B' });
		const c = createCampaign(store.doc!, { campaignCode: 'x', title: 'C' });
		for (const r of [a, b, c]) await store.attachPhoto(r.id, new Blob([r.title]));
		await store.removePhotos([a.id, c.id]);
		const photoOf = (id: string) => store.doc!.campaigns.find((r) => r.id === id)!.photo;
		expect(photoOf(a.id)).toBeUndefined();
		expect(photoOf(c.id)).toBeUndefined();
		expect([...adapter.photos.keys()]).toEqual([photoOf(b.id)]);
	});

	it('gives up on a photo the browser never finishes storing, leaving the record as it was', async () => {
		const adapter = fakeAdapter(null);
		adapter.putAttachment = () => new Promise(() => {});
		const store = new DatabaseStore();
		await store.init(adapter);
		await store.createNew();
		const c = createCampaign(store.doc!, { campaignCode: 'x', title: 'T' });
		vi.useFakeTimers();
		try {
			const attach = store.attachPhoto(c.id, new Blob(['x']));
			const settled = expect(attach).rejects.toBeInstanceOf(PhotoStoreStalled);
			await vi.advanceTimersByTimeAsync(30_000);
			await settled;
		} finally {
			vi.useRealTimers();
		}
		expect(store.doc!.campaigns[0].photo).toBeUndefined();
	});

	it("stores an opened file's photos apart, and drops a photo with its record or on replace", async () => {
		const doc = databaseWithPlayer({ name: 'Owner' });
		const adapter = fakeAdapter(null);
		const store = new DatabaseStore();
		await store.init(adapter);
		const id = 'p1';
		const withPhoto = JSON.parse(JSON.stringify(doc)) as DatabaseDocument;
		const c = {
			...JSON.parse(JSON.stringify(withPhoto.campaigns[0] ?? null)),
			id: 'c1',
			title: 'T',
			campaignCode: 'x',
			difficulty: 'standard',
			playerCount: 'auto',
			draft: false,
			displayInProfile: 'visible',
			startDate: null,
			finishDate: null,
			createdAt: 1,
			updatedAt: 1,
			participants: [],
			decks: [],
			logs: [],
			manualAchievements: [],
			photo: id
		};
		withPhoto.campaigns = [c];
		await store.importDocument({ ...withPhoto, attachments: { [id]: 'QUJD' } });
		expect([...adapter.photos.keys()]).toEqual([id]);
		expect(await (await store.photo(id))!.text()).toBe('ABC');

		await store.attachPhoto('c1', new Blob(['new']));
		const replaced = store.doc!.campaigns[0].photo!;
		expect(replaced).not.toBe(id);
		expect([...adapter.photos.keys()]).toEqual([replaced]);

		await store.removePhoto('c1');
		expect(adapter.photos.size).toBe(0);
		expect(store.doc!.campaigns[0].photo).toBeUndefined();

		await store.attachPhoto('c1', new Blob(['again']));
		expect(adapter.photos.size).toBe(1);
		await store.createNew();
		expect(adapter.photos.size).toBe(0);
	});
});
