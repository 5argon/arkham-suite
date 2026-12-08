import type { FinaleEnding } from '$lib/campaign/campaigns/define';
import type { Ending } from './EndingsGrid.svelte';

/** A finale's endings under their labels, for `EndingsGrid`; Log-only mode leaves out the ones the
 *  log alone cannot tell. */
export function labelledEndings(
	endings: readonly FinaleEnding[] | undefined,
	labels: Record<string, () => string>,
	logOnly = false
): Ending[] {
	return (endings ?? [])
		.filter((e) => !(logOnly && e.nonLog))
		.map((e) => ({
			key: e.ending,
			kind: e.kind,
			label: labels[e.id]?.() ?? e.id,
			resolutions: e.resolutions,
			tally: e.tally
		}));
}
