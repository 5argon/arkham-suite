import { error } from '@sveltejs/kit';
import { isTagType } from '@5argon/arkham-tags';

import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	if (!isTagType(params.tag)) error(404);
	return { type: params.tag, backName: params.tag };
};
