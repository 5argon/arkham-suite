/** Jumping to the widget a URL names after its `#`. */

/** What a user does to move the page themselves. */
const TAKES_OVER = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
const HOLD_MS = 3000;

/** Puts the element the URL's hash names at the top of the screen, and keeps it there while the page
 *  above it is still settling, until the user takes over. Returns what stops it. */
export function jumpToHash(hash: string, rows: HTMLElement): () => void {
	const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
	if (!target || !rows.contains(target)) return () => {};
	const place = () => target.scrollIntoView();
	const observer = new ResizeObserver(place);
	const stop = () => {
		observer.disconnect();
		clearTimeout(timer);
		for (const type of TAKES_OVER) removeEventListener(type, stop, true);
	};
	const timer = setTimeout(stop, HOLD_MS);
	for (const type of TAKES_OVER) addEventListener(type, stop, { capture: true, passive: true });
	place();
	observer.observe(rows);
	return stop;
}
