import type { UsageGroupBy } from '$lib/campaign/profile/profile-settings';
import { getProfileContext } from './profile-context';

/** Which of a widget's checkboxes start ticked, by the profile's settings. Read it while the widget
 *  initializes. */
export function profileStarts() {
	const ctx = getProfileContext();
	return {
		get splitLevels(): boolean {
			return ctx?.payload?.settings.checkboxes.splitLevels ?? false;
		},
		get parallelApart(): boolean {
			return ctx?.payload?.settings.checkboxes.parallelApart ?? false;
		},
		get cardsGroupBy(): UsageGroupBy {
			return ctx?.payload?.settings.checkboxes.cardsGroupBy ?? 'product';
		},
		get investigatorsGroupBy(): UsageGroupBy {
			return ctx?.payload?.settings.checkboxes.investigatorsGroupBy ?? 'product';
		},
		get showcaseSplitLevels(): boolean {
			return ctx?.payload?.settings.checkboxes.showcaseSplitLevels ?? false;
		},
		get showcaseGroupBy(): UsageGroupBy {
			return ctx?.payload?.settings.checkboxes.showcaseGroupBy ?? 'class';
		}
	};
}
