/** A picked image made into a record's photo and stored, as the editor and the Photos page do it. */
import { databaseStore, PhotoStoreStalled } from '$lib/database/database.svelte';
import * as m from '$lib/paraglide/messages.js';
import { encodePhoto } from './encode-photo';

/** Make `file` into the record's photo; the message to show when it couldn't be, else null. */
export async function attachPhotoFile(recordId: string, file: File): Promise<string | null> {
	try {
		const encoded = await encodePhoto(file);
		await databaseStore.attachPhoto(recordId, encoded.photo);
		return null;
	} catch (err) {
		console.error('The photo could not be made', err);
		if (err instanceof PhotoStoreStalled) return m.archive_photo_store_stalled();
		if (err instanceof Error && err.name === 'EncodingError') return m.archive_photo_unreadable();
		return m.archive_photo_failed();
	}
}
