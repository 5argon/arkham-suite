import { tallyDetail } from '$lib/campaign/utils/difficulty';
import type { Tally } from '$lib/campaign/utils/tally';
import type { LitTile } from '$lib/components/profile/_primitives';

/** A tile lit by a tally; its hover is `some(times)` with the per-difficulty split, or `zero()`. */
export function tallyTile(
	tile: Pick<LitTile, 'id' | 'code' | 'label'>,
	t: Tally | undefined,
	zero: () => string,
	some: (times: string) => string
): LitTile {
	return { ...tile, count: t?.total ?? 0, detail: tallyDetail(t, zero, some) };
}
