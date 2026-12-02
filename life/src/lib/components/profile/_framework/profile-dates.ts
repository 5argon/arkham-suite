import { formatFinishDate } from '$lib/campaign/utils/format-date';
import { getProfileContext } from './profile-context';

/** How a widget shows dates. A profile's dates can be stripped: its date fields then hold an order,
 *  to sort by and never to show. */
export interface ProfileDates {
	/** Whether there are dates to show. */
	readonly shown: boolean;
	/** A date as text; empty when there are none to show, a dash when this one is unrecorded. */
	text: (ms: number | null | undefined) => string;
}

/** Call while a component initializes. */
export function profileDates(): ProfileDates {
	const ctx = getProfileContext();
	return {
		get shown() {
			return !ctx?.payload?.datesStripped;
		},
		text(ms) {
			return this.shown ? formatFinishDate(ms) : '';
		}
	};
}
