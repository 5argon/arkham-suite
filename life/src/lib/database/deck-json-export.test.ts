import { strFromU8, unzipSync } from 'fflate';
import { describe, expect, it } from 'vitest';
import { deckJsonFiles, zipFiles } from './deck-json-export';
import type { DeckVersion } from './document';

/** A chain of versions, oldest first. */
function chain(...decks: Record<string, unknown>[]): DeckVersion[] {
	return decks.map((d, i) => ({
		sequenceIndex: i,
		ahdbJson: JSON.stringify({ investigator_code: '01001', slots: { '01021': 2 }, ...d })
	}));
}
const paths = (...chains: DeckVersion[][]) => Object.keys(deckJsonFiles(chains).files);

describe('exporting decks as a .zip of deck JSON files', () => {
	it("writes ArkhamDB's fields alone, each version without links", () => {
		const { files, written } = deckJsonFiles([
			chain({ id: 1, name: 'Roland', source: 'arkhamdb', previous_deck: 7, next_deck: 8, xp: 5 })
		]);
		expect(written).toBe(1);
		const deck = JSON.parse(files['Roland.json']);
		expect(deck).toMatchObject({
			id: 1,
			investigator_code: '01001',
			slots: { '01021': 2 },
			xp: 5,
			previous_deck: null,
			next_deck: null,
			taboo_id: null
		});
		expect(deck).not.toHaveProperty('source');
		expect(Object.keys(deck)).toHaveLength(22);
	});

	it('keeps an upgraded deck in a folder, its versions numbered from the oldest', () => {
		expect(paths(chain({ id: 1, name: 'A' }, { id: 2, name: 'A' }, { id: 3, name: 'B' }))).toEqual([
			'B/1 A.json',
			'B/2 A.json',
			'B/3 B.json'
		]);
		const ten = Array.from({ length: 10 }, (_, i) => ({ id: i, name: 'A' }));
		expect(paths(chain(...ten))[0]).toBe('A/01 A.json');
	});

	it('gives decks named alike a name of their own, capitals aside', () => {
		expect(
			paths(
				chain({ id: 1, name: 'Deck' }),
				chain({ id: 2, name: 'deck' }),
				chain({ id: 3, name: 'Deck' }, { id: 4, name: 'Deck' })
			)
		).toEqual(['Deck.json', 'deck (2).json', 'Deck (3)/1 Deck.json', 'Deck (3)/2 Deck.json']);
	});

	it('makes file names every system takes', () => {
		expect(paths(chain({ id: 1, name: '../a/b: "c"?.' }))).toEqual(['_a_b_ _c__.json']);
		expect(paths(chain({ id: 9, name: ' . ' }), chain({ id: 'x' }))).toEqual([
			'deck 9.json',
			'deck x.json'
		]);
	});

	it('leaves out a deck without a readable version', () => {
		expect(deckJsonFiles([[], [{ sequenceIndex: 0, ahdbJson: 'not json' }]])).toEqual({
			files: {},
			written: 0
		});
	});

	it('zips the files under their paths, names in any language', () => {
		const { files } = deckJsonFiles([chain({ id: 1, name: 'Rōland 調査員' })]);
		const back = unzipSync(zipFiles(files));
		expect(Object.keys(back)).toEqual(['Rōland 調査員.json']);
		expect(JSON.parse(strFromU8(back['Rōland 調査員.json'])).id).toBe(1);
	});
});
