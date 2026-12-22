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
 * Goes sideways to `prev` on ← and to `next` on →. Ignored while typing in a field, or with a modifier
 * held so that ⌘← still reaches the browser.
 */
export function arrowSideways(
	event: KeyboardEvent,
	prev: string | null,
	next: string | null
): void {
	if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
	const target = event.target as HTMLElement | null;
	if (
		target &&
		(['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable)
	)
		return;
	const to = event.key === 'ArrowLeft' ? prev : event.key === 'ArrowRight' ? next : null;
	if (!to) return;
	event.preventDefault();
	goSideways(to);
}

/**
 * Changes the address of this page for something picked on it, such as a filter. It isn't a new page, so
 * nothing scrolls and the back button keeps leading where it did.
 */
export function refineHere(href: URL): Promise<void> {
	return goto(href, { replace: true, reset: false, state: { sideways: true } });
}
