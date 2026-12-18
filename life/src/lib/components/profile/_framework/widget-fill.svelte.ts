import { flushSync, tick } from 'svelte';
import { SvelteSet } from 'svelte/reactivity';
import { page } from '$app/state';

/** How long to draw for before the browser gets to paint and answer the user again. */
const FRAME_MS = 10;
/** The page still counts as scrolling this long after it last moved. */
const SCROLLING_MS = 150;
const SCROLLS = ['scroll', 'wheel', 'touchmove'] as const;

/** The browser has shown what was drawn. */
const painted = () =>
	new Promise<void>((done) => requestAnimationFrame(() => setTimeout(() => done())));

/**
 * Draws a page's widget rows in the order they are needed: those on screen before the page shows,
 * the rest a few at a time after. A long page has tens of thousands of elements, and drawn in one go
 * nothing shows until the last. A row not drawn yet has only its widgets' frames, so the page can
 * already be jumped around.
 *
 * Rows drawn above what is on screen never move it.
 */
export class WidgetFill {
	#drawn = new SvelteSet<string>();
	/** The page with every row drawn. Rows a switch on it brings in later are drawn with it. */
	#full = $state<string | null>(null);
	#rows: () => HTMLElement | undefined;
	#keys: () => string[];
	/** Counts the pages shown, so drawing for the one before stops. */
	#run = 0;
	#scrolledAt = 0;
	/** Where this last scrolled the page to. */
	#scrolledTo = 0;
	/** What a correction couldn't scroll yet: a part of a pixel, or past the end of the page. */
	#owed = 0;

	/** `rows` holds an element for each of `keys`, in their order. */
	constructor(rows: () => HTMLElement | undefined, keys: () => string[]) {
		this.#rows = rows;
		this.#keys = keys;
	}

	shows(key: string): boolean {
		return this.#drawn.has(key) || this.#full === page.url.pathname;
	}

	/** Draws what is on screen, starting with the row of `target`, which `place` scrolls to. False
	 *  when another page showed meanwhile. */
	async screen(target: Element | null, place: () => void): Promise<boolean> {
		const run = ++this.#run;
		this.#full = null;
		this.#owed = 0;
		await tick();
		if (run !== this.#run) return false;
		const keys = this.#keys();
		for (const key of this.#drawn) if (!keys.includes(key)) this.#drawn.delete(key);
		if (target) this.#draw(this.#elements().findIndex((row) => row.contains(target)));
		place();
		for (let i = this.#onScreen(1); i >= 0; i = this.#onScreen(1)) {
			this.#draw(i);
			place();
		}
		return true;
	}

	/** Draws the rest, a few rows a frame. */
	async rest(): Promise<void> {
		const run = this.#run;
		const rows = this.#rows();
		// The browser's own way of keeping the place would correct it twice, and Safari has none.
		rows?.style.setProperty('overflow-anchor', 'none');
		this.#scrolledTo = window.scrollY;
		const scrolled = (e: Event) => {
			if (e.type === 'scroll' && window.scrollY === this.#scrolledTo) return;
			this.#scrolledAt = performance.now();
			this.#owed = 0;
		};
		for (const type of SCROLLS) addEventListener(type, scrolled, { passive: true });
		while (run === this.#run && this.#keys().some((key) => !this.#drawn.has(key))) {
			await painted();
			const until = performance.now() + FRAME_MS;
			while (run === this.#run && performance.now() < until) {
				const next = this.#next();
				if (!next) break;
				if (next.above) this.#keepPlace(() => this.#draw(next.index));
				else this.#draw(next.index);
			}
		}
		for (const type of SCROLLS) removeEventListener(type, scrolled);
		if (run !== this.#run) return;
		rows?.style.removeProperty('overflow-anchor');
		this.#full = page.url.pathname;
	}

	stop(): void {
		this.#run++;
	}

	#elements(): Element[] {
		return [...(this.#rows()?.children ?? [])];
	}

	#draw(index: number): void {
		const key = this.#keys()[index];
		if (key === undefined) return;
		this.#drawn.add(key);
		flushSync();
	}

	#undrawn(index: number): boolean {
		return !this.#drawn.has(this.#keys()[index]);
	}

	/** The first row not drawn from the top of the screen to this many screens down, or -1. */
	#onScreen(screens: number): number {
		return this.#elements().findIndex((row, i) => {
			if (!this.#undrawn(i)) return false;
			const { top, bottom } = row.getBoundingClientRect();
			return bottom > 0 && top < innerHeight * screens;
		});
	}

	/** The next row to draw: what scrolling down meets first, then those above from the nearest, then
	 *  the rest. Those above wait while the page scrolls, as drawing them corrects how far it is. */
	#next(): { index: number; above: boolean } | null {
		const rows = this.#elements();
		const top = rows.findIndex((row) => row.getBoundingClientRect().bottom > 0);
		// A row only partly on screen grows upwards too, when one under it is already drawn.
		const above = (index: number) =>
			index < rows.findIndex((row, i) => i >= top && !this.#undrawn(i) && this.#shown(row));
		const near = this.#onScreen(2);
		if (near >= 0) return { index: near, above: above(near) };
		if (performance.now() - this.#scrolledAt > SCROLLING_MS)
			for (let i = top - 1; i >= 0; i--) if (this.#undrawn(i)) return { index: i, above: true };
		const below = rows.findIndex((_, i) => i > top && this.#undrawn(i));
		return below < 0 ? null : { index: below, above: false };
	}

	#shown(row: Element): boolean {
		const { top, bottom } = row.getBoundingClientRect();
		return bottom > 0 && top < innerHeight;
	}

	/** Draws something above the first drawn row on screen, which stays where it is. */
	#keepPlace(draw: () => void): void {
		const row = this.#elements().find((el, i) => !this.#undrawn(i) && this.#shown(el));
		// From the top of the page, as Safari can scroll it meanwhile.
		const from = () => (row ? row.getBoundingClientRect().top + window.scrollY : 0);
		const before = from();
		draw();
		const by = from() - before + this.#owed;
		const scrollY = window.scrollY;
		window.scrollBy(0, by);
		this.#scrolledTo = window.scrollY;
		this.#owed = by - (this.#scrolledTo - scrollY);
	}
}
