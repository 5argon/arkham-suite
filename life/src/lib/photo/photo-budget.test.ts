import { describe, expect, it } from 'vitest';
import { fitQuality, photoSizes, PHOTO_BUDGET, QUALITY_MIN } from './photo-budget';

describe('photoSizes', () => {
	it('fits a landscape photo inside 1280 × 720, then shrinks by a fifth', () => {
		const sizes = photoSizes(4032, 3024);
		expect(sizes[0]).toEqual({ width: 960, height: 720 });
		expect(sizes[1]).toEqual({ width: 768, height: 576 });
		expect(Math.max(sizes.at(-1)!.width, sizes.at(-1)!.height)).toBeGreaterThanOrEqual(320);
	});
	it('turns the box for a portrait photo and never enlarges a small one', () => {
		expect(photoSizes(3024, 4032)[0]).toEqual({ width: 720, height: 960 });
		expect(photoSizes(1920, 1080)[0]).toEqual({ width: 1280, height: 720 });
		expect(photoSizes(800, 600)[0]).toEqual({ width: 800, height: 600 });
	});
});

describe('fitQuality', () => {
	/** A fake encoder whose output grows 1 KB per quality point. */
	const fake = (perPoint: number) => async (q: number) => new ArrayBuffer(q * perPoint);

	it('finds the highest quality under the cap', async () => {
		const fit = await fitQuality(fake(1024));
		expect(fit!.bytes.byteLength).toBeLessThanOrEqual(PHOTO_BUDGET);
		expect(fit!.quality).toBeGreaterThanOrEqual(13);
	});
	it('gives up when even the lowest quality is too big', async () => {
		expect(await fitQuality(fake(PHOTO_BUDGET))).toBeNull();
		expect(QUALITY_MIN).toBeGreaterThan(0);
	});
});
