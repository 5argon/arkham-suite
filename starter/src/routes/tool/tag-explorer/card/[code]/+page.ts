import { error } from '@sveltejs/kit';

import { cardByCode } from '$lib/tag-cards';
import { placeOfCard } from '$lib/tag-explorer';

import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const card = cardByCode(params.code);
	if (card === undefined) error(404, 'Not found');
	return { card, ...placeOfCard(card) };
};
