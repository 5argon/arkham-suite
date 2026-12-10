/** Encodes AVIF off the page's thread. Each message holds the pixels, so the page can ask for the
 *  same picture at several qualities. */
import encode from '@jsquash/avif/encode';

interface Job {
	id: number;
	width: number;
	height: number;
	pixels: Uint8ClampedArray<ArrayBuffer>;
	quality: number;
	speed: number;
}

self.onmessage = async (e: MessageEvent<Job>) => {
	const { id, width, height, pixels, quality, speed } = e.data;
	try {
		const bytes = await encode(new ImageData(pixels, width, height), { quality, speed });
		(self as unknown as Worker).postMessage({ id, bytes }, [bytes]);
	} catch (err) {
		(self as unknown as Worker).postMessage({ id, error: String(err) });
	}
};
