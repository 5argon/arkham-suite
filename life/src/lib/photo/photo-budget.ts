/** How a photo is fitted under its size cap: the sizes it is tried at and the quality search. */

/** Each photo's cap in bytes. */
export const PHOTO_BUDGET = 50 * 1024;
export const QUALITY_MIN = 6;
export const QUALITY_MAX = 80;
/** Encoder speed while searching (faster) and for the kept file (smaller at the same quality). */
export const SEARCH_SPEED = 8;
export const FINAL_SPEED = 6;
/** Bisection steps: enough to land within a few quality points. */
const STEPS = 5;
/** Each size is this much of the one before. */
const SHRINK = 0.8;
const MIN_LONG_SIDE = 320;

export interface PhotoSize {
	width: number;
	height: number;
}

/** The sizes to try, largest first: inside 1280 × 720 turned the photo's way, never enlarged, then
 *  smaller by a fifth each time down to a long side of 320. */
export function photoSizes(width: number, height: number): PhotoSize[] {
	const [boxW, boxH] = width >= height ? [1280, 720] : [720, 1280];
	let scale = Math.min(1, boxW / width, boxH / height);
	const out: PhotoSize[] = [];
	for (;;) {
		const size = {
			width: Math.max(1, Math.round(width * scale)),
			height: Math.max(1, Math.round(height * scale))
		};
		out.push(size);
		if (Math.max(size.width, size.height) * SHRINK < MIN_LONG_SIDE) return out;
		scale *= SHRINK;
	}
}

export interface Encoded {
	bytes: ArrayBuffer;
	quality: number;
}

/** The highest quality whose encode fits `budget`, found by bisection; null when the lowest
 *  doesn't fit. `encode` is called with a quality and returns the file. */
export async function fitQuality(
	encode: (quality: number) => Promise<ArrayBuffer>,
	budget = PHOTO_BUDGET
): Promise<Encoded | null> {
	const lowest = await encode(QUALITY_MIN);
	if (lowest.byteLength > budget) return null;
	let best: Encoded = { bytes: lowest, quality: QUALITY_MIN };
	let lo = QUALITY_MIN;
	let hi = QUALITY_MAX;
	for (let i = 0; i < STEPS && hi - lo > 1; i++) {
		const mid = Math.round((lo + hi) / 2);
		const bytes = await encode(mid);
		if (bytes.byteLength <= budget) {
			best = { bytes, quality: mid };
			lo = mid;
		} else hi = mid;
	}
	return best;
}
