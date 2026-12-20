import { entryLabel, itemLabel, loadCampaignLog } from '$lib/campaign/records/campaign-log-source';
import { tallyDetail } from '$lib/campaign/utils/difficulty';
import type { Tally } from '$lib/campaign/utils/tally';
import type { LitTile } from '$lib/components/profile/_primitives';

const log = loadCampaignLog('eoe');

/** A team member's name as printed on the campaign log (shorter than the card name). */
export const teamLabel = (id: string) => (log ? itemLabel(log, id) : id);

/** A log entry's printed text in one section. */
export const entryText = (section: string) => (id: string) =>
	log ? entryLabel(log, `${section}.${id}`) : id;

/** One card tile per entry, lit by its plays; `label` defaults to the card name. */
export function litTiles(
	cards: readonly { id: string; code: string }[],
	plays: Record<string, Tally> | undefined,
	detail: (plays: Tally | undefined) => string,
	label?: (id: string) => string
): LitTile[] {
	return cards.map(({ id, code }) => {
		const t = plays?.[id];
		return { id, code, label: label?.(id), count: t?.total ?? 0, detail: detail(t) };
	});
}

/** A tile detail: `some` with "N times" when lit, else `none`. */
export function timesDetail(
	some: (inputs: { times: string }) => string,
	none: () => string
): (plays: Tally | undefined) => string {
	return (plays) => tallyDetail(plays, none, (times) => some({ times }));
}
