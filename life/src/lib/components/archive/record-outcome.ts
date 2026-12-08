import { FaIconType } from '@5argon/arkham-life-ui';
import type { ClearState } from '$lib/campaign/outcomes/clear-status';
import type { StandaloneVerdict } from '$lib/campaign/outcomes/standalone-clear';
import * as m from '$lib/paraglide/messages.js';

/** How a record's ending shows in the archive lists: its icon, its name and its colour. */
export interface OutcomeLook {
	icon: FaIconType;
	label: string;
	cls: string;
}

const WIN = 'text-rogue-500 dark:text-rogue-400';
const LOSS = 'text-survivor-500 dark:text-survivor-400';

/** A campaign's outcome, or null when none is recorded. */
export function campaignOutcome(
	outcome: ClearState | null,
	reachedBestWin: boolean
): OutcomeLook | null {
	switch (outcome) {
		case 'cleared':
			return reachedBestWin
				? { icon: FaIconType.EndingBetterWin, label: m.archive_outcome_best_win(), cls: WIN }
				: { icon: FaIconType.EndingWin, label: m.archive_outcome_win(), cls: WIN };
		case 'special':
			return {
				icon: FaIconType.EndingSpecial,
				label: m.archive_outcome_special(),
				cls: 'text-violet-500 dark:text-violet-400'
			};
		case 'attempted':
			return { icon: FaIconType.EndingLoss, label: m.archive_outcome_attempted(), cls: LOSS };
		default:
			return null;
	}
}

/** A standalone's Standalone Mode verdict, or null when no resolution is recorded. */
export function standaloneOutcome(verdict: StandaloneVerdict | null): OutcomeLook | null {
	if (verdict === 'won')
		return { icon: FaIconType.EndingWin, label: m.archive_verdict_won(), cls: WIN };
	if (verdict === 'lost')
		return { icon: FaIconType.EndingLoss, label: m.archive_verdict_lost(), cls: LOSS };
	return null;
}
