/** Whether a page shows someone else's profile: whoever opens it is a visitor, not the profile's
 *  owner, so the title bar keeps the site's name, the light / dark switch and the viewer's own menu,
 *  without the app's menus, the user or the save indicator. That is every scope but `private`: an
 *  opened `.ahlifepro` (`/p/external/…`) or a hosted one (`/p/gd/…`, `/p/dr/…`). */
export function isPublicView(route: {
	id: string | null;
	params: Record<string, string | undefined>;
}): boolean {
	return (
		!!route.id?.startsWith('/p/[scope=profileScope]/[handle]') &&
		!!route.params.scope &&
		route.params.scope !== 'private'
	);
}
