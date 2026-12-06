/**
 * Profiles live under a scope followed by a subject id: `/p/private/<uid>/…` (rebuilt live from
 * this browser's database) and `/p/external/<uid>/…` (an imported `.ahlifepro`, frozen). Both mount
 * the same subtree.
 */

const PROFILE_SCOPES = ['private', 'external'] as const;
export type ProfileScope = (typeof PROFILE_SCOPES)[number];

export function isProfileScope(s: string): s is ProfileScope {
	return (PROFILE_SCOPES as readonly string[]).includes(s);
}
