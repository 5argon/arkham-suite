/**
 * arkham.life files: gzip-compressed JSON under a per-kind extension. Reading also takes the same
 * JSON uncompressed, telling the two apart by the gzip magic bytes, not the file name: the site
 * never writes it, but another program might.
 */
import { gunzipSync, gzipSync, strFromU8, strToU8 } from 'fflate';

import * as m from '$lib/paraglide/messages.js';
import { saveBinaryFile, type SavedFile } from '$lib/save-file';
import type { WritableFileHandle } from './database-file.svelte';

export type FileKind = 'db' | 'campaign' | 'profile';

export const FILE_EXTENSION: Record<FileKind, string> = {
	db: '.ahlifedb',
	campaign: '.ahlifecam',
	profile: '.ahlifepro'
};

/** What the Open and Save dialogs list a kind of file as. */
export function fileType(kind: FileKind): {
	description: string;
	accept: Record<string, string[]>;
} {
	return {
		description: fileDescription(kind),
		accept: { 'application/gzip': [FILE_EXTENSION[kind]] }
	};
}

function fileDescription(kind: FileKind): string {
	if (kind === 'db') return m.database_file_db();
	if (kind === 'campaign') return m.database_file_campaign();
	return m.database_file_profile();
}

export function gzipJsonText(text: string): Uint8Array<ArrayBuffer> {
	// fflate types the result as Uint8Array<ArrayBufferLike>; it is always ArrayBuffer-backed.
	return gzipSync(strToU8(text)) as Uint8Array<ArrayBuffer>;
}

/** The text of a gzip stream written by `gzipJsonText`. */
export function gunzipJsonText(bytes: Uint8Array): string {
	return strFromU8(gunzipSync(bytes));
}

/** A filesystem-safe fragment of a user-typed name. */
export function safeFileName(name: string): string {
	return name.replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 40) || 'untitled';
}

/** `<prefix>-<name><suffix>-<YYYY-MM-DD>`, without an extension. */
export function fileStem(prefix: string, name: string, suffix = ''): string {
	return `${prefix}-${safeFileName(name)}${suffix}-${new Date().toISOString().slice(0, 10)}`;
}

/** Offer `text` for saving; null when the user cancelled the dialog. `name` replaces the suggested
 *  name, extension included, and the dialog opens in `startIn`'s folder. */
export function saveArtifact(
	kind: FileKind,
	stem: string,
	text: string,
	at: { name?: string; startIn?: WritableFileHandle } = {}
): Promise<SavedFile | null> {
	const description = fileDescription(kind);
	const extension = FILE_EXTENSION[kind];
	return saveBinaryFile({
		suggestedName: at.name ?? stem + extension,
		startIn: at.startIn,
		data: gzipJsonText(text),
		mime: 'application/gzip',
		extension,
		description
	});
}

/** Parse a picked file, gzipped or plain JSON. Throws on an unreadable file. */
export async function readDataFile(file: File): Promise<unknown> {
	const bytes = new Uint8Array(await file.arrayBuffer());
	const isGzip = bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b;
	return JSON.parse(isGzip ? gunzipJsonText(bytes) : new TextDecoder().decode(bytes));
}
