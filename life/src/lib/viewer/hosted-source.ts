/**
 * An `.ahlifepro` someone hosts on Google Drive or Dropbox, named by the shortest string that still
 * downloads it. The site never keeps a copy: a hosted profile downloads again on every visit.
 *
 * - Google Drive (`gd`): the file id. Downloaded through the Drive API, the only Google host that
 *   lets a page read the file (CORS); it needs the site's API key.
 * - Dropbox (`dr`): `<id>.<rlkey>` of a `/scl/fi/` share link. `dl.dropboxusercontent.com` lets a
 *   page read the file; the file name in its path can be anything.
 *
 * Share links: `/p?gd=<id>` and `/p?dr=<id>.<rlkey>`. The profile's pages are `/p/gd/<id>/…` and
 * `/p/dr/<id>.<rlkey>/…`.
 */

export type HostedService = 'gd' | 'dr';

export interface HostedSource {
	service: HostedService;
	id: string;
}

export const HOSTED_SERVICES: readonly HostedService[] = ['gd', 'dr'];

const DRIVE_ID = /^[A-Za-z0-9_-]{20,}$/;
const DROPBOX_ID = /^[A-Za-z0-9]+\.[A-Za-z0-9]+$/;

export function isHostedService(s: string): s is HostedService {
	return (HOSTED_SERVICES as readonly string[]).includes(s);
}

/** Whether `id` is a well-formed id of `service`. */
export function isHostedId(service: HostedService, id: string): boolean {
	return (service === 'gd' ? DRIVE_ID : DROPBOX_ID).test(id);
}

/** The source of a `?gd=` or `?dr=` query; null when there is none or it is malformed. */
export function hostedSourceFromQuery(params: Pick<URLSearchParams, 'get'>): HostedSource | null {
	for (const service of HOSTED_SERVICES) {
		const id = params.get(service)?.trim();
		if (id && isHostedId(service, id)) return { service, id };
	}
	return null;
}

/**
 * The source of a pasted link: a Google Drive or Dropbox share link, or an arkham.life link to a
 * hosted profile. Null when the text is none of those.
 */
export function parseHostedLink(text: string): HostedSource | null {
	let url: URL;
	try {
		url = new URL(text.trim());
	} catch {
		return null;
	}
	const host = url.hostname.replace(/^www\./, '');
	const path = url.pathname.split('/').filter(Boolean);

	if (host === 'drive.google.com' || host === 'drive.usercontent.google.com') {
		// `/file/d/<id>/view`, `/open?id=<id>`, `/uc?id=<id>`, `/download?id=<id>`.
		const id = path[0] === 'file' && path[1] === 'd' ? path[2] : url.searchParams.get('id');
		return id && DRIVE_ID.test(id) ? { service: 'gd', id } : null;
	}

	if (host === 'dropbox.com' || host === 'dl.dropboxusercontent.com') {
		// `/scl/fi/<id>/<file name>?rlkey=<rlkey>`.
		const rlkey = url.searchParams.get('rlkey');
		if (path[0] !== 'scl' || path[1] !== 'fi' || !path[2] || !rlkey) return null;
		const id = `${path[2]}.${rlkey}`;
		return DROPBOX_ID.test(id) ? { service: 'dr', id } : null;
	}

	// An arkham.life link: `/p?gd=<id>` or a page of the profile, `/p/gd/<id>/…`.
	const fromQuery = hostedSourceFromQuery(url.searchParams);
	if (fromQuery) return fromQuery;
	if (path[0] === 'p' && path[1] && isHostedService(path[1]) && path[2]) {
		const id = path[2].split('~')[0];
		if (isHostedId(path[1], id)) return { service: path[1], id };
	}
	return null;
}

/** The short link that opens a hosted profile. */
export const hostedShareHref = (s: HostedSource): string => `/p?${s.service}=${s.id}`;

/** Where Drive answers what a file is, without its contents: still answered while Drive refuses
 *  downloads from the visitor's network. Null for Dropbox, or Drive without an API key. */
export function hostedDetailsUrl(s: HostedSource, googleApiKey: string | undefined): string | null {
	if (s.service !== 'gd' || !googleApiKey) return null;
	return `https://www.googleapis.com/drive/v3/files/${s.id}?fields=id&key=${encodeURIComponent(googleApiKey)}`;
}

/** Where the file downloads from, or null for Google Drive without an API key. */
export function hostedDownloadUrl(
	s: HostedSource,
	googleApiKey: string | undefined
): string | null {
	if (s.service === 'gd') {
		if (!googleApiKey) return null;
		return `https://www.googleapis.com/drive/v3/files/${s.id}?alt=media&key=${encodeURIComponent(googleApiKey)}`;
	}
	const [id, rlkey] = s.id.split('.');
	return `https://dl.dropboxusercontent.com/scl/fi/${id}/profile.ahlifepro?rlkey=${rlkey}`;
}
