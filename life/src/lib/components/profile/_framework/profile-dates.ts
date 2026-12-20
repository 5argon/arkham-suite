import type { DateDetail } from '$lib/campaign/profile/profile-settings';
import { formatPlayDate } from '$lib/campaign/utils/format-date';
import { getProfileContext } from './profile-context';

/** How a widget shows dates. A profile can keep only the month or the year of each date, or none of
 *  them: its date fields then hold an order, to sort by and never to show. */
export interface ProfileDates {
	/** How much of each date there is to show. */
	readonly detail: DateDetail;
	/** Whether there are dates to show. */
	readonly shown: boolean;
	/** A date as text, as much of it as there is; empty when there are none to show, a dash when this
	 *  one is unrecorded. */
	text: (ms: number | null | undefined) => string;
}

/** Call while a component initializes. */
export function profileDates(): ProfileDates {
	const ctx = getProfileContext();
	return {
		get detail() {
			return ctx?.payload?.dateDetail ?? 'day';
		},
		get shown() {
			return this.detail !== 'none';
		},
		text(ms) {
			return formatPlayDate(ms, this.detail);
		}
	};
}
