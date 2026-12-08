/**
 * Turns a sheet's slot values into what to draw: text runs, strike lines and ticks, in the sheet's
 * points. Lists wrap to their area, flow on into its `.2` continuation, and shrink until they fit;
 * past the smallest size the last line ends with "…".
 */
import type { ChaosToken } from '@5argon/arkham-kohaku';
import type { LogSheet, LogSheetSlot, SheetLine, SlotValue } from './types';

export const SHEET_FONT = 'Main';

export type Drawn =
	| {
			kind: 'text';
			key: string;
			x: number;
			y: number;
			size: number;
			text: string;
			anchor?: 'middle';
			/** Squeezed to this width when it runs longer. */
			fit?: number;
			rotate?: string;
	  }
	| {
			kind: 'line';
			key: string;
			x1: number;
			y1: number;
			x2: number;
			y2: number;
			width: number;
			rotate?: string;
	  }
	| { kind: 'tick'; key: string; x: number; y: number; s: number; rotate?: string };

/** Chaos token coins in a box, drawn over the sheet as HTML: `x, y` its top-left, rotated by
 *  `angle` degrees around it. */
export interface DrawnTokens {
	key: string;
	x: number;
	y: number;
	w: number;
	angle: number;
	/** Each coin's size and the gap between them, in points. */
	size: number;
	gap: number;
	tokens: ChaosToken[];
}

let canvas: HTMLCanvasElement | null = null;
/** A text's width in points at `size`, in the sheet font. */
export function measure(text: string, size: number): number {
	if (typeof document === 'undefined') return text.length * size * 0.55;
	canvas ??= document.createElement('canvas');
	const ctx = canvas.getContext('2d')!;
	ctx.font = `${size}px ${SHEET_FONT}`;
	return ctx.measureText(text).width;
}

/** One list line broken into rows that fit `width`. */
function wrap(line: SheetLine, width: number, size: number): SheetLine[] {
	const rows: SheetLine[] = [];
	let row = '';
	for (const word of line.text.split(/\s+/)) {
		const next = row ? `${row} ${word}` : word;
		if (row && measure(next, size) > width) {
			rows.push({ text: row, crossed: line.crossed });
			row = word;
		} else row = next;
	}
	if (row) rows.push({ text: row, crossed: line.crossed });
	return rows;
}

type Area = Extract<LogSheetSlot, { kind: 'area' }>;

const rotate = (s: LogSheetSlot) => (s.angle ? `rotate(${s.angle} ${s.x} ${s.y})` : undefined);

/** A list laid out over its areas at one size, or null when it doesn't fit. */
function flow(lines: SheetLine[], areas: Area[], scale: number, last: boolean): Drawn[] | null {
	const placed: Drawn[] = [];
	const queue = [...lines];
	let rowsLeft: SheetLine[] = [];
	for (const [ai, area] of areas.entries()) {
		const base = area.size ?? 8;
		const size = base * scale;
		const pitch = (area.line ?? base * 1.35) * scale;
		const capacity = Math.max(1, Math.floor(area.h / pitch));
		const rows: SheetLine[] = [...rowsLeft];
		while (rows.length < capacity && queue.length) rows.push(...wrap(queue.shift()!, area.w, size));
		rowsLeft = rows.splice(capacity);
		const finalArea = ai === areas.length - 1;
		if (finalArea && (rowsLeft.length || queue.length)) {
			if (!last) return null;
			// Out of room: cut the last row short.
			const end = rows.at(-1)!;
			let t = end.text;
			while (t && measure(`${t}…`, size) > area.w) t = t.slice(0, -1);
			rows[rows.length - 1] = { ...end, text: `${t.trimEnd()}…` };
		}
		rows.forEach((row, k) => {
			const x = area.x + 1;
			const y = area.y + pitch * (k + 0.75);
			placed.push({
				kind: 'text',
				key: `${area.id}:${k}`,
				x,
				y,
				size,
				text: row.text,
				rotate: rotate(area)
			});
			if (row.crossed) {
				const mid = y - size * 0.32;
				placed.push({
					kind: 'line',
					key: `${area.id}:${k}:x`,
					x1: x - 1,
					y1: mid,
					x2: x + measure(row.text, size) + 1,
					y2: mid - 0.4,
					width: Math.max(0.6, size * 0.09),
					rotate: rotate(area)
				});
			}
		});
	}
	return placed;
}

const SCALES = [1, 0.92, 0.85, 0.78, 0.72, 0.66];

/** Tally marks in rows starting at `x`, each row's strokes standing on its baseline: four strokes,
 *  then a fifth drawn across them. A row too long for `width` breaks to the next baseline when there
 *  is one, else its spacing tightens until it fits. */
