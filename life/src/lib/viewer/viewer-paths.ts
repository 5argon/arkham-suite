/** Pages for viewing someone's profile, which need no database of one's own: the page that opens
 *  one (`/p/view`), `/p` with `?gd=…` or `?dr=…`, the short link to a hosted one (without, it lists
 *  your own profiles, which need a database), and the profile's pages (`/p/external/…`, `/p/gd/…`,
 *  `/p/dr/…`). */
export function isViewerPath(path: string, search: Pick<URLSearchParams, 'has'>): boolean {
	if (path === '/p') return search.has('gd') || search.has('dr');
	return path === '/p/view' || /^\/p\/(external|gd|dr)\//.test(path);
}
