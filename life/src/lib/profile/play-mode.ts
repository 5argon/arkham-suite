/** Which plays a profile counts by how many played: every play, a player's solo plays alone (their
 *  solo play view), their true solo plays alone (one player with one deck, the solo play view's True
 *  Solo Only), or every play but solo ones (when solo play stats are kept apart). */
export type PlayMode = 'all' | 'solo' | 'trueSolo' | 'multiplayer';

/** The views a player can have beside their own. */
export type SoloView = 'solo' | 'trueSolo';

const SUFFIX: Record<SoloView, string> = { solo: '-solo', trueSolo: '-truesolo' };

/** The precompute cache key of a player's solo play view, or of its true solo plays alone. */
export const soloSubjectKey = (playerCode: string, view: SoloView = 'solo'): string =>
	`${playerCode}${SUFFIX[view]}`;

/** A cache key's subject, and which of its views it is (null: the subject itself). */
export function parseSubjectKey(key: string): { code: string; view: SoloView | null } {
	for (const view of ['trueSolo', 'solo'] as const)
		if (key.endsWith(SUFFIX[view])) return { code: key.slice(0, -SUFFIX[view].length), view };
	return { code: key, view: null };
}

/** Whether a play of `players` (null when unknown) counts in a profile of `mode`. Solo is one player,
 *  true solo or multi-handed; true solo is one player with one deck. */
export function playModeCounts(
	mode: PlayMode,
	players: number | null,
	multiHanded: boolean | undefined
): boolean {
	const solo = players === 1;
	if (mode === 'all') return true;
	if (mode === 'solo') return solo;
	if (mode === 'trueSolo') return solo && !multiHanded;
	return !solo;
}
