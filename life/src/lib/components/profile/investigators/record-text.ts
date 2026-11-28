import { winRate } from '$lib/campaign/decks/deck-history';
import type { PlayRecord } from '$lib/profile/profile-types';
import * as m from '$lib/paraglide/messages.js';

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
