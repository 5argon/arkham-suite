/** A standalone scenario's resolutions drawn as the ending faces of the campaign widgets. */
import type { EndingKind } from '$lib/campaign/outcomes/clear-status';
import type { StandaloneArchiveStat } from '$lib/campaign/outcomes/standalone-archives';
import type { StandaloneVerdict } from '$lib/campaign/outcomes/standalone-clear';
import type { StandaloneGroup } from '$lib/campaign/standalones/standalone-product';
import { resolutionText } from '$lib/campaign/standalones/resolution-text';
import { emptyTally, type Tally } from '$lib/campaign/utils/tally';
import * as m from '$lib/paraglide/messages.js';

export const STANDALONE_GROUP_LABEL: Record<StandaloneGroup, () => string> = {
	packOne: m.standalones_group_packs_one,
	packTwo: m.standalones_group_packs_two,
	challengeOne: m.standalones_group_challenges_one,
	challengeTwo: m.standalones_group_challenges_two,
	promo: m.standalones_group_promo,
	campaign: m.standalones_group_campaign
};

/** A win smiles, a loss frowns, and a resolution that is neither is the special face. */
export const verdictKind = (v: StandaloneVerdict | null): EndingKind =>
	v === 'won' ? 'win' : v === 'lost' ? 'loss' : 'special';

export interface ResolutionFace {
	resolution: string;
	label: string;
	kind: EndingKind;
	tally: Tally;
}

const KIND_ORDER: EndingKind[] = ['best', 'win', 'special', 'loss'];

/** Every resolution, wins first then the rest then losses, each in book order; in book order alone
 *  when outcomes are hidden. */
export function resolutionFaces(s: StandaloneArchiveStat, showOutcomes: boolean): ResolutionFace[] {
	const ids = [...s.resolutions, ...s.visited.filter((r) => !s.resolutions.includes(r))];
	const faces = ids.map((r) => ({
		resolution: r,
		label: resolutionText(s.catalogueCode, s.scenario, r),
		kind: verdictKind(s.verdicts[r] ?? null),
		tally: s.tallies[r] ?? emptyTally()
	}));
	if (!showOutcomes) return faces;
	return faces
		.map((f, i) => ({ f, i }))
		.sort((a, b) => KIND_ORDER.indexOf(a.f.kind) - KIND_ORDER.indexOf(b.f.kind) || a.i - b.i)
		.map(({ f }) => f);
}
