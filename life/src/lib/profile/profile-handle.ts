/** The `[handle]` segment of a profile's URL: its subject's uid, then after a `~` the uid of its
 *  sub-profile that shows (`/p/private/48N-ZSK-T5F~WPT-QZJ-KND/cards`). */

const SEPARATOR = '~';

interface ProfileHandle {
	/** The profile's own uid. */
	main: string;
	/** The sub-profile that shows in its place; null for the profile itself. */
	sub: string | null;
}

export function parseProfileHandle(handle: string): ProfileHandle {
	const [main, ...rest] = handle.split(SEPARATOR);
	return { main, sub: rest.length ? rest.join(SEPARATOR) : null };
}

export const profileHandle = (main: string, sub: string | null = null): string =>
	sub === null ? main : `${main}${SEPARATOR}${sub}`;
