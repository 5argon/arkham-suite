import type { FinaleEnding } from '$lib/campaign/campaigns/define';
import { endingLabel } from '$lib/campaign/records/campaign-log-source';
import type { Ending } from './EndingsGrid.svelte';

/** A finale's endings for `EndingsGrid`, each labelled with its log entry's text (`labels` only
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
			label: (family && endingLabel(family, e.ending)) || labels[e.id]?.() || e.id,
			resolutions: e.resolutions,
			tally: e.tally
		}));
}
