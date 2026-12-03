import { describe, expect, it } from 'vitest';

import { parseCompiledProfileFile } from './compiled-profile';
import { DatabaseStore } from './database.svelte';
import { DATABASE_FORMAT_VERSION, createEmptyDatabase, type DatabaseDocument } from './document';
import type { PersistenceAdapter } from './persistence';
import { saveStatus } from './save-status.svelte';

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
		const owner = store.doc!.owner.uid;
		const bob = store.addPlayer({ name: 'Bob' })!;
		const crew = store.createPlayGroup({ name: 'Crew', memberUids: [owner, bob.uid] })!;
		store.setSubProfiles(owner, [crew.uid]);
		expect(store.profileSubjects(owner).map((s) => s.name)).toEqual(['Owner', 'Crew']);
		expect(store.profileSubjects(crew.uid).map((s) => s.name)).toEqual(['Crew']);
		expect(store.profileSubjects('nobody')).toEqual([]);

		const file = store.compileProfile(owner)!;
		store.loadCompiledProfile(parseCompiledProfileFile(JSON.parse(JSON.stringify(file))));
		expect(store.loadedSubjects()[0].subProfiles.map((s) => s.name)).toEqual(['Crew']);
		expect(store.loadedProfileSubjects(owner).map((s) => s.name)).toEqual(['Owner', 'Crew']);
		expect(store.getLoadedProfilePayload(owner)?.subject.name).toBe('Owner');
		expect(store.getLoadedProfilePayload(owner, crew.uid)?.subject.members).toHaveLength(2);
		expect(store.getLoadedProfilePayload(owner, bob.uid)).toBeNull();

		// A newer file without it takes its sub-profile away.
		store.setSubProfiles(owner, []);
		store.loadCompiledProfile(parseCompiledProfileFile(store.compileProfile(owner)));
		expect(store.getLoadedProfilePayload(owner, crew.uid)).toBeNull();
	});
});
