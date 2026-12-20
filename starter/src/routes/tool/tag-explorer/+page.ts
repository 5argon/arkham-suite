import * as m from '$lib/paraglide/messages.js';
import { tabOf } from '$lib/tag-explorer';

import type { PageLoad } from './$types';

/** Each tab has its own name to go back to. */
export const load: PageLoad = ({ url }) => {
	const names = {
		tags: m.tool_tag_explorer_tab_tags(),
		cards: m.tool_tag_explorer_tab_cards(),
		search: m.tool_tag_explorer_tab_search()
	};
	return { backName: names[tabOf(url)] };
};
