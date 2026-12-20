import { describe, expect, it } from 'vitest';

import { arkhamBuildExport } from './arkham-build-export';
import { readArkhamBuildExport } from './arkham-build-import';
import type { DeckVersion } from './document';

/** A chain of versions, oldest first, with whatever their stored JSON says about links. */
function chain(...decks: Record<string, unknown>[]): DeckVersion[] {
	return decks.map((d, i) => ({
		sequenceIndex: i,
		ahdbJson: JSON.stringify({
			investigator_code: '01001',
			slots: { '01021': 2 },
			name: `Deck ${String(d.id)}`,
			previous_deck: 999,
			next_deck: 888,
			...d
		})
	}));
}

describe('exporting decks as an arkham.build data export', () => {
	it('links each chain in order and indexes it by its latest version', () => {
		const out = arkhamBuildExport([chain({ id: 1 }, { id: 2 }, { id: 3 }), chain({ id: 'abc' })]);
		const file = JSON.parse(out.json);
		expect(file.version).toBe(10);
		const { decks, history } = file.data.data;
		expect([decks[1].previous_deck, decks[1].next_deck]).toEqual([null, 2]);
		expect([decks[2].previous_deck, decks[2].next_deck]).toEqual([1, 3]);
		expect([decks[3].previous_deck, decks[3].next_deck]).toEqual([2, null]);
		expect(decks.abc).toMatchObject({ previous_deck: null, next_deck: null });
		expect(history).toEqual({ 3: [2, 1], abc: [] });
		expect(out).toMatchObject({ written: 2, repeated: 0 });
	});

	it('keeps arkham.build’s own source, else tells ArkhamDB ids from arkham.build ids', () => {
		const { decks } = JSON.parse(
			arkhamBuildExport([chain({ id: 5, source: 'local' }), chain({ id: 6 }), chain({ id: 'x' })])
				.json
		).data.data;
		expect([decks[5].source, decks[6].source, decks.x.source]).toEqual([
			'local',
			'arkhamdb',
			'account'
		]);
	});

	it('leaves out a chain that shares a version with one already written', () => {
		const out = arkhamBuildExport([
			chain({ id: 1 }, { id: 2 }),
			chain({ id: 1 }),
			chain({ id: 7 })
		]);
		expect(out).toMatchObject({ written: 2, repeated: 1 });
	});

	it('skips a deck without a readable version', () => {
		const out = arkhamBuildExport([[], [{ sequenceIndex: 0, ahdbJson: 'not json' }]]);
		expect(out).toMatchObject({ written: 0, repeated: 0 });
	});

	it('reads back through the arkham.build import as the same chains', () => {
		const a = chain({ id: 1, date_update: '2024-01-01T00:00:00Z' }, { id: 2 }, { id: 3 });
		const b = chain({ id: 'abc', investigator_code: '01002' });
		const back = readArkhamBuildExport(JSON.parse(arkhamBuildExport([a, b]).json));
		expect(back.unreadable).toBe(0);
		expect(back.versionCount).toBe(4);
		const byId = new Map(back.chains.map((c) => [c.id, c]));
		const ids = (vs: DeckVersion[]) => vs.map((v) => JSON.parse(v.ahdbJson).id);
		expect(ids(byId.get('3')!.versions)).toEqual([1, 2, 3]);
		expect(byId.get('3')!.storage).toBe('arkhamdb');
		expect(ids(byId.get('abc')!.versions)).toEqual(['abc']);
		expect(byId.get('abc')!.storage).toBe('account');
	});
});
