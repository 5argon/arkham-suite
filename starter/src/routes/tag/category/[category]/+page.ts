import { error } from '@sveltejs/kit';
import { tagCategories, type CategoryId } from '@5argon/arkham-tags';

import { placeOfCategory } from '$lib/tag-explorer';

import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params, parent }) => {
	if (!(params.category in tagCategories)) error(404);
	const id = params.category as CategoryId;
	const { texts } = await parent();
	return { id, ...placeOfCategory(id, texts.categories) };
};
