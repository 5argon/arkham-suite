import { error } from '@sveltejs/kit';

import { cardByCode } from '$lib/tag-browser';

import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const card = cardByCode(params.code);
	if (card === undefined) error(404, 'Not found');
	return { card, backName: card.name };
};
