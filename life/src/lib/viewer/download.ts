import { PUBLIC_GOOGLE_API_KEY } from '$app/env/public';
import { parseCompiledProfileFile, type CompiledProfileFile } from '$lib/database/compiled-profile';
import { readDataFile } from '$lib/database/file-format';
import * as m from '$lib/paraglide/messages.js';
import { hostedDetailsUrl, hostedDownloadUrl, type HostedSource } from './hosted-source';

const SERVICE_NAME = { gd: 'Google Drive', dr: 'Dropbox' } as const;

/** Download a hosted `.ahlifepro` and read it. Throws an `Error` whose message is for the visitor. */
export async function downloadHostedProfile(source: HostedSource): Promise<CompiledProfileFile> {
	const service = SERVICE_NAME[source.service];
	const url = hostedDownloadUrl(source, PUBLIC_GOOGLE_API_KEY);
	if (!url) throw new Error(m.viewer_error_drive_unavailable());

	let response: Response;
	try {
		response = await fetch(url);
	} catch {
		throw new Error(await whyUnreachable(source, service));
	}
	// Drive answers 404 for a file that is not shared with anyone with the link; its 403 is about the
	// API key or a quota. Dropbox answers 403 for a link without its key, 404 for a removed file.
	if (response.status === 404 || (source.service === 'dr' && response.status === 403)) {
		throw new Error(m.viewer_error_not_shared({ service }));
	}
	if (!response.ok) {
		throw new Error(m.viewer_error_download({ service, status: response.status }));
	}
	const blob = await response.blob();
	return parseCompiledProfileFile(await readDataFile(new File([blob], 'profile.ahlifepro')));
}

/**
 * The message for a download that never got an answer the page can read. Drive refuses downloads
 * from a network it takes for automated traffic with a page the browser can't read (no CORS header),
 * which looks the same as being offline. It still answers what the file is, so a file it knows
 * means downloads are being limited, and one it doesn't know isn't shared.
 */
async function whyUnreachable(source: HostedSource, service: string): Promise<string> {
	const details = hostedDetailsUrl(source, PUBLIC_GOOGLE_API_KEY);
	if (details) {
		try {
			const response = await fetch(details);
			if (response.ok) return m.viewer_error_drive_limited();
			if (response.status === 404) return m.viewer_error_not_shared({ service });
		} catch {
			// Not even that answers: the visitor is offline, or Drive is.
		}
	}
	return m.viewer_error_network({ service });
}
