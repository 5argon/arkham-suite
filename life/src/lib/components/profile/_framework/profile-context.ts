import { getContext, setContext } from 'svelte';
import type { ProfilePayload, ProfileSubject } from '$lib/profile/profile-types';
import type { CountedPlays } from './counted-plays.svelte';
import type { LogSheetViewer } from './log-sheet-viewer.svelte';

/** One of the profiles a profile can be switched between. */
export interface SwitchableProfile {
	subject: ProfileSubject;
	/** URL prefix of its pages. */
	base: string;
}

/** Shared by every page under a profile layout, which builds the payload once. */
export interface ProfileContext {
	readonly payload: ProfilePayload | null;
	/** URL prefix for links within this profile. */
	readonly base: string;
	/** The profile and its sub-profiles, itself first; empty when it has none. */
	readonly profiles: SwitchableProfile[];
	/** The profile this one is a sub-profile of; null when it is not one. */
	readonly host: SwitchableProfile | null;
	/** The switch to and from the shown player's solo play view: whether it shows, and the URL prefix of the
	 *  other view. Null when the player has none, and for a play group. */
	readonly solo: { on: boolean; other: string } | null;
	/** In the solo play view, when the profile counts true solo apart: the payload over the player's
	 *  true solo plays alone. */
	readonly trueSolo: ProfilePayload | null;
	/** The viewer hides campaigns this profile shows (`spoiler-mode`): `payload.settings` has them
	 *  off. */
	readonly campaignsHiddenByViewer: boolean;
	/** Opens a campaign's log sheet, when the profile compiled one. */
	readonly logSheet: LogSheetViewer;
	/** Lists the plays behind a count. */
	readonly countedPlays: CountedPlays;
}

const KEY = Symbol('profile');

export const setProfileContext = (ctx: ProfileContext) => setContext(KEY, ctx);
export const getProfileContext = () => getContext<ProfileContext>(KEY);
