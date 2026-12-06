import * as m from '$lib/paraglide/messages.js';

import { DatabaseError, type DatabaseErrorCode } from './errors';

const MESSAGES: Record<DatabaseErrorCode, (detail: DatabaseError['detail']) => string> = {
	'database-unrecognized': () => m.database_error_unrecognized(),
	'database-version': (d) => m.database_error_version({ found: d.found, expected: d.expected }),
	'database-unreadable-pending': () => m.database_error_unreadable_pending(),
	'share-unrecognized': () => m.database_error_share_unrecognized(),
	'share-newer': (d) => m.database_error_share_newer({ found: d.found }),
	'share-incomplete': () => m.database_error_share_incomplete(),
	'profile-unrecognized': () => m.database_error_profile_unrecognized(),
	'profile-newer': (d) => m.database_error_profile_newer({ found: d.found }),
	'profile-too-old': (d) => m.database_error_profile_too_old({ found: d.found })
};

/** What to tell a person about a failed load, open or import. An error without a code (a parse
 *  failure, a storage failure) shows its own text. */
export function errorMessage(e: unknown): string {
	if (e instanceof DatabaseError) return MESSAGES[e.code](e.detail);
	// The browser holds storage a newer version of the site made.
	if (e instanceof DOMException && e.name === 'VersionError')
		return m.database_error_storage_version();
	return e instanceof Error ? e.message : m.database_open_error();
}
