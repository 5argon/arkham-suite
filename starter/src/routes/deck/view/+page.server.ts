import { loadDeckFromJson, loadDeckOrNotFound } from '$lib/server/deck-loader';

import type { PageServerLoad } from './$types';

export const prerender = false;
export const load: PageServerLoad = async ({ url, fetch }) => {
	const id = url.searchParams.get('id');
	const json = url.searchParams.get('json');
	if (json) return { preLoadedDeck: await loadDeckFromJson(json, fetch) };
	return { preLoadedDeck: id ? await loadDeckOrNotFound(id, fetch) : null };
};
