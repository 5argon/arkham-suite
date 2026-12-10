/**
 * A picked image made into the record's photo: an AVIF of at most `PHOTO_BUDGET` bytes, as large as
 * that allows. The image is drawn turned the way the camera held it, so its metadata (location
 * included) is left behind.
 */
import {
	FINAL_SPEED,
	fitQuality,
	PHOTO_BUDGET,
	photoSizes,
	SEARCH_SPEED,
	type PhotoSize
} from './photo-budget';
import { PHOTO_TYPE } from './photo-store';

export interface EncodedPhoto {
	photo: Blob;
	width: number;
	height: number;
	quality: number;
}

/** The image as the browser shows it; throws when the browser can't read it (HEIC outside Safari). */
async function decode(file: File): Promise<HTMLImageElement> {
	const img = new Image();
	const url = URL.createObjectURL(file);
	try {
		img.src = url;
		await img.decode();
		return img;
	} finally {
		URL.revokeObjectURL(url);
	}
}

/** The image's pixels at `size`, halving first while it is more than twice as large, which keeps
 *  detail a single large reduction would alias away. */
function pixelsAt(img: HTMLImageElement, size: PhotoSize): Uint8ClampedArray<ArrayBuffer> {
	let source: CanvasImageSource = img;
	let w = img.naturalWidth;
	let h = img.naturalHeight;
	while (w / 2 >= size.width * 1.0001 && h / 2 >= size.height) {
		const half = document.createElement('canvas');
		half.width = Math.round(w / 2);
		half.height = Math.round(h / 2);
		const ctx = half.getContext('2d')!;
		ctx.imageSmoothingQuality = 'high';
		ctx.drawImage(source, 0, 0, half.width, half.height);
		source = half;
		w = half.width;
		h = half.height;
	}
	const canvas = document.createElement('canvas');
	canvas.width = size.width;
	canvas.height = size.height;
	const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
	ctx.imageSmoothingQuality = 'high';
	ctx.drawImage(source, 0, 0, size.width, size.height);
	return ctx.getImageData(0, 0, size.width, size.height).data as Uint8ClampedArray<ArrayBuffer>;
}

/** The longest one encode may take before the photo is given up on. */
const ENCODE_TIMEOUT_MS = 60_000;

/** One worker for one photo's encodes. A worker that fails to load or crashes fails every encode,
 *  so nothing waits on it forever. */
function encoder() {
	const worker = new Worker(new URL('./avif.worker.ts', import.meta.url), { type: 'module' });
	let next = 0;
	let broken: Error | null = null;
	const pending = new Map<
		number,
		{ resolve: (b: ArrayBuffer) => void; reject: (e: Error) => void }
	>();
	const fail = (error: Error) => {
		broken = error;
		for (const job of pending.values()) job.reject(error);
		pending.clear();
	};
	worker.onmessage = (e: MessageEvent<{ id: number; bytes?: ArrayBuffer; error?: string }>) => {
		const job = pending.get(e.data.id);
		pending.delete(e.data.id);
		if (e.data.bytes) job?.resolve(e.data.bytes);
		else job?.reject(new Error(e.data.error ?? 'encode failed'));
	};
	worker.onerror = (e) => {
		e.preventDefault();
		fail(new Error(e.message || 'the encoder failed to load'));
	};
	worker.onmessageerror = () => fail(new Error('the encoder sent back nothing readable'));
	return {
		encode(
			size: PhotoSize,
			pixels: Uint8ClampedArray<ArrayBuffer>,
			quality: number,
			speed: number
		) {
			if (broken) return Promise.reject(broken);
			const id = next++;
			return new Promise<ArrayBuffer>((resolve, reject) => {
				const timer = setTimeout(
					() => fail(new Error('the encoder took too long')),
					ENCODE_TIMEOUT_MS
				);
				pending.set(id, {
					resolve: (b) => (clearTimeout(timer), resolve(b)),
					reject: (e) => (clearTimeout(timer), reject(e))
				});
				worker.postMessage({ id, ...size, pixels, quality, speed });
			});
		},
		close: () => worker.terminate()
	};
}

/** Encode `file` under the cap, trying each size until one fits. Throws when the image can't be
 *  read or nothing fits. */
export async function encodePhoto(file: File): Promise<EncodedPhoto> {
	const img = await decode(file);
	const avif = encoder();
	try {
		for (const size of photoSizes(img.naturalWidth, img.naturalHeight)) {
			const pixels = pixelsAt(img, size);
			const fit = await fitQuality((q) => avif.encode(size, pixels, q, SEARCH_SPEED));
			if (!fit) continue;
			// The slower setting is smaller at the same quality; keep it when it fits.
			const final = await avif.encode(size, pixels, fit.quality, FINAL_SPEED);
			const bytes = final.byteLength <= PHOTO_BUDGET ? final : fit.bytes;
			return {
				photo: new Blob([bytes], { type: PHOTO_TYPE }),
				...size,
				quality: fit.quality
			};
		}
		throw new Error('photo-too-detailed');
	} finally {
		avif.close();
	}
}
