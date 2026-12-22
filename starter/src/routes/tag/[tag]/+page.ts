import { error } from '@sveltejs/kit';
import { isBaseTagType } from '@5argon/arkham-tags';

import { placeOfBaseTag } from '$lib/tag-explorer';

import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params, parent }) => {
	if (!isBaseTagType(params.tag)) error(404);
	const { texts } = await parent();
	return { type: params.tag, ...placeOfBaseTag(params.tag, texts.categories) };
};
