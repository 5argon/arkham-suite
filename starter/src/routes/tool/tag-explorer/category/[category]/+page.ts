import { error } from '@sveltejs/kit';
import { tagTopics, type TopicId } from '@5argon/arkham-tags';

import { placeOfCategory } from '$lib/tag-explorer';

import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params, parent }) => {
	if (!(params.category in tagTopics)) error(404);
	const id = params.category as TopicId;
	const { texts } = await parent();
	return { id, ...placeOfCategory(id, texts.categories) };
};
