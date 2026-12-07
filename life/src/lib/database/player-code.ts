/**
 * Player codes: `XXX-XXX-XXX`, short enough to read aloud. A new one is made up offline, and anyone
 * can type one in, so a code is how two databases recognise the same person, not a guaranteed
 * unique id. Within one database no two people or play groups hold the same code.
 */
import type { DatabaseDocument } from './document';

/** Alphanumerics without the confusable O, 0, I, 1. */
const PLAYER_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/** Only the letters and digits codes are made from, so a misread O or I is caught, not matched. */
export const PLAYER_CODE_PATTERN = /^[A-HJ-NP-Z2-9]{3}-[A-HJ-NP-Z2-9]{3}-[A-HJ-NP-Z2-9]{3}$/;

function randomChar(): string {
	return PLAYER_CODE_CHARS[Math.floor(Math.random() * PLAYER_CODE_CHARS.length)];
}

export function generatePlayerCode(): string {
	const seg = () => randomChar() + randomChar() + randomChar();
	return `${seg()}-${seg()}-${seg()}`;
}

/** Every player code in use in this database: players, play groups and guests share one namespace. */
export function collectPlayerCodes(doc: DatabaseDocument): Set<string> {
	return new Set([
		doc.owner.playerCode,
		...doc.players.map((p) => p.playerCode),
		...doc.playGroups.map((g) => g.playerCode),
		...[...doc.campaigns, ...doc.standalones].flatMap((r) =>
			r.participants.map((p) => p.playerCode)
		)
	]);
}

export function generateUniquePlayerCode(doc: DatabaseDocument): string {
	const taken = collectPlayerCodes(doc);
	let playerCode = generatePlayerCode();
	while (taken.has(playerCode)) playerCode = generatePlayerCode();
	return playerCode;
}

/** Uppercase + trim typed input; `null` when it is not a valid player code. */
export function normalizePlayerCode(raw: string): string | null {
	const cleaned = raw.trim().toUpperCase();
	return PLAYER_CODE_PATTERN.test(cleaned) ? cleaned : null;
}
