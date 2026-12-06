/** Whether a page shows a profile to the public: whoever opens it is a visitor, not the profile's owner,
 *  so the title bar keeps only the site's name and the light / dark switch, without the app's menus, the
 *  user or the save indicator.
 *
 *  - An imported `.ahlifepro` profile (`/p/external/…`).
 *  - To add when they exist: a link that downloads an `.ahlifepro` from Google Drive before showing it,
 *    and `/p/[slug]`, a slug resolved to a stored profile. */
export function isPublicView(route: {
	id: string | null;
	params: Record<string, string | undefined>;
}): boolean {
	return (
		!!route.id?.startsWith('/p/[scope=profileScope]/[handle]') && route.params.scope === 'external'
	);
}
