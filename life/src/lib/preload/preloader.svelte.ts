/**
 * Warms the route code of the section just entered (`preloadCode`), so later navigation within it
 * is instant for this session. The database is already in memory; this does not make a reload work
 * offline. Runs only from explicit `warm*` calls, once storage has been read and only with a
 * database open; every preload swallows its errors.
 */

import { browser } from '$app/env';
import { preloadCode } from '$app/navigation';
import { match } from '$app/paths';
import { ensureDatabaseLoaded } from '$lib/database/bootstrap';
import { databaseStore } from '$lib/database/database.svelte';
import type { ProfileScope } from '$lib/profile/profile-scope';
import { viewer } from '$lib/viewer/viewer.svelte';

type PreloadProgress = {
	active: boolean;
	/** Steps done so far: one per route, plus hydrating a loaded profile. */
	done: number;
	total: number;
	/** The run finished; the bar shows "ready" briefly before collapsing. */
	ready: boolean;
};

/** Any class slug warms the investigators `[class]` chunk, and the one `cards/[section]` chunk that
 *  serves every card sub-page and class. */
const REPRESENTATIVE_CLASS = 'guardian';
/** Any stat slug warms the investigators `[stat]` chunk. */
const REPRESENTATIVE_STAT = 'willpower';
/** Any investigator slug warms the shared `[investigator]` chunk. */
const REPRESENTATIVE_INVESTIGATOR = '01001';
/** How long the "ready" caption lingers before the bar collapses (ms). */
const READY_LINGER_MS = 2500;

class Preloader {
	progress = $state<PreloadProgress>({ active: false, done: 0, total: 0, ready: false });

	/** Sections already warmed this session. */
	#warmed = new Set<string>();
	/** Only the latest run drives the progress bar. */
	#activeRun = 0;

	warmSection(section: 'home' | 'archive'): void {
		void this.#withDatabase(() => {
			if (section === 'home') {
				this.#warm('home', [
					'/archive',
					'/decks',
					'/p',
					'/p/compile',
					'/p/view',
					'/players',
					'/settings',
					'/database',
					'/guides',
					'/guides/database',
					'/about'
				]);
			} else {
				this.#warm('archive', ['/archive/edit', '/archive/new', '/archive/import']);
			}
		});
	}

	/** Runs `warm` after storage has been read, unless there is no database. */
	async #withDatabase(warm: () => void): Promise<void> {
		await ensureDatabaseLoaded();
		if (databaseStore.hasDatabase) warm();
	}

	/** Warm a profile's subtree under `base` (`/p/<scope>/<handle>`). Someone else's profile and its
	 *  sub-profiles are also hydrated, which the viewer keeps, and need no database; a private one is
	 *  assembled by its page from the store's cache. */
	warmProfile(main: string, base: string, scope: ProfileScope = 'private'): void {
		if (scope === 'private') void this.#withDatabase(() => this.#warmProfile(main, base, scope));
		else this.#warmProfile(main, base, scope);
	}

	#warmProfile(main: string, base: string, scope: ProfileScope): void {
		const hrefs = [
			base,
			`${base}/campaigns`,
			`${base}/cards`,
			`${base}/cards/${REPRESENTATIVE_CLASS}`,
			`${base}/investigators`,
			`${base}/investigators/${REPRESENTATIVE_CLASS}`,
			`${base}/investigators/${REPRESENTATIVE_STAT}`,
			`${base}/investigators/${REPRESENTATIVE_INVESTIGATOR}`
		];
		// One campaign warms the shared `[campaign]` chunk.
		const firstCampaign = databaseStore.doc?.campaigns[0]?.campaignCode;
		if (firstCampaign) hrefs.push(`${base}/campaigns/${firstCampaign}`);

		const hydrate =
			scope === 'private'
				? undefined
				: () => {
						const file = viewer.fileOf(scope, main);
						if (!file) return;
						const [, ...subs] = viewer.subjects(file);
						viewer.payload(file, null);
						for (const sub of subs) viewer.payload(file, sub.uid);
					};
		this.#warm(`profile:${scope}:${main}`, hrefs, hydrate);
	}

	#warm(key: string, hrefs: string[], finalStep?: () => void): void {
		if (!browser || this.#warmed.has(key)) return;
		this.#warmed.add(key);
		const total = hrefs.length + (finalStep ? 1 : 0);
		const runId = ++this.#activeRun;
		this.progress = { active: true, done: 0, total, ready: false };
		this.#idle(() => void this.#run(runId, hrefs, finalStep));
	}

	async #run(runId: number, hrefs: string[], finalStep?: () => void): Promise<void> {
		let done = 0;
		const bump = () => {
			done++;
			if (this.#activeRun === runId) this.progress = { ...this.progress, done };
		};
		for (const href of hrefs) {
			try {
				const route = await match(href);
				if (route) await preloadCode(route.id);
			} catch {
				// A failed preload only means that page loads on demand.
			}
			bump();
		}
		if (finalStep) {
			try {
				finalStep();
			} catch {
				// The page hydrates the profile itself.
			}
			bump();
		}
		if (this.#activeRun !== runId) return;
		this.progress = { ...this.progress, ready: true };
		this.#idle(() => {
			if (this.#activeRun === runId)
				this.progress = { active: false, done: 0, total: 0, ready: false };
		}, READY_LINGER_MS);
	}

	/** Low priority, so warming never competes with paint or input. */
	#idle(fn: () => void, delay?: number): void {
		if (delay != null) {
			setTimeout(fn, delay);
		} else if (typeof requestIdleCallback === 'function') {
			requestIdleCallback(() => fn(), { timeout: 2000 });
		} else {
			setTimeout(fn, 200);
		}
	}
}

/** App-wide singleton. */
export const preloader = new Preloader();
