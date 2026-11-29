/** A play record (campaigns finished with a deck) and how it reads. */
import type { PlayRecord } from '$lib/profile/profile-types';
import * as m from '$lib/paraglide/messages.js';
import { emptyTally } from '../utils/tally';

export function emptyPlayRecord(): PlayRecord {
	return { plays: emptyTally(), wins: emptyTally(), special: 0, losses: 0 };
}

/** Wins as a whole percentage of the plays with a recorded ending; null when there are none. */
export function winRate(r: PlayRecord): number | null {
	return r.plays.total ? Math.round((r.wins.total / r.plays.total) * 100) : null;
}

/** "3W 2L", with the rival-faction endings when there are any; a dash without a finished play. */
export function recordText(r: PlayRecord): string {
	if (!r.plays.total) return '—';
	const base = m.investigators_record({ wins: r.wins.total, losses: r.losses });
	return r.special ? `${base} ${m.investigators_record_special({ count: r.special })}` : base;
}

/** "60%", or a dash without a finished play. */
export function winRateText(r: PlayRecord): string {
	const rate = winRate(r);
	return rate === null ? '—' : `${rate}%`;
}
