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

/** What a filter modal drives: the drafts it edits, and where Apply and Clear put them. */
export interface FilterState<K extends string> {
	open: boolean;
	drafts: FilterDrafts<K>;
	readonly activeCount: number;
	show: () => void;
	close: () => void;
	toggle: (facet: K, value: string) => void;
	set: (facet: K, values: string[]) => void;
	apply: () => void;
	clear: () => void;
}

const noDrafts = <K extends string>(facets: readonly K[]): FilterDrafts<K> =>
	Object.fromEntries(facets.map((k) => [k, new Set<string>()])) as FilterDrafts<K>;
const copyDrafts = <K extends string>(d: FilterDrafts<K>): FilterDrafts<K> =>
	Object.fromEntries(
		Object.entries(d).map(([k, v]) => [k, new Set(v as Set<string>)])
	) as FilterDrafts<K>;

/** Facet filters held in memory, for a list inside a modal: `applied` is what the list reads. */
export class LocalFilters<K extends string> implements FilterState<K> {
	#facets: readonly K[];
	open = $state(false);
	drafts: FilterDrafts<K>;
	applied: FilterDrafts<K>;

	constructor(facets: readonly K[]) {
		this.#facets = facets;
		this.drafts = $state(noDrafts(facets));
		this.applied = $state(noDrafts(facets));
	}

	get activeCount(): number {
		return this.#facets.reduce((n, k) => n + this.applied[k].size, 0);
	}

	/** The applied values of one facet. */
	values = (facet: K): string[] => [...this.applied[facet]];

	show = (): void => {
		this.drafts = copyDrafts(this.applied);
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
		this.applied = copyDrafts(this.drafts);
		this.open = false;
	};

	clear = (): void => {
		this.applied = noDrafts(this.#facets);
		this.drafts = noDrafts(this.#facets);
		this.open = false;
	};
}

/**
 * An archive list's facet filters. The applied selections live in the URL; the filter modal edits
 * `drafts`, which reach the URL on Apply.
 */
export class ListFilters<K extends string> implements FilterState<K> {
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
