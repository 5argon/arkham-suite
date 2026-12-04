import { goto } from '$app/navigation';

/**
 * Goes to a page beside this one, such as another card of the same pack, in place of this one in
 * history. Its back button keeps leading where this page's did, so hopping between cards never
 * leaves a trail of cards to walk back through.
 */
export function goSideways(href: string): Promise<void> {
	// eslint-disable-next-line svelte/no-navigation-without-resolve
	return goto(href, { replace: true, state: { sideways: true } });
}
