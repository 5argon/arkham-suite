/** The records' photos: AVIF blobs in the browser, base64 in the `.ahlifedb`, and object URLs to
 *  show them. */

export const PHOTO_TYPE = 'image/avif';

export function base64ToPhoto(base64: string): Blob {
	const bin = atob(base64);
	const bytes = new Uint8Array(new ArrayBuffer(bin.length));
	for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
	return new Blob([bytes], { type: PHOTO_TYPE });
}

export async function photoToBase64(photo: Blob): Promise<string> {
	const bytes = new Uint8Array(await photo.arrayBuffer());
	let bin = '';
	const CHUNK = 0x8000;
	for (let i = 0; i < bytes.length; i += CHUNK)
		bin += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
	return btoa(bin);
}

/** A stored photo ready to show: an object URL, its size in bytes and in pixels (null when the
 *  browser can't read it). */
export interface ShownPhoto {
	url: string;
	bytes: number;
	pixels: { width: number; height: number } | null;
}

/** The photo's pixel size, read without putting it on the page. */
async function pixelsOf(url: string): Promise<ShownPhoto['pixels']> {
	try {
		const img = new Image();
		img.src = url;
		await img.decode();
		return { width: img.naturalWidth, height: img.naturalHeight };
	} catch {
		return null;
	}
}

const shown = new Map<string, Promise<ShownPhoto | null>>();

/** A stored photo as an object URL, made once per photo; null when it isn't stored. */
export function showPhoto(
	id: string,
	load: (id: string) => Promise<Blob | null>
): Promise<ShownPhoto | null> {
	let photo = shown.get(id);
	if (!photo) {
		photo = load(id)
			.then(async (b) => {
				if (!b) return null;
				const url = URL.createObjectURL(b);
				return { url, bytes: b.size, pixels: await pixelsOf(url) };
			})
			.catch(() => null);
		shown.set(id, photo);
	}
	return photo;
}

/** Release a photo's object URL once the photo is gone. */
export function forgetPhotoUrl(id: string): void {
	const photo = shown.get(id);
	shown.delete(id);
	void photo?.then((p) => p && URL.revokeObjectURL(p.url));
}

export function forgetPhotoUrls(): void {
	for (const id of [...shown.keys()]) forgetPhotoUrl(id);
}
