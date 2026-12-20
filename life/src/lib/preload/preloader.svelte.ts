/**
 * Fetches the code and icons of pages not open yet, so going to them later in this session is instant
 * and works without a connection. The database is already in memory; this does not make a reload
 * work offline, and pictures still load as they are shown.
 *
 * The open page always comes first: fetching starts once it has finished loading, and stops while
 * another page opens, a profile downloads or pictures arrive.
 */

import { browser } from '$app/env';
import { preloadCode } from '$app/navigation';
import { navigating } from '$app/state';
import type { RouteId } from '$app/types';
import { majorLeagueArkham, playerCardsOnly } from '$lib/features';
import { ensureDatabaseLoaded } from '$lib/database/bootstrap';
import { databaseStore } from '$lib/database/database.svelte';
import type { ProfileScope } from '$lib/profile/profile-scope';
import { viewer } from '$lib/viewer/viewer.svelte';
import { ahead } from './ahead';
import { isCampaignRoute, isMajorLeagueArkhamRoute, PROFILE_ROUTES } from './profile-routes';

/** How long nothing has arrived before the open page counts as loaded. */
const QUIET_MS = 1000;
/** A picture on screen that brings nothing in this long isn't waited for. */
const STALLED_MS = 10_000;
/** How often a busy page is looked at again. */
const CHECK_MS = 250;
/** Icons are a few kilobytes each. */
const ICONS_AT_ONCE = 6;
/** What a page shows, as opposed to code and icons, which this fetches itself. */
const CONTENT = new Set(['img', 'image', 'css', 'fetch', 'xmlhttprequest']);

const HOME_ROUTES: readonly RouteId[] = [
	'/archive',
	'/decks',
	'/players',
	'/settings',
	'/database',
	'/guides',
	'/guides/[...path]',
	'/about'
];
const ARCHIVE_ROUTES: readonly RouteId[] = ['/archive/edit', '/archive/new', '/archive/import'];

type Task = () => unknown;

const sleep = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));

/** The browser has nothing else to do. */
const idle = () =>
	new Promise<void>((done) => {
		if (typeof requestIdleCallback === 'function') requestIdleCallback(() => done());
		else setTimeout(done, 50);
	});

/** A picture on screen is still on its way. One further down may not have been asked for. */
function pictureLoading(): boolean {
	return [...document.images].some((img) => {
		if (img.complete) return false;
		const { top, bottom, left, right, width } = img.getBoundingClientRect();
		return width > 0 && bottom > 0 && right > 0 && top < innerHeight && left < innerWidth;
	});
}

class Preloader {
	/** What was already asked for this session. */
	#asked = new Set<string>();
	#tasks: Task[] = [];
	#running = false;
	/** When something the open page needs last arrived. */
	#lastArrival = 0;
	/** The first page has finished loading. */
	#settled = false;

	/** The pages reached from the home page or the archive, with a database open. */
	async warmSection(section: 'home' | 'archive'): Promise<void> {
		await ensureDatabaseLoaded();
		if (!databaseStore.hasDatabase) return;
		const routes =
			section === 'home'
				? HOME_ROUTES.filter((id) => !playerCardsOnly || id !== '/archive')
				: ARCHIVE_ROUTES;
		this.#add(section, () => routes.map((id) => () => preloadCode(id)));
	}

	/** Every profile's pages, then the icons they draw. */
	warmProfiles(): void {
		this.#add('profiles', () => [
			...PROFILE_ROUTES.filter(
				(id) =>
					(!playerCardsOnly || !isCampaignRoute(id)) &&
					(majorLeagueArkham || !isMajorLeagueArkhamRoute(id))
			).map((id) => () => preloadCode(id)),
			async () => {
				const { profileIcons } = await import('./profile-icons');
				const icons = profileIcons(!playerCardsOnly);
				while (icons.length) {
					const next = icons.splice(0, ICONS_AT_ONCE);
					this.#tasks.push(() => Promise.allSettled(next.map((load) => load())));
				}
			}
		]);
	}

	/** Someone else's profile and its sub-profiles made ready to show; the viewer keeps them. */
	warmViewed(scope: ProfileScope, main: string): void {
		this.#add(`viewed:${scope}:${main}`, () => [
			() => {
				const file = viewer.fileOf(scope, main);
				if (!file) return;
				const [, ...subs] = viewer.subjects(file);
				viewer.payload(file, null);
				for (const sub of subs) viewer.payload(file, sub.playerCode);
			}
		]);
	}

	#add(key: string, tasks: () => Task[]): void {
		if (!browser || this.#asked.has(key)) return;
		this.#asked.add(key);
		this.#tasks.push(...tasks());
		void this.#run();
	}

	async #run(): Promise<void> {
		if (this.#running) return;
		this.#running = true;
		this.#watchArrivals();
		for (let task = this.#tasks.shift(); task; task = this.#tasks.shift()) {
			while (this.#busy()) await sleep(CHECK_MS);
			this.#settled = true;
			await idle();
			ahead.fetching = true;
			try {
				await task();
			} catch {
				// What failed loads when its page opens.
			} finally {
				ahead.fetching = false;
			}
		}
		this.#running = false;
	}

	/** Notes when the open page's files arrive: any file until it has loaded, then only content. */
	#watchArrivals(): void {
		if (this.#lastArrival) return;
		this.#lastArrival = performance.now();
		new PerformanceObserver((list) => {
			const arrived = list
				.getEntries()
				.some((e) => !this.#settled || CONTENT.has((e as PerformanceResourceTiming).initiatorType));
			if (arrived) this.#lastArrival = performance.now();
		}).observe({ type: 'resource' });
	}

	#busy(): boolean {
		if (!navigator.onLine || document.readyState !== 'complete') return true;
		if (navigating.to || viewer.downloading) return true;
		const quiet = performance.now() - this.#lastArrival;
		return quiet < QUIET_MS || (quiet < STALLED_MS && pictureLoading());
	}
}

/** App-wide singleton. */
export const preloader = new Preloader();
