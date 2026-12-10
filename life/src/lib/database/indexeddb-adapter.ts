import { toPlainDocument, type DatabaseDocument } from './document';
import { ATTACHMENT_STORE, DOCUMENT_STORE, deleteDb, hasIndexedDb, openDb, tx } from './idb';
import type { PersistenceAdapter } from './persistence';
import { PHOTO_TYPE } from '$lib/photo/photo-store';

/** The active document lives under this one key. */
const DOC_KEY = 'current';

/** One request on a store (the document's by default); a no-op resolving `undefined` without
 *  IndexedDB. */
async function request<T>(
	mode: IDBTransactionMode,
	run: (store: IDBObjectStore) => IDBRequest<T>,
	store = DOCUMENT_STORE
): Promise<T | undefined> {
	if (!hasIndexedDb()) return undefined;
	const db = await openDb();
	try {
		return await tx(db, store, mode, run);
	} finally {
		db.close();
	}
}

export class IndexedDbAdapter implements PersistenceAdapter {
	async load(): Promise<unknown> {
		return (await request('readonly', (s) => s.get(DOC_KEY))) ?? null;
	}

	async save(doc: DatabaseDocument): Promise<void> {
		await request('readwrite', (s) => s.put(toPlainDocument(doc), DOC_KEY));
	}

	async clear(): Promise<void> {
		await request('readwrite', (s) => s.delete(DOC_KEY));
	}

	async getAttachment(id: string): Promise<Blob | null> {
		const stored = await request<ArrayBuffer | Blob>(
			'readonly',
			(s) => s.get(id),
			ATTACHMENT_STORE
		);
		if (!stored) return null;
		return stored instanceof Blob ? stored : new Blob([stored], { type: PHOTO_TYPE });
	}

	/** Kept as bytes: Safari can't store a Blob in a private window's IndexedDB. */
	async putAttachment(id: string, photo: Blob): Promise<void> {
		const bytes = await photo.arrayBuffer();
		await request('readwrite', (s) => s.put(bytes, id), ATTACHMENT_STORE);
	}

	async deleteAttachment(id: string): Promise<void> {
		await request('readwrite', (s) => s.delete(id), ATTACHMENT_STORE);
	}

	async attachmentIds(): Promise<string[]> {
		const keys = await request('readonly', (s) => s.getAllKeys(), ATTACHMENT_STORE);
		return (keys ?? []).map(String);
	}

	async clearAttachments(): Promise<void> {
		await request('readwrite', (s) => s.clear(), ATTACHMENT_STORE);
	}

	async destroy(): Promise<void> {
		if (hasIndexedDb()) await deleteDb();
	}
}
