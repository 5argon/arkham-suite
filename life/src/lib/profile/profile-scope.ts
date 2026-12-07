/**
 * Profiles live under a scope followed by a handle, and all scopes mount the same subtree:
 *
 * - `/p/private/<player code>/…`: a roster member or play group, rebuilt live from this browser's database.
 * - `/p/external/<player code>/…`: an `.ahlifepro` opened from a file, kept in this browser until unloaded.
 * - `/p/gd/<id>/…`, `/p/dr/<id>/…`: an `.ahlifepro` hosted on Google Drive or Dropbox, downloaded
 *   on every visit (`$lib/viewer/hosted-source.ts`).
 */

const PROFILE_SCOPES = ['private', 'external', 'gd', 'dr'] as const;
export type ProfileScope = (typeof PROFILE_SCOPES)[number];

export function isProfileScope(s: string): s is ProfileScope {
	return (PROFILE_SCOPES as readonly string[]).includes(s);
}
