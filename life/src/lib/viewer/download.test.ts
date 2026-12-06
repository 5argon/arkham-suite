import { afterEach, describe, expect, it, vi } from 'vitest';
import * as m from '$lib/paraglide/messages.js';
import { downloadHostedProfile } from './download';

vi.mock('$app/env/public', () => ({ PUBLIC_GOOGLE_API_KEY: 'test-key' }));

const drive = { service: 'gd', id: 'FILE' } as const;

/** Downloads fail the way a blocked or offline network does; asking what the file is answers `details`. */
function blockedDownloads(details: Response | 'offline') {
	vi.stubGlobal(
		'fetch',
		vi.fn(async (url: string) => {
			if (url.includes('alt=media')) throw new TypeError('Load failed');
			if (details === 'offline') throw new TypeError('Load failed');
			return details;
		})
	);
}

afterEach(() => vi.unstubAllGlobals());

describe('a Drive download that gets no readable answer', () => {
	it('says Drive is limiting downloads when Drive still knows the file', async () => {
		blockedDownloads(new Response('{"id":"FILE"}', { status: 200 }));
		await expect(downloadHostedProfile(drive)).rejects.toThrow(m.viewer_error_drive_limited());
	});

	it("says the file isn't shared when Drive doesn't know it", async () => {
		blockedDownloads(new Response('{}', { status: 404 }));
		await expect(downloadHostedProfile(drive)).rejects.toThrow(
			m.viewer_error_not_shared({ service: 'Google Drive' })
		);
	});

	it('says to check the connection when nothing answers', async () => {
		blockedDownloads('offline');
		await expect(downloadHostedProfile(drive)).rejects.toThrow(
			m.viewer_error_network({ service: 'Google Drive' })
		);
	});
});
