import type { DatabaseDocument } from './document';

/** Where the whole document is loaded from and saved to, and its photos apart from it. */
export interface PersistenceAdapter {
	/** The stored value, unvalidated, or null when nothing is stored. */
	load(): Promise<unknown>;
	save(doc: DatabaseDocument): Promise<void>;
	clear(): Promise<void>;
	/** A record's photo by attachment id; null when it isn't stored. */
	getAttachment(id: string): Promise<Blob | null>;
	putAttachment(id: string, photo: Blob): Promise<void>;
	deleteAttachment(id: string): Promise<void>;
	/** Every stored attachment id. */
	attachmentIds(): Promise<string[]>;
	clearAttachments(): Promise<void>;
	/** Delete the whole storage, the autosave history too, even when it can't be opened. */
	destroy(): Promise<void>;
}
