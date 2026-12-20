import { loadDeckOrNotFound } from '$lib/server/deck-loader';

import type { PageServerLoad } from './$types';

export const prerender = false;
export const load: PageServerLoad = async ({ params, fetch }) => ({
	preLoadedDeck: await loadDeckOrNotFound(params.id, fetch)
});
