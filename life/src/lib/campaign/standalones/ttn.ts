/** Traces to Nowhere: who was behind the abductions and how the case ended. */
import { tallyPlays } from '../records/play';
import type { Tally } from '../utils/tally';
import { defineStandalonePage, type StandalonePageBlob } from './define';
import type { StandaloneRules } from './rules';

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

/** A side story played inside a campaign records only its resolution, so each ending reads its note
 *  or its resolution. */
export const TTN_RULES: StandaloneRules = {
	scenario: 'traces_to_nowhere',
	prefix: 'ttn',
	endings: [
		{
			id: 'saved_lina',
			kind: 'win',
			resolutions: ['R1'],
			notes: [TTN_ENDING_NOTES.savedLina]
		},
		{
			id: 'stopped_eugene',
			kind: 'win',
			resolutions: ['R2'],
			notes: [TTN_ENDING_NOTES.stoppedEugene]
		},
		{
			id: 'stopped_albrecht',
			kind: 'win',
			resolutions: ['R3'],
			notes: [TTN_ENDING_NOTES.stoppedAlbrecht]
		},
		// The Dimensional Shambler claimed its next victim.
		{
			id: 'at_large',
			kind: 'special',
			resolutions: ['R4'],
			notes: [TTN_ENDING_NOTES.stillAtLarge]
		},
		// Each investigator was defeated.
		{
			id: 'failed',
			kind: 'loss',
			resolutions: ['no_resolution'],
			notes: [TTN_ENDING_NOTES.failed]
		}
	]
};

export interface StandaloneTtn extends StandalonePageBlob {
	/** Plays each culprit was unmasked: by their own resolution, or the interlude's codex entry. */
	culprits: Record<TtnCulpritId, Tally>;
}

export const buildTtn = defineStandalonePage<StandaloneTtn>(TTN_RULES, (plays) => {
	const culprits = {} as Record<TtnCulpritId, Tally>;
	for (const c of TTN_CULPRITS)
		culprits[c.id] = tallyPlays(
			plays,
			(p) =>
				p.has(c.ending) || p.resolution('traces_to_nowhere') === c.resolution || p.has(c.unmasked)
		);
	return { culprits };
});
