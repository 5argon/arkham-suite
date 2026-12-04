/** Jumping to the widget a URL names after its `#`. */

/** What a user does to move the page themselves. */
const TAKES_OVER = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
const HOLD_MS = 3000;

/** Puts the element the URL's hash names at the top of the screen, and keeps it there while the page
 *  above it is still settling, until the user takes over. Returns what stops it. */
export function jumpToHash(hash: string, rows: HTMLElement): () => void {
	const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
	if (!target || !rows.contains(target)) return () => {};
	return hold(() => target.scrollIntoView(), rows);
}

/** The widget `markPlace` last put back, and where the page was scrolled then. */
let placed: { id: string; at: number; y: number } | null = null;

/** Notes which widget is at the top of the screen, below `top`, and where. Calling what it returns
 *  puts that widget of another profile's same page there, and keeps it there the same way. */
export function markPlace(top: number): () => void {
	// While the page hasn't been scrolled since, the mark is the same, so rounding never adds up.
	let mark = placed?.y === window.scrollY ? placed : null;
	if (!mark) {
		const frames = [...document.querySelectorAll<HTMLElement>('.widget-frame[id]')];
		const frame = frames.find((f) => f.getBoundingClientRect().bottom > top);
		if (!frame) return () => {};
		mark = { id: frame.id, at: frame.getBoundingClientRect().top, y: window.scrollY };
	}
	const { id, at } = mark;
	return () => {
		const target = document.getElementById(id);
		const rows = target?.closest<HTMLElement>('.widget-rows');
		if (!target || !rows) return;
		hold(() => {
			window.scrollBy(0, target.getBoundingClientRect().top - at);
			placed = { id, at, y: window.scrollY };
		}, rows);
	};
}

/** Runs `place` now and whenever the rows change size, until the user takes over. Returns what stops
 *  it. */
function hold(place: () => void, rows: HTMLElement): () => void {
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
