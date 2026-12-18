/** A page left open across a deploy asks for script files the deploy removed. SvelteKit reloads by
 *  itself when that happens while changing pages; a file loaded later on an open page (a log sheet, a
 *  guide) fails with "Importing a module script failed" instead. This reloads into the new version
 *  then, once. */
import type { ClientInit } from '@sveltejs/kit/hooks';
import { updated } from '$app/state';
import { ahead } from '$lib/preload/ahead';

const RELOADED = 'arkham-life-reloaded-for-version';

async function reloadIfNewVersion(): Promise<void> {
	if (!(await updated.check())) return;
	// Once for a page: if the reload fails the same way, the error shows rather than a loop.
	const at = location.href;
	if (sessionStorage.getItem(RELOADED) === at) return;
	sessionStorage.setItem(RELOADED, at);
	location.reload();
}

export const init: ClientInit = () => {
	window.addEventListener('vite:preloadError', () => {
		if (!ahead.fetching) void reloadIfNewVersion();
	});
};
