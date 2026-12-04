import { error } from '@sveltejs/kit';

import { packByCode } from '$lib/tag-browser';

import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const pack = packByCode(params.pack);
	if (pack === undefined) error(404, 'Not found');
	return { pack, backName: pack.name };
};
