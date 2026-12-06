/**
 * Save a file where the user picks: the native Save dialog (`showSaveFilePicker`, Chromium in a
 * secure context), else a plain download. Resolves null when the user cancelled the dialog.
 */
import type { WritableFileHandle } from '$lib/database/database-file.svelte';

export interface SavedFile {
	name: string;
	bytes: number;
	/** The file picked in the Save dialog, which can be written again; none for a download. */
	handle?: WritableFileHandle;
}

interface SaveFilePickerOptions {
	suggestedName?: string;
	/** A file whose folder the dialog opens in. */
	startIn?: WritableFileHandle;
	types?: { description?: string; accept: Record<string, string[]> }[];
}
type SaveFilePicker = (options?: SaveFilePickerOptions) => Promise<WritableFileHandle>;

async function saveBlob(opts: {
	suggestedName: string;
	startIn?: WritableFileHandle;
	blob: Blob;
	mime: string;
	extension: string;
	description: string;
}): Promise<SavedFile | null> {
	const { suggestedName, startIn, blob, mime, extension, description } = opts;

	const picker = (globalThis as { showSaveFilePicker?: SaveFilePicker }).showSaveFilePicker;
	if (typeof picker === 'function') {
		try {
			const handle = await picker({
				suggestedName,
				...(startIn ? { startIn } : {}),
				types: [{ description, accept: { [mime]: [extension] } }]
			});
			const writable = await handle.createWritable();
			await writable.write(blob);
			await writable.close();
			return { name: handle.name, bytes: blob.size, handle };
		} catch (err) {
			if (err instanceof DOMException && err.name === 'AbortError') return null;
			// Any other failure (SecurityError, …) falls back to a download.
		}
	}

	const url = URL.createObjectURL(blob);
	const a = document.createElement('a');
	a.href = url;
	a.download = suggestedName;
	a.click();
	URL.revokeObjectURL(url);
	return { name: suggestedName, bytes: blob.size };
}

export async function saveBinaryFile(opts: {
	suggestedName: string;
	/** A file whose folder the Save dialog opens in. */
	startIn?: WritableFileHandle;
	data: Uint8Array<ArrayBuffer> | Blob;
	mime?: string;
	extension?: string;
	/** What the Save dialog calls this kind of file. */
	description: string;
}): Promise<SavedFile | null> {
	const mime = opts.mime ?? 'application/octet-stream';
	const blob = opts.data instanceof Blob ? opts.data : new Blob([opts.data], { type: mime });
	return saveBlob({
		suggestedName: opts.suggestedName,
		startIn: opts.startIn,
		blob,
		mime,
		extension: opts.extension ?? '',
		description: opts.description
	});
}
