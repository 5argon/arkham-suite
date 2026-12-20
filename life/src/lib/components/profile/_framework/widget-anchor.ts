/** Finding a widget's place on the page and keeping it there: the one a URL names after its `#`, or
 *  the one that was on screen. */

/** What a user does to move the page themselves. */
const TAKES_OVER = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
const HOLD_MS = 3000;

/** The widget of that id among the rows. */
export function widgetOf(id: string, rows: HTMLElement): HTMLElement | null {
	const target = id ? document.getElementById(id) : null;
	return target && rows.contains(target) ? target : null;
}

/** A widget and how far down the screen its top is. */
export interface WidgetPlace {
	id: string;
	at: number;
}

/** The first widget on screen that ends below `top`. */
export function widgetOnScreen(top: number): WidgetPlace | null {
	const frames = [...document.querySelectorAll<HTMLElement>('.widget-frame[id]')];
	const frame = frames.find((f) => f.getBoundingClientRect().bottom > top);
	return frame ? { id: frame.id, at: frame.getBoundingClientRect().top } : null;
}

/** The widget `markPlace` last put back, and where the page was scrolled then. */
let placed: { id: string; at: number; y: number } | null = null;

/** Notes which widget is at the top of the screen, below `top`, and where. Calling what it returns
 *  puts that widget of another profile's same page there, and keeps it there the same way. */
export function markPlace(top: number): () => void {
	// While the page hasn't been scrolled since, the mark is the same, so rounding never adds up.
	let mark = placed?.y === window.scrollY ? placed : null;
	if (!mark) {
		const place = widgetOnScreen(top);
		if (!place) return () => {};
		mark = { ...place, y: window.scrollY };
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
export function hold(place: () => void, rows: HTMLElement): () => void {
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
