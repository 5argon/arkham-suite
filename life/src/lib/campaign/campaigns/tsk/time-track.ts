/** The Scarlet Keys' Time Passed calendar, as printed in the campaign log. */
import type { CampaignLogEntry } from '$lib/database/document';
import { firstNumber, makeEntry, type LocalLog } from '$lib/campaign/records/recorded-state';

/** Spots on the printed calendar; time can run past them. */
export const TIME_TRACK_SPOTS = 35;
/** Spots in one row of the calendar. */
export const TIME_TRACK_ROW = 7;

/** The letters printed in the calendar, by spot. */
export const TIME_TRACK_MARKS: Readonly<Record<number, string>> = {
	7: 'α',
	10: 'ε',
	15: 'β',
	20: 'ζ',
	24: 'γ',
	35: 'Ω'
};

/**
 * The letters the guide has the cell write under a spot of Time Passed, each recorded with a note:
 * Θ (Desi's envelope, 6 spots on), ψ (Flint's telegram, 6 spots on) and δ (Dr. Irawan, the current
 * spot). The spot is kept as ArkhamCards keeps it, a hidden count; for δ some campaigns kept only
 * the cutoff 10 spots on.
 */
export const TIME_TRACK_LETTERS: readonly {
	letter: string;
	count: string;
	note: string;
	cutoff?: string;
}[] = [
	{ letter: 'Θ', count: 'hidden.sr_theta_time', note: 'campaign_notes.know_the_passphrase' },
	{ letter: 'ψ', count: 'hidden.sr_psi_time', note: 'campaign_notes.flint_is_working_solo' },
	{
		letter: 'δ',
		count: 'hidden.delta_time',
		note: 'campaign_notes.dr_irawan_traveled_to_new_guinea',
		cutoff: 'hidden.delta_time_cutoff'
	}
];

const DELTA_CUTOFF = 10;

/** A letter the log can have: whether its note is recorded, and the spot it was written under. */
export interface TimeLetter {
	letter: string;
	noted: boolean;
	spot: number | undefined;
}

/** Each letter as the log has it. */
export function timeLetters(logs: readonly CampaignLogEntry[]): TimeLetter[] {
	const numberOf = (key: string) => {
		const entry = logs.find((l) => l.key === key);
		return entry ? firstNumber(entry.args) : undefined;
	};
	return TIME_TRACK_LETTERS.map(({ letter, count, note, cutoff }) => {
		const after = cutoff ? numberOf(cutoff) : undefined;
		const spot = numberOf(count) ?? (after === undefined ? undefined : after - DELTA_CUTOFF);
		return {
			letter,
			noted: logs.some((l) => l.key === note),
			spot: spot !== undefined && spot > 0 ? spot : undefined
		};
	});
}

/** The letters written under each spot, a spot past the last one counting as the last. */
export function timeLettersBySpot(logs: readonly CampaignLogEntry[]): Map<number, string[]> {
	const out = new Map<number, string[]>();
	for (const { letter, spot } of timeLetters(logs)) {
		if (spot === undefined) continue;
		const at = Math.min(spot, TIME_TRACK_SPOTS);
		out.set(at, [...(out.get(at) ?? []), letter]);
	}
	return out;
}

/** `logs` with `letter` written under `spot` (0 for not written), next to the note it came with. */
export function withTimeLetter(logs: LocalLog[], letter: string, spot: number): LocalLog[] {
	const def = TIME_TRACK_LETTERS.find((l) => l.letter === letter);
	if (!def) return logs;
	const keys = [def.count, ...(def.cutoff ? [def.cutoff] : [])];
	const at = logs.findIndex((l) => keys.includes(l.key));
	const rest = logs.filter((l) => !keys.includes(l.key));
	if (spot <= 0) return rest;
	const entry = makeEntry('hidden', def.count, [{ type: 'number', value: String(spot) }]);
	const i = at >= 0 ? at : rest.findIndex((l) => l.key === def.note) + 1 || rest.length;
	return [...rest.slice(0, i), entry, ...rest.slice(i)];
}
