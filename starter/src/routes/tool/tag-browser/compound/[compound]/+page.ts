import { compoundTagName, type CompoundTagType } from '@5argon/arkham-tags';

import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const type = params.compound as CompoundTagType;
	return { type, backName: compoundTagName(type) };
};
