import { afterNavigate } from '$app/navigation';
import { page } from '$app/state';
import { tick } from 'svelte';
import type { SwitchableProfile } from './profile-context';
import { markPlace } from './widget-anchor';

/** How many profiles fit as a button each. */
export const PROFILE_BUTTONS = 3;

/** A square button beside or in place of the switch, as high as it. */
export const SWITCH_SQUARE =
	'min-h-9 w-9 rounded-xl border border-primary-300 bg-white/70 hover:border-secondary-500 dark:border-primary-600 dark:bg-primary-950/40 dark:hover:border-secondary-400';

/** The same with its name beside the icon: the switch button before the band sticks. */
export const SWITCH_LABELLED =
	'min-h-9 gap-2 px-3 rounded-xl border border-primary-300 bg-white/70 hover:border-secondary-500 dark:border-primary-600 dark:bg-primary-950/40 dark:hover:border-secondary-400';

/** The same, smaller: for the band once it sticks, where the page's content matters more. */
export const SWITCH_SQUARE_COMPACT =
	'min-h-7 w-7 rounded-lg text-xs border border-primary-300 bg-white/70 hover:border-secondary-500 dark:border-primary-600 dark:bg-primary-950/40 dark:hover:border-secondary-400';

/** The current page in another profile. `base` is the URL prefix of the profile that shows. */
export const samePage = (p: SwitchableProfile, base: string): string =>
	p.base + page.url.pathname.slice(base.length);

/** Switching between a profile and its sub-profiles on the same page, the same widget staying in
 *  view. Make it while the navigation band initializes. */
export class ProfileSwitching {
	/** The profiles show to choose from. */
	choosing = $state(false);
	#row: () => HTMLElement | undefined;
	#putBack: (() => void) | null = null;

	/** `row` is the band's sticky row: the widgets of the page begin to show where it ends. */
	constructor(row: () => HTMLElement | undefined) {
		this.#row = row;
		afterNavigate(async () => {
			const place = this.#putBack;
			this.#putBack = null;
			if (!place) return;
			await tick();
			place();
		});
	}

	/** A switch was clicked. At the top of the page there is nothing to keep in view. */
	start = () => {
		this.choosing = false;
		const row = this.#row();
		this.#putBack =
			row && window.scrollY > 0 ? markPlace(row.getBoundingClientRect().bottom) : null;
	};
}
