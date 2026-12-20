import { on } from 'svelte/events';
import type { Attachment } from 'svelte/attachments';

const SCROLL_KEYS = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '];
const UP_KEYS = ['ArrowUp', 'PageUp', 'Home'];

const overlays: Element[] = [];
let unlockKeys: (() => void) | null = null;

function hasRoom(element: Element, dx: number, dy: number): boolean {
	const vertical = Math.abs(dy) >= Math.abs(dx);
	const style = getComputedStyle(element);
	if (!/auto|scroll/.test(vertical ? style.overflowY : style.overflowX)) return false;
	const at = vertical ? element.scrollTop : Math.abs(element.scrollLeft);
	const room = vertical
		? element.scrollHeight - element.clientHeight
		: element.scrollWidth - element.clientWidth;
	return (vertical ? dy : dx) < 0 ? at > 0 : at < room - 1;
}

const overlayOf = (target: Element | null): Element | null =>
	[...overlays].reverse().find((overlay) => overlay.contains(target)) ?? null;

function canScroll(target: Element | null, dx: number, dy: number): boolean {
	const overlay = overlayOf(target);
	for (let el = target; el && el !== document.body && el !== document.documentElement;) {
		if (hasRoom(el, dx, dy)) return true;
		if (el === overlay) return false;
		el = el.parentElement;
	}
	return false;
}

const elementOf = (e: Event): Element | null => (e.target instanceof Element ? e.target : null);

const isField = (target: Element | null): boolean =>
	!!target?.closest('input, textarea, select, [contenteditable="true"]');

function isPressable(target: Element | null): boolean {
	const pressed = target?.closest('button, a, summary, [role="button"]');
	return !!pressed && pressed !== overlayOf(target);
}

function lockKeys(): () => void {
	return on(document, 'keydown', (e) => {
		const target = elementOf(e);
		if (e.defaultPrevented || !SCROLL_KEYS.includes(e.key) || isField(target)) return;
		if (e.key === ' ' && isPressable(target)) return;
		const up = UP_KEYS.includes(e.key) || (e.key === ' ' && e.shiftKey);
		if (!canScroll(target, 0, up ? -1 : 1)) e.preventDefault();
	});
}

function lockPointer(overlay: HTMLElement): () => void {
	let touch: { x: number; y: number } | null = null;
	const stops = [
		on(
			overlay,
			'wheel',
			(e) => {
				if (e.ctrlKey || !e.cancelable) return;
				if (!canScroll(elementOf(e), e.deltaX, e.deltaY)) e.preventDefault();
			},
			{ passive: false }
		),
		on(overlay, 'touchstart', (e) => {
			const [first] = e.touches;
			touch = e.touches.length === 1 ? { x: first.clientX, y: first.clientY } : null;
		}),
		on(
			overlay,
			'touchmove',
			(e) => {
				if (!touch || e.touches.length > 1 || !e.cancelable) return;
				const target = elementOf(e);
				const [first] = e.touches;
				const dx = touch.x - first.clientX;
				const dy = touch.y - first.clientY;
				if (!isField(target) && !canScroll(target, dx, dy)) e.preventDefault();
			},
			{ passive: false }
		)
	];
	return () => stops.forEach((stop) => stop());
}

/**
 * Attach to a full-screen overlay: the page behind it stops scrolling for as
 * long as the overlay is in the document.
 *
 * It stops the wheel, touches and keys that would scroll the page. Hiding the
 * page's overflow, or stopping the wheel on the document, makes WebKit go over
 * the whole page again when the overlay opens and once more when it closes.
 */
export const lockPageScroll: Attachment<HTMLElement> = (overlay) => {
	overlays.push(overlay);
	unlockKeys ??= lockKeys();
	const unlockPointer = lockPointer(overlay);
	return () => {
		unlockPointer();
		overlays.splice(overlays.indexOf(overlay), 1);
		if (overlays.length) return;
		unlockKeys?.();
		unlockKeys = null;
	};
};
