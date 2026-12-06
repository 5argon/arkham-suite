import { redirect } from '@sveltejs/kit';

/** The profiles hub is gone: the front page and the Profile menu go to View and Compile. */
export const load = () => redirect(307, '/p/view');
