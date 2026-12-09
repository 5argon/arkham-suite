/** Which plays a profile counts by how many played: every play, a player's solo plays alone (their
 *  solo play view), or every play but solo ones (when solo plays count only in the solo play view). */
export type PlayMode = 'all' | 'solo' | 'multiplayer';

const SOLO_SUFFIX = '-solo';

/** The precompute cache key of a player's solo play view. */
export const soloSubjectKey = (playerCode: string): string => `${playerCode}${SOLO_SUFFIX}`;

/** A cache key's subject and whether it is that subject's solo play view. */
export function parseSubjectKey(key: string): { code: string; solo: boolean } {
	return key.endsWith(SOLO_SUFFIX)
		? { code: key.slice(0, -SOLO_SUFFIX.length), solo: true }
		: { code: key, solo: false };
}

/** Whether a play of `players` (null when unknown) counts in a profile of `mode`. Solo is one player,
 *  true solo or multi-handed. */
export function playModeCounts(mode: PlayMode, players: number | null): boolean {
	if (mode === 'all') return true;
	return (players === 1) === (mode === 'solo');
}
