/** The `[handle]` segment of a profile's URL: its subject's player code, then after a `~` the player
 *  code of its sub-profile that shows (`/p/private/48N-ZSK-T5F~WPT-QZJ-KND/cards`), then `-solo` for
 *  the solo play view of whichever player shows (`/p/private/48N-ZSK-T5F-solo/cards`). A player code
 *  is capitals and digits in threes, so a lowercase `-solo` is never part of one. */

const SEPARATOR = '~';
const SOLO = '-solo';

interface ProfileHandle {
	/** The profile's own player code. */
	main: string;
	/** The sub-profile that shows in its place; null for the profile itself. */
	sub: string | null;
	/** Its solo play view shows. */
	solo: boolean;
}

export function parseProfileHandle(handle: string): ProfileHandle {
	const solo = handle.endsWith(SOLO);
	const [main, ...rest] = (solo ? handle.slice(0, -SOLO.length) : handle).split(SEPARATOR);
	return { main, sub: rest.length ? rest.join(SEPARATOR) : null, solo };
}

export const profileHandle = (main: string, sub: string | null = null, solo = false): string =>
	`${sub === null ? main : `${main}${SEPARATOR}${sub}`}${solo ? SOLO : ''}`;
