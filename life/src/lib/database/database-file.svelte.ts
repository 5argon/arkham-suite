/**
 * The `.ahlifedb` file the database was opened from or last saved to, kept so Save can write into it
 * again and Save As can start from it. Only browsers with file access (Chromium on a desktop) give a
 * file that can be written again; elsewhere there is none and saving downloads a new file. Kept in
 * its own IndexedDB, so a reload still knows the file; the browser asks again before writing.
 */
import { browser } from '$app/env';

/** A file the browser lets the site write to again. */
export interface WritableFileHandle {
	readonly kind: 'file';
	readonly name: string;
	getFile(): Promise<File>;
	createWritable(): Promise<{ write(data: Blob): Promise<void>; close(): Promise<void> }>;
	queryPermission?(options: { mode: 'readwrite' }): Promise<PermissionState>;
	requestPermission?(options: { mode: 'readwrite' }): Promise<PermissionState>;
}

interface PickerType {
	description: string;
	accept: Record<string, string[]>;
}
type OpenFilePicker = (options: {
	types?: PickerType[];
	excludeAcceptAllOption?: boolean;
	multiple?: false;
}) => Promise<WritableFileHandle[]>;

const openFilePicker = (): OpenFilePicker | undefined =>
	browser ? (globalThis as { showOpenFilePicker?: OpenFilePicker }).showOpenFilePicker : undefined;

/** Whether this browser can open a file it may write to again. */
export const fileAccess: boolean =
	browser && typeof openFilePicker() === 'function' && 'showSaveFilePicker' in globalThis;

const DB = 'arkham-life-file';
const STORE = 'handles';
const KEY = 'database';

function idb<T>(run: (store: IDBObjectStore) => IDBRequest<T>, mode: IDBTransactionMode) {
	return new Promise<T>((resolve, reject) => {
		const open = indexedDB.open(DB, 1);
		open.onupgradeneeded = () => open.result.createObjectStore(STORE);
		open.onerror = () => reject(open.error);
		open.onsuccess = () => {
			const db = open.result;
			const request = run(db.transaction(STORE, mode).objectStore(STORE));
			request.onsuccess = () => {
				resolve(request.result);
				db.close();
			};
			request.onerror = () => {
				reject(request.error);
				db.close();
			};
		};
	});
}

class DatabaseFileHandle {
	#handle = $state<WritableFileHandle | null>(null);
	#restored: Promise<void> | null = null;

	/** The file, once `restore` has read it back. */
	get current(): WritableFileHandle | null {
		return this.#handle;
	}

	/** Read back the file of an earlier visit; once per page load. */
	restore(): Promise<void> {
		if (!fileAccess) return Promise.resolve();
		this.#restored ??= idb<WritableFileHandle | undefined>((s) => s.get(KEY), 'readonly').then(
			(h) => {
				// One set meanwhile, by opening or saving, is newer.
				if (h && this.#handle === null) this.#handle = h;
			},
			() => {}
		);
		return this.#restored;
	}

	async set(handle: WritableFileHandle | null): Promise<void> {
		this.#handle = handle;
		if (!fileAccess) return;
		try {
			if (handle) await idb((s) => s.put(handle, KEY), 'readwrite');
			else await idb((s) => s.delete(KEY), 'readwrite');
		} catch {
			// Not kept: after a reload, Save asks where again.
		}
	}

	clear(): Promise<void> {
		return this.set(null);
	}
}

export const databaseFile = new DatabaseFileHandle();

/** The browser's Open dialog for an `.ahlifedb`; null when cancelled. */
export async function pickDatabaseFile(
	type: PickerType
): Promise<{ file: File; handle: WritableFileHandle } | null> {
	const picker = openFilePicker();
	if (!picker) return null;
	try {
		const [handle] = await picker({ types: [type], multiple: false });
		return handle ? { file: await handle.getFile(), handle } : null;
	} catch (err) {
		if (err instanceof DOMException && err.name === 'AbortError') return null;
		throw err;
	}
}

/** Write into the file, asking the browser's leave first when it hasn't been given this visit.
 *  False when it is refused or the file can't be written (moved, deleted). */
export async function writeFile(handle: WritableFileHandle, blob: Blob): Promise<boolean> {
	try {
		const mode = { mode: 'readwrite' } as const;
		if ((await handle.queryPermission?.(mode)) !== 'granted') {
			if ((await handle.requestPermission?.(mode)) !== 'granted') return false;
		}
		const writable = await handle.createWritable();
		await writable.write(blob);
		await writable.close();
		return true;
	} catch {
		return false;
	}
}
