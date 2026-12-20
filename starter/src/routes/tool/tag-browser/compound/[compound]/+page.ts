import { error } from '@sveltejs/kit';
import { isCompoundTagType } from '@5argon/arkham-tags';

import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	if (!isCompoundTagType(params.compound)) error(404);
	return { type: params.compound, backName: params.compound };
};
