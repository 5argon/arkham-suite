import { describe, expect, it } from 'vitest';

import { parseCompiledProfileFile } from './compiled-profile';
import { DatabaseStore } from './database.svelte';
import { DATABASE_FORMAT_VERSION, createEmptyDatabase, type DatabaseDocument } from './document';
import type { PersistenceAdapter } from './persistence';
import { saveStatus } from './save-status.svelte';
import { viewer } from '$lib/viewer/viewer.svelte';

/** Hands back `stored` and records the last written document. */
function fakeAdapter(stored: unknown): PersistenceAdapter & { saved: DatabaseDocument | null } {
	return {
		saved: null,
		async load() {
			return stored;
		},
		async save(doc) {
			this.saved = JSON.parse(JSON.stringify(doc)) as DatabaseDocument;
		},
		async clear() {
			this.saved = null;
		},
		async destroy() {
			this.saved = null;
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
		const doc = createEmptyDatabase({ name: 'Owner', iconCardCode: '01001' });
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
			...createEmptyDatabase({ name: 'Owner' }),
			formatVersion: DATABASE_FORMAT_VERSION - 1
		};
		const adapter = fakeAdapter(JSON.parse(JSON.stringify(stale)));
		const store = new DatabaseStore();
		await store.init(adapter);

		expect(store.status).toBe('error');
		expect(store.doc).toBeNull();
		expect(store.lastError).toMatch(/unsupported format/);
		expect(store.hasUnreadableCopy).toBe(true);
		await expect(store.createNew({ name: 'New' })).rejects.toThrow();
		expect(adapter.saved).toBeNull();

		await store.discardUnreadable();
		expect(store.status).toBe('empty');
		await store.createNew({ name: 'New' });
		expect(adapter.saved?.owner.name).toBe('New');
	});
});

describe('change counting', () => {
	it('counts one change per flushed write, not per mutation', async () => {
		saveStatus.clear();
		const store = new DatabaseStore();
		await store.init(fakeAdapter(null));
		await store.createNew({ name: 'Owner' });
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
		await store.createNew({ name: 'Owner' });
		const owner = store.doc!.owner.playerCode;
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
		await store.createNew({ name: 'Owner' });
		const subject = store.profileSubjects(store.doc!.owner.playerCode)[0];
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
