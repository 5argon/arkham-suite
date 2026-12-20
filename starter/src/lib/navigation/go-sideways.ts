import { goto } from '$app/navigation';

/**
 * Goes to a page beside this one, such as another card of the same pack, in place of this one in
 * history. Its back button keeps leading where this page's did, so hopping between cards never
 * leaves a trail of cards to walk back through.
 */
export function goSideways(href: string): Promise<void> {
	return goto(href, { replace: true, state: { sideways: true } });
}

/**
 * Changes the address of this page for something picked on it, such as a filter. It isn't a new page, so
 * nothing scrolls and the back button keeps leading where it did.
 */
export function refineHere(href: URL): Promise<void> {
	return goto(href, { replace: true, reset: false, state: { sideways: true } });
}
