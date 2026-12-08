/**
 * The spoiler warning a profile shows before its campaigns, and the mode that hides every profile's
 * campaigns instead. Both are kept for this browser, for every profile, private or shared.
 */
import { onMount } from 'svelte';
import { goto } from '$app/navigation';
import { page } from '$app/state';
import { getFromStorage, saveToStorage } from '$lib/storage';

const AGREED_KEY = 'arkham-life-spoilers-agreed';
const HIDE_KEY = 'arkham-life-hide-campaigns';

let agreed = $state(getFromStorage<unknown>(AGREED_KEY, false) === true);
let hideCampaigns = $state(getFromStorage<unknown>(HIDE_KEY, false) === true);

export const spoilerMode = {
	/** The spoiler warning was agreed to: campaigns show without asking. */
	get agreed() {
		return agreed;
	},
	/** Every profile shows as if it was compiled without campaigns. */
	get hideCampaigns() {
		return hideCampaigns;
	},
	agree() {
		agreed = true;
		saveToStorage(AGREED_KEY, true);
	},
	/** Shows the campaigns again. Without the warning agreed to, it asks first. */
	showCampaigns() {
		hideCampaigns = false;
		saveToStorage(HIDE_KEY, false);
	}
};

/** Hides every profile's campaigns, and goes to the front page of the profile at `base`, so no
 *  campaign page is left open. */
export function hideCampaignsAt(base: string): void {
	hideCampaigns = true;
	saveToStorage(HIDE_KEY, true);
	if (location.pathname.replace(/\/$/, '') !== base) void goto(base);
}

/** What the profile open now tells the title bar. */
export interface OpenProfile {
	/** URL of its front page. */
	readonly base: string;
	/** Its campaigns show now, so they can be hidden. */
	readonly campaignsShown: boolean;
	/** It has campaigns that the mode hides. */
	readonly campaignsHidden: boolean;
}

let open = $state<OpenProfile | null>(null);

/** The profile the page shows, read by the root layout; null away from profile pages. */
export const openProfile = {
	get current(): OpenProfile | null {
		// Leaving a profile, the next page's params arrive before its layout unmounts, and its values
		// can't be worked out from them.
		return page.params.handle ? open : null;
	}
};

/** Tells the title bar about `profile` while the calling component is mounted. Call during init. */
export function useOpenProfile(profile: OpenProfile): void {
	onMount(() => {
		open = profile;
		return () => {
			if (open === profile) open = null;
		};
	});
}
