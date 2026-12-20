import { getContext, onDestroy, setContext } from 'svelte';
import type { CoverageAward } from '$lib/campaign/profile/profile-settings';

/** The award of the coverage a box or a widget stands for, which its border can show. One coverage
 *  line claims it: the one whose share is the whole box's. */
export class CoverageFrame {
	#source = $state<(() => CoverageAward | null) | null>(null);

	get award(): CoverageAward | null {
		return this.#source?.() ?? null;
	}

	/** Takes the frame for `source`, unless another line has it; gives back how to let it go. */
	claim(source: () => CoverageAward | null): () => void {
		if (this.#source) return () => {};
		this.#source = source;
		return () => {
			if (this.#source === source) this.#source = null;
		};
	}
}

const KEY = Symbol('coverage-frame');

/** A frame for the coverage lines inside; the nearest one around a line is the one it claims. */
export function provideCoverageFrame(): CoverageFrame {
	const frame = new CoverageFrame();
	setContext(KEY, frame);
	return frame;
}

/** Claims the nearest frame for this award, while the component lives. Call while it initializes. */
export function claimCoverageFrame(award: () => CoverageAward | null): void {
	const frame = getContext<CoverageFrame | undefined>(KEY);
	if (frame) onDestroy(frame.claim(award));
}

/** The border's tone for an award (app.css), when the profile shows awards on borders. */
export const coverageRing = (award: CoverageAward | null, on: boolean): string =>
	on && award ? `coverage-ring-${award}` : '';

/** A gauge's fill at the 100% award (app.css), when the profile shows awards on gauges; null keeps its own.
 *  Only for a plain gauge (UsedShare's): one with a color of its own (BarList's) keeps it. */
export const coverageFill = (award: CoverageAward | null, on: boolean): string | null =>
	on && award === 100 ? 'coverage-fill-100' : null;
