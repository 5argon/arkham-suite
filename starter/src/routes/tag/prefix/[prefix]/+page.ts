import { error } from '@sveltejs/kit';

import { isPrefix, placeOfPrefix } from '$lib/tag-explorer';

import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params, parent }) => {
	if (!isPrefix(params.prefix)) error(404);
	const { texts } = await parent();
	return { prefix: params.prefix, ...placeOfPrefix(params.prefix, texts.categories) };
};
