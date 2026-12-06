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

/** Everyone in the records, once per uid, in the order they first appear. */
export function filePlayers(records: readonly CampaignRecord[]): FilePlayer[] {
	const byUid = new Map<string, FilePlayer>();
	for (const r of records) {
		for (const p of r.participants) {
			const decks = r.decks.filter((d) => d.ownerUid === p.uid).length;
			const seen = byUid.get(p.uid);
			if (seen) Object.assign(seen, p, { plays: seen.plays + 1, decks: seen.decks + decks });
			else byUid.set(p.uid, { ...p, plays: 1, decks });
		}
	}
	return [...byUid.values()];
}

/** Who a player becomes: a player here, a guest here, or a new guest as the file has them. */
export interface ImportTarget extends CampaignParticipant {
	kind: 'player' | 'guest' | 'new';
	/** Matched by having the same uid. */
	sameUid: boolean;
}

export function importTarget(
	doc: DatabaseDocument,
	guests: readonly PastGuest[],
	from: CampaignParticipant,
	toUid: string
): ImportTarget {
	const sameUid = toUid === from.uid;
	const player = findPlayer(doc, toUid);
	if (player) return { ...pick(player), kind: 'player', sameUid };
	const guest = guests.find((g) => g.uid === toUid);
	if (guest && !sameUid) return { ...pick(guest), kind: 'guest', sameUid };
	if (guest) return { ...pick(from), kind: 'guest', sameUid };
	return { ...pick(from), uid: toUid, kind: 'new', sameUid };
}

const pick = (p: CampaignParticipant): CampaignParticipant => ({
	uid: p.uid,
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
	fromUid: string,
	toUid: string
): { overview: ParticipantMapping; own: OwnPicks } {
	const next: OwnPicks = {};
	for (const [id, picks] of Object.entries(own)) {
		const rest = Object.fromEntries(Object.entries(picks).filter(([uid]) => uid !== fromUid));
		if (Object.keys(rest).length) next[id] = rest;
	}
	return { overview: { ...overview, [fromUid]: toUid }, own: next };
}

/** Pick for one record. Picking what the overview says is no longer a pick of its own. */
export function pickForOne(
	overview: ParticipantMapping,
	own: OwnPicks,
	recordId: string,
	fromUid: string,
	toUid: string
): OwnPicks {
	const rest = Object.fromEntries(
		Object.entries(own[recordId] ?? {}).filter(([uid]) => uid !== fromUid)
	);
	const picks = (overview[fromUid] ?? fromUid) === toUid ? rest : { ...rest, [fromUid]: toUid };
	const next = { ...own };
	if (Object.keys(picks).length) next[recordId] = picks;
	else delete next[recordId];
	return next;
}

/** Records picking differently from the overview for this player. */
export function changedIn(own: OwnPicks, fromUid: string): number {
	return Object.values(own).filter((picks) => fromUid in picks).length;
}
