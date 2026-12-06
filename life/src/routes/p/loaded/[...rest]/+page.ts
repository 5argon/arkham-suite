import { redirect } from '@sveltejs/kit';

/** Imported profiles moved from `/p/loaded/…` to `/p/external/…`, after the page that lists them. */
export const load = ({ params, url }) => redirect(308, `/p/external/${params.rest}${url.search}`);
