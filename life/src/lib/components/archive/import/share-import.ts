/** Who's who when importing an `.ahlifecam`: the people in the file and who they become here. */
import type { ParticipantMapping } from '$lib/database/campaign-share';
import {
	findPlayer,
	type CampaignParticipant,
	type CampaignRecord,
	type DatabaseDocument,
	type PastGuest
} from '$lib/database/document';

/** Someone who played in the file's records, as in the last record they appear in. */
export interface FilePlayer extends CampaignParticipant {
	/** Records they played in. */
	plays: number;
	/** Decks they own across those records. */
	decks: number;
}

/** Everyone in the records, once per player code, in the order they first appear. */
export function filePlayers(records: readonly CampaignRecord[]): FilePlayer[] {
	const byPlayerCode = new Map<string, FilePlayer>();
	for (const r of records) {
		for (const p of r.participants) {
			const decks = r.decks.filter((d) => d.ownerCode === p.playerCode).length;
			const seen = byPlayerCode.get(p.playerCode);
			if (seen) Object.assign(seen, p, { plays: seen.plays + 1, decks: seen.decks + decks });
			else byPlayerCode.set(p.playerCode, { ...p, plays: 1, decks });
		}
	}
	return [...byPlayerCode.values()];
}

/** Who a player becomes: a player here, a guest here, or a new guest as the file has them. */
export interface ImportTarget extends CampaignParticipant {
	kind: 'player' | 'guest' | 'new';
	/** Matched by having the same player code. */
	sameCode: boolean;
}

export function importTarget(
	doc: DatabaseDocument,
	guests: readonly PastGuest[],
	from: CampaignParticipant,
	toCode: string
): ImportTarget {
	const sameCode = toCode === from.playerCode;
	const player = findPlayer(doc, toCode);
	if (player) return { ...pick(player), kind: 'player', sameCode };
	const guest = guests.find((g) => g.playerCode === toCode);
	if (guest && !sameCode) return { ...pick(guest), kind: 'guest', sameCode };
	if (guest) return { ...pick(from), kind: 'guest', sameCode };
	return { ...pick(from), playerCode: toCode, kind: 'new', sameCode };
}

const pick = (p: CampaignParticipant): CampaignParticipant => ({
	playerCode: p.playerCode,
	name: p.name,
	iconCardCode: p.iconCardCode
});

/** A record's mapping: the overview's, with this record's own picks on top. */
export function recordMapping(
	overview: ParticipantMapping,
	own: ParticipantMapping | undefined
): ParticipantMapping {
	return { ...overview, ...own };
}

/** Each record's own picks, by record id. */
export type OwnPicks = Record<string, ParticipantMapping>;

/** Pick in the overview: every record follows it again, dropping their own picks of this player. */
export function pickForAll(
	overview: ParticipantMapping,
	own: OwnPicks,
	fromCode: string,
	toCode: string
): { overview: ParticipantMapping; own: OwnPicks } {
	const next: OwnPicks = {};
	for (const [id, picks] of Object.entries(own)) {
		const rest = Object.fromEntries(
			Object.entries(picks).filter(([playerCode]) => playerCode !== fromCode)
		);
		if (Object.keys(rest).length) next[id] = rest;
	}
	return { overview: { ...overview, [fromCode]: toCode }, own: next };
}

/** Pick for one record. Picking what the overview says is no longer a pick of its own. */
export function pickForOne(
	overview: ParticipantMapping,
	own: OwnPicks,
	recordId: string,
	fromCode: string,
	toCode: string
): OwnPicks {
	const rest = Object.fromEntries(
		Object.entries(own[recordId] ?? {}).filter(([playerCode]) => playerCode !== fromCode)
	);
	const picks =
		(overview[fromCode] ?? fromCode) === toCode ? rest : { ...rest, [fromCode]: toCode };
	const next = { ...own };
	if (Object.keys(picks).length) next[recordId] = picks;
	else delete next[recordId];
	return next;
}

/** Records picking differently from the overview for this player. */
export function changedIn(own: OwnPicks, fromCode: string): number {
	return Object.values(own).filter((picks) => fromCode in picks).length;
}
