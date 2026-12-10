/** Saving the Database (`.ahlifedb`) and compiled profiles (`.ahlifepro`). */
import type { CompiledProfileFile } from './compiled-profile';
import { rebakeManaged, toPlainDocument, type DatabaseDocument } from './document';
import { databaseFile, writeFile } from './database-file.svelte';
import { fileStem, gzipJsonText, saveArtifact } from './file-format';
import { saveStatus } from './save-status.svelte';

/** The saved JSON: managed participants re-baked, derived cache dropped, and the records' photos
 *  (attachment id → AVIF as base64) last. */
export function serializeDatabase(
	doc: DatabaseDocument,
	attachments: Record<string, string>
): string {
	const plain = toPlainDocument(doc);
	rebakeManaged(plain);
	return JSON.stringify({ ...plain, attachments }, null, 2);
}

/**
 * Save the whole Database. `save` writes into the file it was opened from or last saved to, where
 * the browser allows (else, or when that fails, it asks where like `saveAs`); `saveAs` opens the Save
 * dialog on that file's folder and name. A completed `.ahlifedb` save becomes the latest save, and
 * the file picked becomes the one Save writes to.
 */
export async function saveDatabase(
	doc: DatabaseDocument,
	attachments: Record<string, string>,
	mode: 'save' | 'saveAs'
): Promise<boolean> {
	const text = serializeDatabase(doc, attachments);
	await databaseFile.restore();
	const current = databaseFile.current;
	if (mode === 'save' && current) {
		const blob = new Blob([gzipJsonText(text)], { type: 'application/gzip' });
		if (await writeFile(current, blob)) {
			saveStatus.recordSave(doc, { name: current.name, bytes: blob.size, savedAt: Date.now() });
			return true;
		}
	}
	const stem = fileStem('arkham-life', 'database');
	const saved = await saveArtifact('db', stem, text, {
		name: current?.name,
		startIn: current ?? undefined
	});
	if (!saved) return false;
	const { handle, ...file } = saved;
	saveStatus.recordSave(doc, { ...file, savedAt: Date.now() });
	await databaseFile.set(handle ?? null);
	return true;
}

/** Save a stored value the app could not open, verbatim. */
export async function saveUnreadableDatabase(value: unknown): Promise<boolean> {
	const saved = await saveArtifact(
		'db',
		fileStem('arkham-life', 'unreadable'),
		JSON.stringify(value, null, 2)
	);
	return saved !== null;
}

export async function saveCompiledProfile(file: CompiledProfileFile): Promise<boolean> {
	// Names repeat and change; the player code identifies the subject.
	const stem = fileStem(
		'arkham-life',
		file.subject.name,
		`-${file.subject.playerCode}-compiled-profile`
	);
	// Unindented: indentation repeats down every nested subject, a fifth of the gzipped file.
	return (await saveArtifact('profile', stem, JSON.stringify(file))) !== null;
}