function tally(
	n: number,
	slot: LogSheetSlot,
	size: number,
	width: number,
	baselines: number[]
): Drawn[] {
	const drawn: Drawn[] = [];
	const groupWidth = (gap: number, space: number) => 3 * gap + space;
	let gap = size * 0.32;
	let space = size * 0.75;
	const groups = Math.ceil(n / 5);
	const perRow = Math.max(1, Math.floor((width + space) / groupWidth(gap, space)));
	const rows = baselines.length > 1 ? Math.min(baselines.length, Math.ceil(groups / perRow)) : 1;
	const inRow = Math.ceil(groups / rows);
	const needed = inRow * groupWidth(gap, space) - space;
	if (needed > width) {
		const squeeze = width / needed;
		gap *= squeeze;
		space *= squeeze;
	}
	const height = size * 0.95;
	const stroke = Math.max(0.6, size * 0.09);
	const rotateBy = rotate(slot);
	for (let g = 0; g < groups; g++) {
		const base = baselines[Math.min(rows - 1, Math.floor(g / inRow))];
		const x0 = slot.x + 1 + (g % inRow) * groupWidth(gap, space);
		const marks = Math.min(5, n - g * 5);
		for (let k = 0; k < Math.min(4, marks); k++) {
			const x = x0 + k * gap;
			drawn.push({
				kind: 'line',
				key: `${slot.id}:t${g}:${k}`,
				x1: x,
				y1: base,
				x2: x + height * 0.06,
				y2: base - height,
				width: stroke,
				rotate: rotateBy
			});
		}
		if (marks === 5)
			drawn.push({
				kind: 'line',
				key: `${slot.id}:t${g}:x`,
				x1: x0 - gap * 0.45,
				y1: base - height * 0.18,
				x2: x0 + 3 * gap + gap * 0.55,
				y2: base - height * 0.82,
				width: stroke,
				rotate: rotateBy
			});
	}
	return drawn;
}

/** Everything a sheet draws for these values. */
export function layoutSheet(sheet: LogSheet, values: ReadonlyMap<string, SlotValue>): Drawn[] {
	const drawn: Drawn[] = [];
	const slots = sheet.slots.filter((s) => typeof s.x === 'number' && !s.skip);
	const areasOf = (id: string) =>
		slots.filter((s): s is Area => s.kind === 'area' && (s.id === id || s.id === `${id}.2`));

	for (const slot of slots) {
		const value = values.get(slot.id);
		if (!value) continue;
		switch (slot.kind) {
			case 'text': {
				if (value.kind === 'tally') {
					drawn.push(...tally(value.n, slot, slot.size ?? 9, slot.w, [slot.y]));
					break;
				}
				if (value.kind !== 'text') break;
				const size = slot.size ?? 9;
				const width = measure(value.text, size);
				drawn.push({
					kind: 'text',
					key: slot.id,
					x: slot.x,
					y: slot.y,
					size,
					text: value.text,
					anchor: slot.align === 'center' ? 'middle' : undefined,
					fit: width > slot.w ? slot.w : undefined,
					rotate: rotate(slot)
				});
				break;
			}
			case 'area': {
				if (value.kind === 'tally') {
					const size = slot.size ?? 8;
					const pitch = slot.line ?? size * 1.35;
					const rows = Math.max(1, Math.floor(slot.h / pitch));
					const baselines = Array.from({ length: rows }, (_, k) => slot.y + pitch * (k + 0.75));
					drawn.push(...tally(value.n, slot, size, slot.w, baselines));
					break;
				}
				if (value.kind !== 'lines' || slot.id.endsWith('.2')) break;
				const areas = areasOf(slot.id);
				for (const [i, scale] of SCALES.entries()) {
					const placed = flow(value.lines, areas, scale, i === SCALES.length - 1);
					if (placed) {
						drawn.push(...placed);
						break;
					}
				}
				break;
			}
			case 'check':
				if (value.kind === 'tick')
					drawn.push({
						kind: 'tick',
						key: slot.id,
						x: slot.x,
						y: slot.y,
						s: slot.s,
						rotate: rotate(slot)
					});
				break;
			case 'boxes':
			case 'grid': {
				if (value.kind !== 'count') break;
				const cols = slot.kind === 'grid' ? slot.cols : slot.n;
				for (let k = 0; k < Math.min(value.n, slot.n); k++) {
					const c = k % cols;
					const r = Math.floor(k / cols);
					const x = slot.kind === 'grid' ? slot.x + c * slot.dx : slot.x + k * (slot.dx ?? 0);
					const y = slot.kind === 'grid' ? slot.y + r * slot.dy : slot.y + k * (slot.dy ?? 0);
					drawn.push({
						kind: 'tick',
						key: `${slot.id}:${k}`,
						x,
						y,
						s: slot.s,
						rotate: rotate(slot)
					});
				}
				break;
			}
			case 'strike':
				if (value.kind === 'strike')
					drawn.push({
						kind: 'line',
						key: slot.id,
						x1: slot.x,
						y1: slot.y,
						x2: slot.x + slot.w,
						y2: slot.y - 0.6,
						width: 1.1,
						rotate: rotate(slot)
					});
				break;
		}
	}
	return drawn;
}

/** The largest coins that fit the box, from 16 pt down. */
function coinSize(n: number, w: number, h: number): { size: number; gap: number } {
	for (let size = 16; size > 5; size -= 0.5) {
		const gap = size * 0.12;
		const perRow = Math.max(1, Math.floor((w + gap) / (size + gap)));
		if (Math.ceil(n / perRow) * (size + gap) - gap <= h) return { size, gap };
	}
	return { size: 5, gap: 0.6 };
}

/** The chaos bags a sheet draws as coins. */
export function layoutTokens(
	sheet: LogSheet,
	values: ReadonlyMap<string, SlotValue>
): DrawnTokens[] {
	const out: DrawnTokens[] = [];
	for (const slot of sheet.slots) {
		const value = values.get(slot.id);
		if (slot.kind !== 'area' || value?.kind !== 'tokens' || typeof slot.x !== 'number') continue;
		const pad = 1.5;
		const { size, gap } = coinSize(value.tokens.length, slot.w - pad * 2, slot.h - pad * 2);
		out.push({
			key: slot.id,
			x: slot.x + pad,
			y: slot.y + pad,
			w: slot.w - pad * 2,
			angle: slot.angle ?? 0,
			size,
			gap,
			tokens: value.tokens
		});
	}
	return out;
}
