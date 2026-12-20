import type { AhdbDeck } from '@5argon/arkham-kohaku';
import { describe, expect, it } from 'vitest';

import { compressDeckProtobuf, decompressDeckProtobuf } from './deck-compress';

const classes = ['guardian', 'seeker', 'rogue', 'mystic', 'survivor'];

function shared(deck: Partial<AhdbDeck>): AhdbDeck {
	return decompressDeckProtobuf(
		compressDeckProtobuf({ investigator_code: '09018', slots: {}, ...deck } as AhdbDeck)
	);
}

const sharedMeta = (meta: object) => JSON.parse(shared({ meta: JSON.stringify(meta) }).meta);

describe('a deck shared by link or QR code', () => {
	it('keeps the two classes picked', () => {
		for (const faction_1 of classes) {
			for (const faction_2 of classes) {
				expect(sharedMeta({ faction_1, faction_2 })).toEqual({ faction_1, faction_2 });
			}
		}
	});

	it('keeps the one class picked', () => {
		for (const faction_selected of classes) {
			expect(sharedMeta({ faction_selected })).toEqual({ faction_selected });
		}
	});

	it('keeps the deck size picked', () => {
		for (const deck_size_selected of ['30', '40', '50']) {
			expect(sharedMeta({ deck_size_selected })).toEqual({ deck_size_selected });
		}
	});

	it('keeps the class Mandy Thompson picks along with her deck size', () => {
		for (const deck_size_selected of ['30', '40', '50']) {
			for (const faction_selected of classes) {
				const meta = { deck_size_selected, faction_selected };
				expect(sharedMeta(meta)).toEqual(meta);
			}
		}
	});

	it('keeps the spirit deck of the parallel Jim Culver apart from his deck', () => {
		const extra_deck = '90053,01033,01018,02032,08031';
		const deck = {
			investigator_code: '90049',
			slots: { '01018': 2, '01060': 1 },
			sideSlots: { '01033': 1 },
			meta: JSON.stringify({ alternate_front: '90049', alternate_back: '90049', extra_deck })
		};
		const { slots, sideSlots, meta } = shared(deck);
		expect({ slots, sideSlots }).toEqual({ slots: deck.slots, sideSlots: deck.sideSlots });
		expect(JSON.parse(meta)).toEqual(JSON.parse(deck.meta));
	});

	it('keeps the option picked, and the sides of a parallel investigator', () => {
		const meta = { option_selected: 'both', alternate_front: '90037', alternate_back: '01005' };
		expect(sharedMeta(meta)).toEqual(meta);
	});

	it('keeps customizations with what is written on them', () => {
		const meta = {
			cus_09021: '0|1,2|3',
			cus_09042: '0|0|01018^01020,1|2',
			cus_09079: '0|0|willpower,4|2|combat',
			cus_09101: '0|0|Humanoid^Elite,1|1|Monster'
		};
		expect(sharedMeta(meta)).toEqual(meta);
	});

	it('keeps every card where it was', () => {
		const deck = {
			investigator_code: '01001',
			slots: { '01016': 1, '60551': 2 },
			sideSlots: { '01016': 1, '02234': 4 },
			ignoreDeckLimitSlots: { '60551': 1 },
			taboo_id: 8
		};
		expect(shared(deck)).toMatchObject(deck);
	});

	it('reads a link with two classes that was shared before', () => {
		const { investigator_code, slots, meta } = decompressDeckProtobuf('CKDnCBICgH84EQ');
		expect(investigator_code).toBe('09018');
		expect(slots).toEqual({ '01016': 1 });
		expect(JSON.parse(meta)).toEqual({ faction_1: 'guardian', faction_2: 'seeker' });
	});
});
