import type { Attachment } from 'svelte/attachments';

/**
 * When every font of the page is there, or failed. `document.fonts.ready` alone can pass before any of
 * them started loading.
 */
export function fontsLoaded(): Promise<unknown> {
	return Promise.allSettled([...document.fonts].map((font) => font.load()));
}

export interface FitOptions {
	max: number;
	min: number;
	/**
	 * The height it can take. A text too long for it even at `min` gets taller.
	 */
	height: number;
	/**
	 * Any size from here up is easy to read, so the one with the fewest lines wins over the largest.
	 */
	comfortable?: number;
}

/**
 * Gives an element the largest text size that keeps it within its width and a height, and marks it with
 * `data-fitted` when done.
 */
export function fit({ max, min, height, comfortable = max }: FitOptions): Attachment<HTMLElement> {
	return (element) => {
		const tryAt = (size: number) => {
			element.style.fontSize = `${size}px`;
			return Math.round(element.offsetHeight / size);
		};
		const fits = (size: number) => {
			tryAt(size);
			return element.offsetHeight <= height && element.scrollWidth <= element.offsetWidth;
		};
		const resize = () => {
			let best = max;
			while (best > min && !fits(best)) best--;
			let lines = tryAt(best);
			for (let size = best - 1; size >= comfortable; size--) {
				const fewer = tryAt(size);
				if (fewer < lines) [best, lines] = [size, fewer];
			}
			tryAt(best);
			element.dataset.fitted = String(best);
		};
		// The preview swaps in edited words without making the element again.
		const edits = new MutationObserver(resize);
		void fontsLoaded().then(() => {
			resize();
			edits.observe(element, { childList: true, characterData: true, subtree: true });
		});
		return () => edits.disconnect();
	};
}
