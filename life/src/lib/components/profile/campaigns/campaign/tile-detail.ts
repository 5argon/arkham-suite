import { tallyDetail } from '$lib/campaign/utils/difficulty';

/** A tile's hover line for a count that has no per-difficulty split: `zero()` when never reached,
 *  else `some(times)`. */
export function countDetail(
	count: number,
	zero: () => string,
	some: (times: string) => string
): string {
	return tallyDetail({ total: count, byDifficulty: {} }, zero, some);
}
