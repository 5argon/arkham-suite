import { redirect } from '@sveltejs/kit';

import type { PageLoad } from './$types';

/** The import page's former address. */
export const load: PageLoad = () => {
	redirect(308, '/archive/import');
};
