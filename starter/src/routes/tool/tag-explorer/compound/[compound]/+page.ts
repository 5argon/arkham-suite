import { error } from '@sveltejs/kit';
import { isCompoundTagType } from '@5argon/arkham-tags';

import { placeOfCompound } from '$lib/tag-explorer';

import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params, parent }) => {
	if (!isCompoundTagType(params.compound)) error(404);
	const { texts } = await parent();
	return { type: params.compound, ...placeOfCompound(params.compound, texts.categories) };
};
