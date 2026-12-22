import { loadTagTexts } from '$lib/tag-text';

import type { LayoutLoad } from './$types';

// A page for every tag, compound tag, pack and card is too many to prerender, and the first ones read
// the search in their URL, so all of them render in the browser.
export const prerender = false;
export const ssr = false;

export const load: LayoutLoad = async () => ({ texts: await loadTagTexts() });
