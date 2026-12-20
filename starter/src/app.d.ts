/// <reference types="@sveltejs/kit" />

declare namespace App {
	interface PageState {
		/**
		 * Arrived by `goSideways` from `$lib/navigation/go-sideways`, in place of the page before.
		 */
		sideways?: boolean;
	}
}
