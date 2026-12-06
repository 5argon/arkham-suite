/**
 * The one `.ahlifepro` a visitor opened from a file, kept in this browser until they unload it. A
 * database of its own, apart from `arkham-life-database`: it is never part of the user's database or
 * their `.ahlifedb` saves, and it needs no database to exist.
 */
import type { CompiledProfileFile } from '$lib/database/compiled-profile';

const DB_NAME = 'arkham-life-viewer';
const STORE = 'opened';
const KEY = 'file';

function open(): Promise<IDBDatabase> {
	return new Promise((resolve, reject) => {
		const req = indexedDB.open(DB_NAME, 1);
		req.onupgradeneeded = () => req.result.createObjectStore(STORE);
		req.onsuccess = () => resolve(req.result);
		req.onerror = () => reject(req.error);
	});
}

async function run<T>(
	mode: IDBTransactionMode,
	request: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
	const db = await open();
	try {
		return await new Promise<T>((resolve, reject) => {
			const t = db.transaction(STORE, mode);
			const req = request(t.objectStore(STORE));
			req.onsuccess = () => resolve(req.result);
			req.onerror = () => reject(req.error);
			t.onabort = () => reject(t.error);
		});
	} finally {
		db.close();
	}
}

export async function readOpenedFile(): Promise<CompiledProfileFile | null> {
	if (typeof indexedDB === 'undefined') return null;
	return ((await run('readonly', (s) => s.get(KEY))) as CompiledProfileFile | undefined) ?? null;
}

export async function writeOpenedFile(file: CompiledProfileFile): Promise<void> {
	await run('readwrite', (s) => s.put(file, KEY));
}

export async function clearOpenedFile(): Promise<void> {
	await run('readwrite', (s) => s.delete(KEY));
}
