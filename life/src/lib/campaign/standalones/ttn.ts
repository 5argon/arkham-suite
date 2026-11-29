/** Traces to Nowhere: who was behind the abductions and how the case ended. */
import { tallyPlays, type Play } from '../records/play';
import type { Tally } from '../utils/tally';
import { defineStandaloneBuilder, type StandaloneBlobBase } from './define';

/** The Campaign Note each ending records. */
export const TTN_ENDING_NOTES = {
	savedLina: 'saved_lina_husserl',
	stoppedEugene: 'stopped_eugene_peel',
	stoppedAlbrecht: 'stopped_albrecht_husserl',
	stillAtLarge: 'the_culprit_is_still_at_large',
	failed: 'failed_to_solve_the_case'
} as const;

/**
 * The three possible culprits, each unmasked in the interlude by a codex entry and defeated by its
 * own resolution. `code` is the Culprit enemy.
 */
export const TTN_CULPRITS = [
	{
		id: 'lina',
		code: '73021',
		ending: TTN_ENDING_NOTES.savedLina,
		resolution: 'R1',
		unmasked: 'hidden.traces_to_nowhere_lina_opened_the_door'
	},
	{
		id: 'eugene',
		code: '73020',
		ending: TTN_ENDING_NOTES.stoppedEugene,
		resolution: 'R2',
		unmasked: 'hidden.traces_to_nowhere_eurgene_is_not_what_he_seems'
	},
	{
		id: 'albrecht',
		code: '73019',
		ending: TTN_ENDING_NOTES.stoppedAlbrecht,
		resolution: 'R3',
		unmasked: 'hidden.traces_to_nowhere_albrecht_is_the_culprit'
	}
] as const;

export type TtnCulpritId = (typeof TTN_CULPRITS)[number]['id'];

/** Aziza Steer (Has a Bone to Pick), the abducted story asset. */
export const TTN_AZIZA_STORY_CODE = '73049';

export interface StandaloneTtn extends StandaloneBlobBase {
	/** Plays each culprit was unmasked: by their own resolution, or the interlude's codex entry. */
	culprits: Record<TtnCulpritId, Tally>;
	endings: {
		/** Resolution 1. */
		savedLina: Tally;
		/** Resolution 2. */
		stoppedEugene: Tally;
		/** Resolution 3. */
		stoppedAlbrecht: Tally;
		/** Resolution 4: the Dimensional Shambler claimed its next victim. */
		stillAtLarge: Tally;
		/** No resolution: each investigator was defeated. */
		failed: Tally;
	};
}

export const buildTtn = defineStandaloneBuilder<StandaloneTtn>('side', 'ttn', (plays) => {
	// A side story played inside a campaign records only its resolution, so each ending also reads it.
	const ended = (note: string, resolution: string) =>
		tallyPlays(plays, (p: Play) => p.has(note) || p.resolution('ttn') === resolution);
	const culprits = {} as Record<TtnCulpritId, Tally>;
	for (const c of TTN_CULPRITS)
		culprits[c.id] = tallyPlays(
			plays,
			(p) => p.has(c.ending) || p.resolution('ttn') === c.resolution || p.has(c.unmasked)
		);
	return {
		culprits,
		endings: {
			savedLina: ended(TTN_ENDING_NOTES.savedLina, 'R1'),
			stoppedEugene: ended(TTN_ENDING_NOTES.stoppedEugene, 'R2'),
			stoppedAlbrecht: ended(TTN_ENDING_NOTES.stoppedAlbrecht, 'R3'),
			stillAtLarge: ended(TTN_ENDING_NOTES.stillAtLarge, 'R4'),
			failed: ended(TTN_ENDING_NOTES.failed, 'no_resolution')
		}
	};
});
