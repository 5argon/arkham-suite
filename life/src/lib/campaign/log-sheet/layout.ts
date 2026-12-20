/**
 * Turns a sheet's slot values into what to draw: text runs, strike lines and ticks, in the sheet's
 * points. Lists wrap to their area, flow on into its `.2` continuation, and shrink until they fit;
 * past the smallest size the last line ends with "…".
 */
import type { ChaosToken } from '@5argon/arkham-kohaku';
import type { LogSheet, LogSheetSlot, SheetLine, SlotValue } from './types';

export const SHEET_FONT = 'Main';

/** What a slot draws; `ink` and `glow` when the slot has its own (see `LogSheetSlot`). */
export type Drawn = (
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
	| { kind: 'tick'; key: string; x: number; y: number; s: number; rotate?: string }
	| {
			kind: 'image';
			key: string;
			href: string;
			x: number;
			y: number;
			w: number;
			h: number;
			rotate?: string;
	  }
) & { ink?: string; glow?: string };

/** Chaos token coins in a box, drawn over the sheet as HTML: `x, y` its top-left, turned by `angle`
 *  degrees around `origin` (the slot's corner, from the box's top-left). */
export interface DrawnTokens {
	key: string;
	x: number;
	y: number;
	w: number;
	angle: number;
	origin: [number, number];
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

/** A word too wide for `width` as the pieces it can break into (a custom line in Thai or Japanese
 *  has no spaces): its words, and a word still too wide as its letters. */
function pieces(word: string, width: number, size: number): string[] {
	if (measure(word, size) <= width) return [word];
	const split = (text: string, granularity: 'word' | 'grapheme') =>
		[...new Intl.Segmenter(undefined, { granularity }).segment(text)].map((s) => s.segment);
	return split(word, 'word').flatMap((w) =>
		measure(w, size) <= width ? [w] : split(w, 'grapheme')
	);
}

/** One list line broken into rows that fit `width`. */
export function wrap(line: SheetLine, width: number, size: number): SheetLine[] {
	const rows: SheetLine[] = [];
	let row = '';
	for (const word of line.text.split(/\s+/))
		for (const [i, piece] of pieces(word, width, size).entries()) {
			const next = row && i === 0 ? `${row} ${piece}` : row + piece;
			if (row && measure(next, size) > width) {
				rows.push({ text: row, crossed: line.crossed });
				row = piece;
			} else row = next;
		}
	if (row) rows.push({ text: row, crossed: line.crossed });
	// The tally follows the words on their last row.
	if (line.tally && rows.length) rows[rows.length - 1].tally = line.tally;
	return rows;
}

/** An area, or one column of it turning around the whole area's corner. */
type Area = Extract<LogSheetSlot, { kind: 'area' }> & { pivot?: [number, number] };

const rotate = (s: LogSheetSlot & { pivot?: [number, number] }) =>
	s.angle ? `rotate(${s.angle} ${s.pivot?.[0] ?? s.x} ${s.pivot?.[1] ?? s.y})` : undefined;

/** Gap between the two columns of an area, in points. */
const COLUMN_GAP = 8;

/** An area as two columns side by side. */
function halves(area: Area): Area[] {
	const w = (area.w - COLUMN_GAP) / 2;
	return [
		{ ...area, w },
		{ ...area, id: `${area.id}:c2`, x: area.x + w + COLUMN_GAP, w, pivot: [area.x, area.y] }
	];
}

/** A list laid out over its areas at one size, or null when it doesn't fit (or, `strict`, when a
 *  line has to break). */
function flow(
	lines: SheetLine[],
	areas: Area[],
	scale: number,
	last: boolean,
	strict = false
): Drawn[] | null {
	const placed: Drawn[] = [];
	const queue = [...lines];
	let rowsLeft: SheetLine[] = [];
	for (const [ai, area] of areas.entries()) {
		const base = area.size ?? 8;
		const size = base * scale;
		const pitch = (area.line ?? base * 1.35) * scale;
		const capacity = Math.max(1, Math.floor(area.h / pitch));
		const rows: SheetLine[] = [...rowsLeft];
		while (rows.length < capacity && queue.length) {
			const wrapped = wrap(queue.shift()!, area.w, size);
			if (strict && wrapped.length > 1) return null;
			rows.push(...wrapped);
		}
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
			if (row.tally) {
				const start = x + measure(row.text, size) + size * 0.5;
				const room = area.x + area.w - start;
				placed.push(
					...tally(row.tally, area, size, room, [y], { x: start, key: `${area.id}:${k}` })
				);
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
	baselines: number[],
	/** Where the marks start and their keys' prefix, when they follow words in the slot. */
	after: { x: number; key: string } = { x: slot.x + 1, key: slot.id }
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
		const x0 = after.x + (g % inRow) * groupWidth(gap, space);
		const marks = Math.min(5, n - g * 5);
		for (let k = 0; k < Math.min(4, marks); k++) {
			const x = x0 + k * gap;
			drawn.push({
				kind: 'line',
				key: `${after.key}:t${g}:${k}`,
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
				key: `${after.key}:t${g}:x`,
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
		const first = drawn.length;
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
				if (value.kind === 'images') {
					// A row along the area, as tall as it allows (up to 40 pt), centred in its height.
					const h = Math.min(slot.h - 2, 40);
					let x = slot.x + 2;
					value.images.forEach(({ href, aspect }, i) => {
						const w = h * aspect;
						drawn.push({
							kind: 'image',
							key: `${slot.id}:${i}`,
							href,
							x,
							y: slot.y + (slot.h - h) / 2,
							w,
							h,
							rotate: rotate(slot)
						});
						x += w + 4;
					});
					break;
				}
				if (value.kind !== 'lines' || slot.id.endsWith('.2')) break;
				// One column at the largest size that fits; an area with two columns tries them at each
				// size before shrinking, as long as no line has to break, then with lines breaking.
				const one = areasOf(slot.id);
				const two = slot.columns === 2 ? one.flatMap(halves) : undefined;
				const tries: [Area[], number, boolean][] = SCALES.flatMap((scale) =>
					two
						? [
								[one, scale, false],
								[two, scale, true]
							]
						: [[one, scale, false]]
				);
				if (two)
					tries.push(...SCALES.map((scale): [Area[], number, boolean] => [two, scale, false]));
				let placed: Drawn[] | null = null;
				for (const [areas, scale, strict] of tries) {
					placed = flow(value.lines, areas, scale, false, strict);
					if (placed) break;
				}
				drawn.push(...(placed ?? flow(value.lines, two ?? one, SCALES.at(-1)!, true) ?? []));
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
		for (const d of drawn.slice(first)) {
			if (slot.ink) d.ink = slot.ink;
			if (slot.glow) d.glow = slot.glow;
		}
	}
	return drawn;
}

/** Coins that fit in a box, side by side and row under row. */
function coinsIn(w: number, h: number, size: number, gap: number): number {
	return Math.floor((w + gap) / (size + gap)) * Math.floor((h + gap) / (size + gap));
}

/** The chaos bags a sheet draws as coins: the largest coins that all fit, from 16 pt down, filling the
 *  slot's parts in order (or the whole slot). */
export function layoutTokens(
	sheet: LogSheet,
	values: ReadonlyMap<string, SlotValue>
): DrawnTokens[] {
	const out: DrawnTokens[] = [];
	const pad = 1.5;
	for (const slot of sheet.slots) {
		const value = values.get(slot.id);
		if (slot.kind !== 'area' || value?.kind !== 'tokens' || typeof slot.x !== 'number') continue;
		const parts = (slot.parts ?? [[slot.x, slot.y, slot.w, slot.h]]).map(
			([x, y, w, h]) => [x + pad, y + pad, w - pad * 2, h - pad * 2] as const
		);
		const n = value.tokens.length;
		let size = 5;
		for (let s = 16; s > 5; s -= 0.5) {
			if (parts.reduce((sum, [, , w, h]) => sum + coinsIn(w, h, s, s * 0.12), 0) >= n) {
				size = s;
				break;
			}
		}
		const gap = size * 0.12;
		let next = 0;
		parts.forEach(([x, y, w, h], i) => {
			const take = value.tokens.slice(next, next + coinsIn(w, h, size, gap));
			next += take.length;
			if (take.length)
				out.push({
					key: `${slot.id}:${i}`,
					x,
					y,
					w,
					angle: slot.angle ?? 0,
					origin: [slot.x - x, slot.y - y],
					size,
					gap,
					tokens: take
				});
		});
	}
	return out;
}
/** A small random sequence that comes out the same for the same seed. */
function seeded(seed: string): () => number {
	let h = 2166136261;
	for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
	return () => {
		h = (h + 0x6d2b79f5) | 0;
		let t = Math.imul(h ^ (h >>> 15), h | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/** One pasted photo, centred on `cx, cy` and turned by `angle`; `edge` is its torn outline around
 *  that centre. */
export interface DrawnPhoto {
	key: string;
	code: string;
	cx: number;
	cy: number;
	size: number;
	/** The paper border around the picture. */
	border: number;
	angle: number;
	edge: string;
}

/** A slot's photos, in its own turned frame. */
export interface DrawnPhotos {
	key: string;
	rotate?: string;
	photos: DrawnPhoto[];
}

/** A square's outline with every edge torn a little, around its centre. */
function tornEdge(size: number, random: () => number): string {
	const half = size / 2;
	const steps = 9;
	const points: string[] = [];
	const corners: [number, number, number, number][] = [
		[-half, -half, 1, 0],
		[half, -half, 0, 1],
		[half, half, -1, 0],
		[-half, half, 0, -1]
	];
	for (const [x0, y0, dx, dy] of corners)
		for (let k = 0; k < steps; k++) {
			const along = (k / steps) * size;
			const bite = random() * size * 0.035;
			// Inward is a quarter turn from the direction of travel.
			const x = x0 + dx * along - dy * bite;
			const y = y0 + dy * along + dx * bite;
			points.push(`${x.toFixed(2)},${y.toFixed(2)}`);
		}
	return points.join(' ');
}

/** Killed and insane investigators as photos fanned across their area, each with its own tilt and
 *  torn edge; side by side when they fit, overlapping more the more there are. */
export function layoutPhotos(
	sheet: LogSheet,
	values: ReadonlyMap<string, SlotValue>
): DrawnPhotos[] {
	const out: DrawnPhotos[] = [];
	for (const slot of sheet.slots) {
		const value = values.get(slot.id);
		if (slot.kind !== 'area' || value?.kind !== 'photos' || typeof slot.x !== 'number') continue;
		const n = value.photos.length;
		const size = Math.min(slot.h * 0.78, slot.w * 0.42, 48);
		const room = slot.w - size * 1.15;
		const step = n > 1 ? Math.min(size * 1.08, room / (n - 1)) : 0;
		const span = step * (n - 1);
		const startX = slot.x + (slot.w - span) / 2;
		const photos = value.photos.map((p, i): DrawnPhoto => {
			const random = seeded(p.seed);
			return {
				key: `${slot.id}:${i}`,
				code: p.code,
				cx: startX + i * step,
				cy: slot.y + slot.h / 2 + (random() - 0.5) * slot.h * 0.12,
				size,
				border: size * 0.07,
				angle: (random() - 0.5) * 16,
				edge: tornEdge(size, random)
			};
		});
		out.push({ key: slot.id, rotate: rotate(slot), photos });
	}
	return out;
}
