/**
 * Why a file or a stored value was refused. The code is what the layers below know; the words a
 * person reads come from `errorMessage` (error-message.ts).
 */
export type DatabaseErrorCode =
	/** Not a database document at all. */
	| 'database-unrecognized'
	/** A database document of another format version. `found`, `expected`. */
	| 'database-version'
	/** The stored document failed to load and has not been saved out or discarded yet. */
	| 'database-unreadable-pending'
	/** Not a shared campaign file. */
	| 'share-unrecognized'
	/** A shared campaign of a later format. `found`. */
	| 'share-newer'
	/** A shared campaign without its participants or decks. */
	| 'share-incomplete'
	/** Not a compiled profile file. */
	| 'profile-unrecognized'
	/** A compiled profile of a later format. `found`. */
	| 'profile-newer'
	/** A compiled profile of a format the widgets cannot read. `found`. */
	| 'profile-too-old';

export class DatabaseError extends Error {
	readonly code: DatabaseErrorCode;
	/** The values the code's message names. */
	readonly detail: Readonly<Record<string, string | number>>;

	constructor(code: DatabaseErrorCode, detail: Record<string, string | number> = {}) {
		super(code);
		this.name = 'DatabaseError';
		this.code = code;
		this.detail = detail;
	}
}
