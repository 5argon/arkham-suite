import { tagName, type TagType } from '@5argon/arkham-tags';

import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const type = params.tag as TagType;
	return { type, backName: tagName(type) };
};
