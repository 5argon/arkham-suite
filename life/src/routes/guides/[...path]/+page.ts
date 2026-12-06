import { error } from '@sveltejs/kit';
import { findGuidePage } from '$lib/docs/guide-tree';

import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	if (!findGuidePage(params.path)) error(404);
	return { path: params.path };
};
