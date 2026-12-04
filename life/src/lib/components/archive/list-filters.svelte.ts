import { page } from '$app/state';

import { gotoKeepingFocus } from './list-navigation';
import {
	activeFilterCount,
	draftsFromUrl,
	toggleDraft,
	withFilters,
	withoutFilters,
	type FilterDrafts
} from './list-url';

/**
 * An archive list's facet filters. The applied selections live in the URL; the filter modal edits
 * `drafts`, which reach the URL on Apply.
 */
export class ListFilters<K extends string> {
	#basePath: string;
	#facets: readonly K[];

	/** Whether the filter modal is open. */
	open = $state(false);
	drafts: FilterDrafts<K>;

	/** `basePath` is the list's own path, e.g. `/archive`. */
	constructor(basePath: string, facets: readonly K[]) {
		this.#basePath = basePath;
		this.#facets = facets;
		this.drafts = $state(draftsFromUrl(page.url, facets));
	}

	/** How many selections are applied. */
	get activeCount(): number {
		return activeFilterCount(page.url, this.#facets);
	}

	/** Open the modal on the applied selections. */
	show = (): void => {
		this.drafts = draftsFromUrl(page.url, this.#facets);
		this.open = true;
	};

	close = (): void => {
		this.open = false;
	};

	toggle = (facet: K, value: string): void => {
		this.drafts = toggleDraft(this.drafts, facet, value);
	};

	set = (facet: K, values: string[]): void => {
		this.drafts = { ...this.drafts, [facet]: new Set(values) };
	};

	apply = (): void => {
		this.#go(withFilters(page.url, this.drafts));
	};

	clear = (): void => {
		this.#go(withoutFilters(page.url, this.#facets));
	};

	#go(query: string): void {
		void gotoKeepingFocus(`${this.#basePath}?${query}`);
		this.open = false;
	}
}
