/** The profile's one list of the plays behind a count: any campaign or standalone count that knows its
 *  plays (`Tally.plays`) can open it. The profile layout renders its modal. */
import type { ProfilePayload } from '$lib/profile/profile-types';

export class CountedPlays {
	/** The count whose plays are open: what it counts, and its plays as `playIds` indices. */
	viewing = $state.raw<{ title: string; plays: readonly number[] } | null>(null);
	#payload: () => ProfilePayload | null;

	constructor(payload: () => ProfilePayload | null) {
		this.#payload = payload;
	}

	/** Whether the profile lets a count list its plays. */
	get available(): boolean {
		const p = this.#payload();
		return !!p && p.settings.showCountedPlays !== false && p.playIds.length > 0;
	}

	open = (title: string, plays: readonly number[]): void => {
		if (plays.length) this.viewing = { title, plays };
	};

	/** The plays among `plays` at `difficulty`. */
	at(plays: readonly number[], difficulty: string): number[] {
		const p = this.#payload();
		return p ? plays.filter((i) => p.playDifficulties[i] === difficulty) : [];
	}

	close = (): void => {
		this.viewing = null;
	};
}
