/// <reference types="@sveltejs/kit" />

declare namespace App {
	interface PageState {
		/**
		 * Arrived by `goSideways` from `$lib/navigation/go-sideways`, in place of the page before.
		 */
		sideways?: boolean;
		/**
		 * Arrived by going up a level, so the back button doesn't offer to come back down.
		 */
		up?: boolean;
	}
	interface PageData {
		backName?: string;
		/**
		 * Where a page of the Tag Explorer is: the tab it belongs to, and the levels above it from the top.
		 */
		place?: {
			tab: import('$lib/tag-explorer').ExplorerTab;
			trail: import('@5argon/arkham-life-ui').Crumb[];
			/**
			 * What kind of page it is, when the name doesn't say, like "Prefix".
			 */
			kind?: string;
		};
	}
}
