import { getAllCards } from '$lib/card-data';
import { slimCard } from '$lib/server/card-users';

import type { PageServerLoad } from './$types';

const investigators = [
	{ code: '12001', slug: 'daniela' },
	{ code: '12004', slug: 'joe' },
	{ code: '12007', slug: 'trish' },
	{ code: '12010', slug: 'dexter' },
	{ code: '12013', slug: 'isabelle' }
];

export const load: PageServerLoad = () => {
	const cards = new Map(getAllCards().map((card) => [card.code, card]));
	return {
		investigators: investigators.map(({ code, slug }) => ({
			slug,
			card: slimCard(cards.get(code)!)
		}))
	};
};
