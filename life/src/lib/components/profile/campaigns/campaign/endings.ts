import type { FinaleEnding } from '$lib/campaign/campaigns/define';
import { endingLabel, tidyEndingText } from '$lib/campaign/records/campaign-log-source';
import { syntheticEndingText } from '$lib/campaign/outcomes/clear-status';
import type { Ending } from './EndingsGrid.svelte';

/** A finale's endings for `EndingsGrid`, each labelled with its log entry's text (an ending the log
 *  can't tell alone with its own wording; `labels` only
 *  for an ending the log words with someone's name); Log-only mode leaves out the ones the log
 *  alone cannot tell. */
export function labelledEndings(
	endings: readonly FinaleEnding[] | undefined,
	family: string | null,
	labels: Record<string, () => string> = {},
	logOnly = false
): Ending[] {
	return (endings ?? [])
		.filter((e) => !(logOnly && e.nonLog))
		.map((e) => ({
			key: e.ending,
			kind: e.kind,
			label:
				(family && endingLabel(family, e.ending)) ||
				tidyEndingText(syntheticEndingText(e.ending) ?? '') ||
				labels[e.id]?.() ||
				e.id,
			resolutions: e.resolutions,
			tally: e.tally
		}));
}
