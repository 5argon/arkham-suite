/// <reference types="@sveltejs/kit" />

// See https://kit.svelte.dev/docs/types#app
// for information about these interfaces
declare namespace App {
	interface Locals {
		userid: string;
	}

	interface PageState {
		/**
		 * Arrived by `goSideways` from `$lib/navigation/go-sideways`, in place of the page before.
		 */
		sideways?: boolean;
	}

	// interface Platform {}

	// interface Session {}

	// interface Stuff {}
}
