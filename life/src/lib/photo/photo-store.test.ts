import { describe, expect, it } from 'vitest';
import { base64ToPhoto, photoToBase64, PHOTO_TYPE } from './photo-store';

describe('photo base64', () => {
	it('round-trips every byte value through the .ahlifedb form', async () => {
		const bytes = new Uint8Array(70000);
		for (let i = 0; i < bytes.length; i++) bytes[i] = (i * 31) % 256;
		const base64 = await photoToBase64(new Blob([bytes]));
		const back = base64ToPhoto(base64);
		expect(back.type).toBe(PHOTO_TYPE);
		expect(new Uint8Array(await back.arrayBuffer())).toEqual(bytes);
	});
});
