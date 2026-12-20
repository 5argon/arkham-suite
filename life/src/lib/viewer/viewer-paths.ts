/** Pages for viewing someone's profile, which need no database of one's own: the page that opens
 *  one (`/p/view`) and the profile's pages (`/p/opened/…`, `/p/gd/…`, `/p/dr/…`). */
export function isViewerPath(path: string): boolean {
	return path === '/p/view' || /^\/p\/(opened|gd|dr)\//.test(path);
}
