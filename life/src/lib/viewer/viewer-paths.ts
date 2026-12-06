/** Pages for viewing someone's profile, which need no database of one's own: the page that opens
 *  one (`/p/view`), `/p`, which is the short link to a hosted one with `?gd=…` or `?dr=…` (and
 *  without, your own profiles, telling a visitor there is no database), and the profile's pages
 *  (`/p/external/…`, `/p/gd/…`, `/p/dr/…`). */
export function isViewerPath(path: string): boolean {
	return path === '/p' || path === '/p/view' || /^\/p\/(external|gd|dr)\//.test(path);
}
