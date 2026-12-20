/**
 * Decks written as a .zip of deck JSON files: ArkhamDB's format, one version a file, the same as
 * arkham.build's Export JSON. A deck without upgrades is one file. An upgraded one is a folder with
 * its versions numbered from the oldest.
 *
 * As in arkham.build's file, `previous_deck` and `next_deck` are empty: a file comes in alone, and
 * the versions they point at are not in it.
 */
import { strToU8, zipSync } from 'fflate';
import { readChain, type RawDeck } from './arkham-build-export';
import type { DeckVersion } from './document';

/** Every field of the format, in the order arkham.build writes them. */
const FIELDS = [
	'date_creation',
	'date_update',
	'description_md',
	'exile_string',
	'ignoreDeckLimitSlots',
	'id',
	'investigator_code',
	'investigator_name',
	'meta',
	'name',
	'next_deck',
	'previous_deck',
	'problem',
	'sideSlots',
	'slots',
	'taboo_id',
	'tags',
	'user_id',
	'version',
	'xp_adjustment',
	'xp_spent',
	'xp'
] as const;

const deckJson = (d: RawDeck): string =>
	JSON.stringify(
		Object.fromEntries(
			FIELDS.map((k) => [k, k === 'next_deck' || k === 'previous_deck' ? null : (d[k] ?? null)])
		),
		null,
		2
	);

/** A deck's name as a file name that Windows, macOS and Linux all take. */
function fileName(d: RawDeck): string {
	const name = (typeof d.name === 'string' ? d.name : '')
		// eslint-disable-next-line no-control-regex
		.replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_')
		.slice(0, 80)
		.trim()
		.replace(/^\.+|[. ]+$/g, '');
	return name || `deck ${d.id}`;
}

/** The files of the .zip by their path in it. A chain without a readable version is left out. */
export function deckJsonFiles(chains: DeckVersion[][]): {
	files: Record<string, string>;
	written: number;
} {
	const files: Record<string, string> = {};
	let written = 0;
	// Decks are often named alike, and Windows and macOS don't tell capitals apart.
	const taken = new Set<string>();
	const unique = (name: string): string => {
		let free = name;
		for (let n = 2; taken.has(free.toLowerCase()); n++) free = `${name} (${n})`;
		taken.add(free.toLowerCase());
		return free;
	};
	for (const chain of chains) {
		const versions = readChain(chain);
		if (!versions.length) continue;
		const name = unique(fileName(versions[versions.length - 1]));
		if (versions.length === 1) files[`${name}.json`] = deckJson(versions[0]);
		else {
			const digits = String(versions.length).length;
			versions.forEach((d, i) => {
				files[`${name}/${String(i + 1).padStart(digits, '0')} ${fileName(d)}.json`] = deckJson(d);
			});
		}
		written++;
	}
	return { files, written };
}

export function zipFiles(files: Record<string, string>): Uint8Array<ArrayBuffer> {
	// fflate types the result as Uint8Array<ArrayBufferLike>; it is always ArrayBuffer-backed.
	return zipSync(
		Object.fromEntries(Object.entries(files).map(([path, text]) => [path, strToU8(text)]))
	) as Uint8Array<ArrayBuffer>;
}
