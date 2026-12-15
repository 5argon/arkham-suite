import type { MlaClass } from '@5argon/arkham-mla';

import { getLocale } from '$lib/paraglide/runtime.js';

export function mlaDate(date: string): string {
	return new Date(`${date}T00:00:00`).toLocaleDateString(getLocale(), { dateStyle: 'long' });
}

/**
 * The class's color from the site theme, at a shade from 50 to 950.
 */
export function mlaClassColor(cardClass: MlaClass, shade: number): string {
	return `var(--color-${cardClass}-${shade})`;
}

/**
 * Who is picked after a click on the select screen: `null` is the square for no investigator.
 * A plain click picks 1P and a click as the second player picks 2P. Once there are two, there stay
 * two: the square for no investigator does nothing, and picking one player's investigator for the
 * other swaps them.
 */
export function mlaPick(players: string[], code: string | null, second: boolean): string[] {
	const [first, other] = players;
	if (other === undefined) {
		if (code === null) return [];
		if (!second || first === undefined || code === first) return [code];
		return [first, code];
	}
	if (code === null) return players;
	if (second) return code === first ? [other, first] : [first, code];
	return code === other ? [other, first] : [code, other];
}
