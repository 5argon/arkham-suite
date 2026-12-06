import { PUBLIC_GOOGLE_API_KEY } from '$app/env/public';
import { parseCompiledProfileFile, type CompiledProfileFile } from '$lib/database/compiled-profile';
import { readDataFile } from '$lib/database/file-format';
import * as m from '$lib/paraglide/messages.js';
import { hostedDownloadUrl, type HostedSource } from './hosted-source';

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
		throw new Error(m.viewer_error_network({ service }));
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
