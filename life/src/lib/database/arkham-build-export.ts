/**
 * Decks written as an arkham.build data export: the same `data.data` shape `arkham-build-import.ts`
 * reads, so a file saved here comes back in through Import from arkham.build.
 *
 * `decks` holds every version keyed by id, linked by `previous_deck` / `next_deck` in the order of
 * the chain. `history` maps each latest version to the older ones, newest first. A version without
 * arkham.build's `source` gets one from its id: numeric ids are ArkhamDB's, others arkham.build's.
 */
import type { DeckVersion } from './document';

/** The `version` arkham.build stamps on its data export. */
export const ARKHAM_BUILD_EXPORT_VERSION = 10;

export interface ArkhamBuildExportResult {
	/** The file's JSON text. */
	json: string;
	/** Chains written. */
	written: number;
	/** Chains left out because a version of theirs is already in the file from another chain. */
	repeated: number;
}

export type RawDeck = Record<string, unknown> & { id: number | string };

function readVersion(v: DeckVersion): RawDeck | null {
	try {
		const d: unknown = JSON.parse(v.ahdbJson);
		if (typeof d !== 'object' || d === null || Array.isArray(d)) return null;
		const id = (d as { id?: unknown }).id;
		if (typeof id !== 'number' && (typeof id !== 'string' || id === '')) return null;
		return d as RawDeck;
	} catch {
		return null;
	}
}

/** A chain's readable versions, oldest first. */
export function readChain(chain: DeckVersion[]): RawDeck[] {
	return [...chain]
		.sort((a, b) => a.sequenceIndex - b.sequenceIndex)
		.map(readVersion)
		.filter((d): d is RawDeck => d !== null);
}

function sourceOf(d: RawDeck): string {
	if (typeof d.source === 'string' && d.source !== '') return d.source;
	return /^\d+$/.test(String(d.id)) ? 'arkhamdb' : 'account';
}

/**
 * The given chains (each a deck's versions) as one arkham.build data export. A chain without a
 * readable version is left out; so is one that shares a version with a chain written before it, since
 * a version can sit in only one chain.
 */
export function arkhamBuildExport(chains: DeckVersion[][]): ArkhamBuildExportResult {
	const decks: Record<string, RawDeck> = {};
	const history: Record<string, (number | string)[]> = {};
	let written = 0;
	let repeated = 0;
	for (const chain of chains) {
		const versions = readChain(chain);
		if (!versions.length) continue;
		const ids = versions.map((d) => String(d.id));
		if (new Set(ids).size !== ids.length || ids.some((id) => id in decks)) {
			repeated++;
			continue;
		}
		versions.forEach((d, i) => {
			decks[ids[i]] = {
				...d,
				source: sourceOf(d),
				previous_deck: i > 0 ? versions[i - 1].id : null,
				next_deck: i < versions.length - 1 ? versions[i + 1].id : null
			};
		});
		history[ids[ids.length - 1]] = versions
			.slice(0, -1)
			.map((d) => d.id)
			.reverse();
		written++;
	}
	const json = JSON.stringify({
		version: ARKHAM_BUILD_EXPORT_VERSION,
		data: { data: { decks, history } }
	});
	return { json, written, repeated };
}
